const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const kathmanduDate=v=>v?new Date(v).toLocaleString("en-GB",{timeZone:"Asia/Kathmandu",dateStyle:"full",timeStyle:"short"}):"Not provided";
const money=(n,c)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:c||"NPR",maximumFractionDigits:2}).format(Number(n||0));
function statusText(s){return String(s||"pending").replaceAll("_"," ").replace(/\b\w/g,c=>c.toUpperCase())}
function ticketText(b,j,issued){return [
"YATRIO BUS "+(issued?"E-TICKET":"RESERVATION DETAILS"),
"PNR: "+b.pnr,
"Status: "+(issued?"CONFIRMED · PAYMENT VERIFIED":statusText(b.status)+" · "+statusText(b.payment_status)),
"Passenger: "+b.passenger_name,
"Route: "+j.origin_city+" ("+j.origin_terminal+") → "+j.destination_city+" ("+j.destination_terminal+")",
"Departure: "+kathmanduDate(j.departure_at),
"Arrival: "+kathmanduDate(j.arrival_at),
"Operator: "+j.operator_name,
"Bus: "+j.bus_name+" · "+j.bus_type,
"Seats: "+(b.seat_numbers||[]).join(", "),
"Total: "+money(b.total_amount,b.currency),
"This is a booking-details copy, not a transferable boarding pass. The original ticket remains available in the passenger's YATRIO account."
].join("\n")}
async function shareTicket(){
 const data=window.__ticketShare;if(!data)return;
 const text=ticketText(data.booking,data.journey,data.issued);
 if(navigator.share){try{await navigator.share({title:"YATRIO "+(data.issued?"bus e-ticket":"booking details"),text});return}catch(e){if(e.name==="AbortError")return}}
 try{await navigator.clipboard.writeText(text);document.getElementById("shareStatus").textContent="Booking details copied. Share them with your travel companion."}
 catch(e){document.getElementById("shareStatus").textContent="Sharing is not available in this browser. Use Print / Save as PDF instead."}
}
async function loadTicket(){
 const root=document.getElementById("ticketRoot"),id=new URLSearchParams(location.search).get("booking_id");
 if(!/^[0-9a-f-]{36}$/i.test(id||"")){root.innerHTML='<div class="error">A valid booking link is required. Open this ticket from My bookings.</div>';return}
 try{
  const r=await fetch("/api/bus-ticket?booking_id="+encodeURIComponent(id));
  if(r.status===401){location.href="/login.html?next="+encodeURIComponent(location.pathname+location.search);return}
  const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not load this booking.");
  const b=d.booking,j=d.journey,issued=d.ticket_issued===true;window.__ticketShare={booking:b,journey:j,issued};
  document.getElementById("pageTitle").textContent=issued?"Your confirmed e-ticket":"Your reservation";
  const status=issued?'<div class="notice good"><strong>Ticket confirmed.</strong> Payment has been verified. Keep this ticket available for boarding and show it with any identification required by the operator.</div>':'<div class="notice warn"><strong>'+(b.status==="payment_review"?"Payment under review.":"Not a confirmed ticket yet.")+'</strong> '+esc(d.message)+' Check My bookings for updates. Do not board using this reservation receipt alone.</div>';
  const payLabel=b.payment_status==="succeeded"?"Verified":statusText(b.payment_status);
  const provider=String(b.payment_provider||b.payment_mode||"Not selected").replaceAll("_"," ");
  root.innerHTML=status+
  '<article class="ticket"><header class="ticket-head"><div><small>'+(issued?"CONFIRMED BUS E-TICKET":"YATRIO BUS RESERVATION")+'</small><div class="pnr">'+esc(b.pnr)+'</div></div><span class="state '+(issued?"":"pending")+'">'+(issued?"✓ PAYMENT VERIFIED":"RESERVATION · NOT TICKET")+'</span></header>'+
  '<section class="route"><div class="city"><strong>'+esc(j.origin_city)+'</strong><small>'+esc(j.origin_terminal)+'</small><small>'+esc(kathmanduDate(j.departure_at))+'</small></div><div class="route-arrow">→</div><div class="city"><strong>'+esc(j.destination_city)+'</strong><small>'+esc(j.destination_terminal)+'</small><small>'+esc(kathmanduDate(j.arrival_at))+'</small></div></section>'+
  '<section class="details"><div class="item"><label>Passenger</label><strong>'+esc(b.passenger_name)+'</strong></div><div class="item"><label>Contact</label><strong>'+esc(b.passenger_phone)+'</strong></div><div class="item"><label>Bus operator</label><strong>'+esc(j.operator_name)+'</strong></div><div class="item"><label>Bus / service</label><strong>'+esc(j.bus_name)+' · '+esc(j.bus_type)+'</strong></div><div class="item"><label>Vehicle registration</label><strong>'+esc(j.registration_no||"Provided by operator")+'</strong></div><div class="item"><label>Seat numbers</label><strong>'+esc((b.seat_numbers||[]).join(", ")||"Not assigned")+'</strong></div><div class="item"><label>Payment status</label><strong>'+esc(payLabel)+'</strong></div><div class="item"><label>Payment method</label><strong>'+esc(provider)+'</strong></div>'+(b.passenger_email?'<div class="item"><label>Email</label><strong>'+esc(b.passenger_email)+'</strong></div>':"")+(j.operator_phone?'<div class="item"><label>Operator contact</label><strong>'+esc(j.operator_phone)+'</strong></div>':"")+'</section>'+
  '<section class="fare"><div><span>Total amount · '+(issued?"paid and verified":"recorded reservation amount")+'</span><br><strong>'+esc(money(b.total_amount,b.currency))+'</strong></div><div style="text-align:right"><span>Currency</span><br><strong>'+esc(b.currency||"NPR")+'</strong></div></section>'+
  '<footer class="foot">PNR is your booking reference. This page does not display a scannable boarding QR code; the operator can verify the reference in YATRIO. Keep your contact details available if the operator needs to reach you.</footer></article>'+
  '<div class="actions">'+(issued?'<button class="btn" onclick="window.print()">Print / Save as PDF</button>':'<a class="btn" href="/marketplace-account.html">Return to My bookings</a>')+'<button class="btn secondary" onclick="shareTicket()">Share / Copy details</button><a class="btn secondary" href="/booking-timeline.html?booking_type=bus&booking_id='+encodeURIComponent(id)+'">Booking timeline</a></div><p class="muted" id="shareStatus" aria-live="polite"></p>';
 }catch(e){root.innerHTML='<div class="error">'+esc(e.message)+'</div>'}
}
loadTicket();