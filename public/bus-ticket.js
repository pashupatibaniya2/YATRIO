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
async function copyPNR(){
 const pnr=window.__ticketShare?.booking?.pnr;
 const status=document.getElementById("shareStatus");
 if(!pnr||!status)return;
 try{await navigator.clipboard.writeText(pnr);status.textContent="PNR "+pnr+" copied. Keep it private and show it to your operator when needed."}
 catch(e){status.textContent="Your PNR is "+pnr+". Select and copy it manually."}
}
let qrExpiryTimer=null;
function startQrExpiryCountdown(expiresAt){
 if(qrExpiryTimer)clearInterval(qrExpiryTimer);
 const status=document.getElementById("qrStatus");
 const tick=()=>{
  if(!status)return;
  const remaining=Math.max(0,new Date(expiresAt).getTime()-Date.now());
  if(!Number.isFinite(remaining)){status.textContent="QR expiry time unavailable. Refresh before boarding.";return}
  if(remaining<=0){status.textContent="This QR has expired. Tap Refresh QR to create a new boarding credential.";clearInterval(qrExpiryTimer);return}
  const mins=Math.floor(remaining/60000),secs=Math.floor((remaining%60000)/1000);
  status.textContent="Valid for "+mins+":"+String(secs).padStart(2,"0")+" · refresh if it expires before boarding.";
 };
 tick();qrExpiryTimer=setInterval(tick,1000);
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
  (issued?'<section style="padding:22px 24px;border-top:1px dashed #cbd9df;text-align:center"><div style="font-size:11px;font-weight:900;letter-spacing:1px;color:#159b8c">SECURE BOARDING PASS</div><p style="font-size:12px;color:#6e8291;line-height:1.5">Show this QR to your bus operator at boarding. Refresh it if the 10-minute credential expires.</p><div id="boardingQr" style="display:inline-flex;min-height:220px;min-width:220px;align-items:center;justify-content:center;background:#fff;border:1px solid #e2eaee;border-radius:12px;padding:10px;margin:6px auto"></div><div id="qrStatus" aria-live="polite" style="font-size:11px;color:#708391;margin:8px 0">Preparing your secure boarding QR…</div><button class="btn secondary" id="refreshQr" type="button">Refresh QR</button></section>':'')+
  '<footer class="foot">Your PNR remains your booking reference. The boarding QR is unique, expires after 10 minutes and is verified online by your operator. Do not share screenshots publicly.</footer></article>'+
  '<div class="actions">'+(issued?'<button class="btn" onclick="window.print()">Print / Save as PDF</button>':'<a class="btn" href="/marketplace-account.html">Return to My bookings</a>')+'<button class="btn secondary" onclick="copyPNR()">Copy PNR</button><button class="btn secondary" onclick="shareTicket()">Share / Copy details</button><a class="btn secondary" href="/trip-companion.html?booking_id='+encodeURIComponent(id)+'">Manage this trip</a><a class="btn secondary" href="/booking-timeline.html?booking_type=bus&booking_id='+encodeURIComponent(id)+'">Booking timeline</a></div><p class="muted" id="shareStatus" aria-live="polite"></p>';
  if(issued){document.getElementById("refreshQr")?.addEventListener("click",()=>loadBoardingQr(id));loadBoardingQr(id)}
 }catch(e){root.innerHTML='<div class="error">'+esc(e.message)+'</div>'}
}
async function loadBoardingQr(bookingId){
 const target=document.getElementById("boardingQr"),status=document.getElementById("qrStatus");
 if(!target||!status)return;
 target.innerHTML="";status.textContent="Preparing secure QR…";
 try{
  if(!window.QRCode)throw new Error("QR display library is unavailable. Use your PNR at operator check-in.");
  const r=await fetch("/api/boarding-qr",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({booking_id:bookingId})});
  const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not issue boarding QR.");
  new QRCode(target,{text:"YATRIO1."+d.token,width:220,height:220,colorDark:"#102a43",colorLight:"#ffffff",correctLevel:QRCode.CorrectLevel.M});
  startQrExpiryCountdown(d.expires_at);
 }catch(e){status.textContent=e.message}
}
loadTicket();