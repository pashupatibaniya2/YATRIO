(()=>{"use strict";
const $=id=>document.getElementById(id),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const date=v=>v?new Date(v).toLocaleString("en-GB",{timeZone:"Asia/Kathmandu",dateStyle:"full",timeStyle:"short"}):"Not provided";
const slug=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
const money=(v,c)=>new Intl.NumberFormat("en-IN",{style:"currency",currency:c||"NPR",maximumFractionDigits:0}).format(Number(v||0));
let busBookings=[],selected=null,countdownTimer=null;
function updateDepartureCountdown(b){
 const el=$("departureCountdown");if(!el)return;
 if(countdownTimer)clearInterval(countdownTimer);
 const tick=()=>{
  const departure=new Date(b.departure_at).getTime(),now=Date.now();
  if(!Number.isFinite(departure)){el.textContent="Departure time will appear when confirmed by the operator.";return}
  const diff=departure-now;
  if(diff<=0){el.textContent="Departure time reached · Contact your operator for the latest boarding guidance.";clearInterval(countdownTimer);return}
  const days=Math.floor(diff/86400000),hours=Math.floor(diff%86400000/3600000),mins=Math.floor(diff%3600000/60000);
  el.textContent=days>0?days+" days · "+hours+" hours until departure":hours>0?hours+" hours · "+mins+" minutes until departure":mins+" minutes until departure";
 };
 tick();countdownTimer=setInterval(tick,60000);
}
function stateLabel(s){return String(s||"pending").replaceAll("_"," ").replace(/\b\w/g,c=>c.toUpperCase())}
function ticketReady(b){return b.status==="confirmed"&&b.payment_status==="succeeded"}
function renderList(){
 const root=$("tripList");
 if(!busBookings.length){root.innerHTML='<div class="empty">No bus bookings are linked to this account yet.<br><br><a class="btn" href="/">Find a bus journey</a></div>';return}
 root.innerHTML=busBookings.map(b=>'<button type="button" class="trip" data-trip="'+esc(b.id)+'" aria-current="'+(selected?.id===b.id?'true':'false')+'" style="width:100%;text-align:left;background:#fff;cursor:pointer"><strong>'+esc(b.origin_city)+' → '+esc(b.destination_city)+'</strong><small>'+esc(date(b.departure_at))+'<br>PNR '+esc(b.booking_ref)+' · '+esc(b.service_name)+'</small><span class="pill '+(ticketReady(b)?'good':'warn')+'">'+(ticketReady(b)?'Ticket confirmed':esc(stateLabel(b.status)))+'</span></button>').join("");
 root.querySelectorAll("[data-trip]").forEach(btn=>btn.addEventListener("click",()=>selectTrip(btn.dataset.trip)));
}
function checklist(b){
 const ready=ticketReady(b);
 return '<div class="section"><h3>Boarding checklist</h3><div class="checklist">'+
 '<label class="check"><input type="checkbox"><span><b>Keep your ticket / booking reference ready</b><small>'+(ready?'Your payment is verified. Open your secure ticket QR before boarding.':'This is not yet a confirmed ticket. Complete the payment and wait for YATRIO verification.')+'</small></span></label>'+
 '<label class="check"><input type="checkbox"><span><b>Confirm your boarding point</b><small>Use the departure terminal shown below and check with the operator if a separate pickup point was agreed.</small></span></label>'+
 '<label class="check"><input type="checkbox"><span><b>Carry identification and arrive early</b><small>Follow the operator’s boarding instructions and allow extra time for traffic.</small></span></label>'+
 '<label class="check"><input type="checkbox"><span><b>Keep essentials accessible</b><small>Keep medicines, valuables and important documents with you rather than in checked luggage.</small></span></label>'+
 '</div><p class="muted">Checklist ticks are temporary in this browser view and are not saved to your account.</p></div>';
}
function calendarFile(b){
 const start=new Date(b.departure_at);if(!Number.isFinite(start.getTime()))throw new Error("Departure time is not available.");
 const stamp=d=>d.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
 const end=b.arrival_at?new Date(b.arrival_at):new Date(start.getTime()+6*3600000);
 const uid="yatrio-"+b.id+"@yatrio-nepal-bus";
 const summary="YATRIO bus: "+b.origin_city+" to "+b.destination_city;
 const description="Booking reference: "+b.booking_ref+"\\nOperator: "+b.provider_name+"\\nBoarding: "+b.origin_city+". Open your YATRIO account for ticket details.";
 const alarm=(mins)=>"BEGIN:VALARM\r\nTRIGGER:-PT"+mins+"M\r\nACTION:DISPLAY\r\nDESCRIPTION:YATRIO bus departure reminder\r\nEND:VALARM\r\n";
 return "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//YATRIO//Trip Companion//EN\r\nCALSCALE:GREGORIAN\r\nBEGIN:VEVENT\r\nUID:"+uid+"\r\nDTSTAMP:"+stamp(new Date())+"\r\nDTSTART:"+stamp(start)+"\r\nDTEND:"+stamp(end)+"\r\nSUMMARY:"+summary.replace(/[,;]/g," ")+"\r\nDESCRIPTION:"+description+"\r\nLOCATION:"+String(b.origin_city||"Nepal").replace(/[,;]/g," ")+"\r\n"+alarm(1440)+alarm(180)+"END:VEVENT\r\nEND:VCALENDAR";
}
function downloadCalendar(b){
 const blob=new Blob([calendarFile(b)],{type:"text/calendar;charset=utf-8"}),url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download="yatrio-"+String(b.booking_ref||"trip").replace(/[^a-z0-9-]/gi,"")+".ics";document.body.appendChild(a);a.click();a.remove();URL.revokeObjectURL(url);
}
async function shareTrip(b){
 const text="YATRIO journey details\n"+b.origin_city+" → "+b.destination_city+"\nDeparture: "+date(b.departure_at)+"\nOperator: "+(b.provider_name||"As shown in YATRIO")+"\nBooking reference: "+b.booking_ref+"\nView your private ticket in your YATRIO account.";
 if(navigator.share){try{await navigator.share({title:"My YATRIO journey",text});return}catch(e){if(e.name==="AbortError")return}}
 try{await navigator.clipboard.writeText(text);$("actionStatus").textContent="Journey summary copied. It does not include passenger phone or payment credentials."}catch(e){$("actionStatus").textContent="Sharing is unavailable in this browser."}
}
async function selectTrip(id){
 selected=busBookings.find(b=>b.id===id)||null;if(!selected)return;renderList();
 const b=selected,ready=ticketReady(b),place=slug(b.destination_city);updateDepartureCountdown(b);
 const ticketUrl="/bus-ticket.html?booking_id="+encodeURIComponent(b.id);
 const timelineUrl="/booking-timeline.html?booking_type=bus&booking_id="+encodeURIComponent(b.id);
 const guideUrl="/destination.html?place="+encodeURIComponent(place);
 $("tripDetail").innerHTML='<div><div class="eyebrow" style="color:#159b8c">YOUR JOURNEY OVERVIEW</div><h2 style="font-size:23px;margin:7px 0 13px">'+esc(b.origin_city)+' to '+esc(b.destination_city)+'</h2><div class="route"><div class="city"><small>Departure</small><strong>'+esc(b.origin_city)+'</strong><span class="muted">'+esc(date(b.departure_at))+'</span></div><div class="arrow">→</div><div class="city"><small>Destination</small><strong>'+esc(b.destination_city)+'</strong><span class="muted">'+esc(date(b.arrival_at))+'</span></div></div></div>'+
 '<div class="meta-grid"><div class="meta"><label>Booking reference</label><strong>'+esc(b.booking_ref)+'</strong></div><div class="meta"><label>Booking status</label><strong>'+esc(stateLabel(b.status))+'</strong></div><div class="meta"><label>Operator</label><strong>'+esc(b.provider_name)+'</strong></div><div class="meta"><label>Bus / service</label><strong>'+esc(b.service_name)+'</strong></div><div class="meta"><label>Seats</label><strong>'+esc((b.seat_numbers||[]).join(", ")||"Check ticket")+'</strong></div><div class="meta"><label>Payment</label><strong>'+esc(stateLabel(b.payment_status))+'</strong></div><div class="meta"><label>Booking total</label><strong>'+esc(money(b.total_amount,b.currency))+'</strong></div><div class="meta"><label>Boarding terminal</label><strong>'+esc(b.origin_city)+' · Confirm exact gate with operator</strong></div></div>'+
 '<div class="notice">'+(ready?'<b style="color:#167565">Your ticket is confirmed.</b> Payment is verified. Open the secure ticket to view the boarding QR.':'<b style="color:#8a611b">This is not a confirmed ticket yet.</b> '+(b.status==="payment_review"?"Payment is awaiting review.":"Check your booking and payment status.")+' Do not board using an unpaid reservation.')+'</div>'+
 '<div class="actions"><a class="btn" href="'+ticketUrl+'">'+(ready?'Open e-ticket & QR':'View booking status')+'</a><a class="btn secondary" href="'+timelineUrl+'">Booking timeline</a><button class="btn secondary" id="calendarBtn" type="button">Add departure reminders</button><button class="btn secondary" id="shareBtn" type="button">Share trip summary</button></div><p id="actionStatus" class="status" aria-live="polite"></p>'+
 checklist(b)+
 '<div class="section"><h3>Destination guide</h3><p class="muted">Explore verified destination information, local attractions, travel context and place-matched media where available.</p><div class="actions"><a class="btn secondary" href="'+guideUrl+'">Explore '+esc(b.destination_city)+'</a><a class="btn secondary" href="/travel.html">Explore all Nepal</a></div></div>'+
 '<div class="section"><h3>Help during your journey</h3><p class="muted">Need help with boarding, a booking update or an operator response? Use YATRIO support and include your booking reference.</p><div class="actions"><a class="btn dark" href="/support.html?booking_ref='+encodeURIComponent(b.booking_ref)+'">Contact YATRIO support</a><a class="btn secondary" href="/communications.html?booking_type=bus&booking_id='+encodeURIComponent(b.id)+'">Booking messages</a></div></div>'+
 '<div class="section"><h3>Journey sharing & live status</h3><p class="notice">Live GPS tracking and automatic push/SMS reminders are not active yet. Share only the trip summary you choose; private ticket and passenger contact details are not included in the share action. If a secure bus-location link was created for this booking, you can disable it here.</p><div class="actions" style="margin-top:10px"><button class="btn secondary" id="revokeShareBtn" type="button">Disable shared location link</button></div></div>';
 $("calendarBtn").addEventListener("click",()=>{try{downloadCalendar(b);$("actionStatus").textContent="Calendar file prepared with 24-hour and 3-hour alerts. Your calendar app must accept the imported reminders."}catch(e){$("actionStatus").textContent=e.message}});
 $("shareBtn").addEventListener("click",()=>shareTrip(b));
 $("revokeShareBtn").addEventListener("click",async()=>{
  const button=$("revokeShareBtn");button.disabled=true;$("actionStatus").textContent="Disabling the shared location link…";
  try{
   const response=await fetch("/api/bus-trip-share-manage",{method:"DELETE",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({booking_id:b.id})});
   const result=await response.json();if(!response.ok)throw new Error(result.error||"Could not disable trip sharing.");
   $("actionStatus").textContent=result.message||"Trip location sharing disabled.";
   button.textContent="Shared location link disabled";button.disabled=true;
  }catch(error){$("actionStatus").textContent=error.message;button.disabled=false}
 });
}
async function init(){
 try{
  const auth=window.hatchable?.auth?await window.hatchable.auth.getSession():null;
  if(!auth?.user){location.href="/login.html?next="+encodeURIComponent("/trip-companion.html");return}
  const r=await fetch("/api/travel-bookings",{credentials:"same-origin"});if(r.status===401){location.href="/login.html?next="+encodeURIComponent("/trip-companion.html");return}
  const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not load your bookings.");
  busBookings=(d.bookings||[]).filter(b=>b.booking_type==="bus").sort((a,b)=>new Date(a.departure_at||0)-new Date(b.departure_at||0));
  renderList();
  if(!busBookings.length){$("tripDetail").innerHTML='<div class="empty">Your Smart Trip Companion will appear here after you make a bus reservation.<br><br><a class="btn" href="/">Search journeys across Nepal</a></div>';return}
  const wanted=new URLSearchParams(location.search).get("booking_id");
  selectTrip(busBookings.find(b=>b.id===wanted)?.id||busBookings[0].id);
 }catch(e){$("tripList").innerHTML='<div class="empty">'+esc(e.message)+'</div>';$("tripDetail").innerHTML='<div class="empty">We could not load your trip details. Please try again or <a href="/support.html">contact support</a>.</div>'}
}
init();
})();