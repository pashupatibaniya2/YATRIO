(function(){
 const mount=()=>{
  if(document.querySelector(".yatrio-global-header"))return;
  const old=document.querySelector("body > header");
  if(old)old.remove();
  const header=document.createElement("header");header.className="yatrio-global-header";
  header.innerHTML='<nav class="yatrio-global-nav" aria-label="YATRIO main navigation"><a class="yatrio-global-brand" href="/" aria-label="YATRIO home"><span class="yatrio-global-mark">Y</span><span>yatrio</span></a><button class="yatrio-global-toggle" type="button" aria-expanded="false" aria-controls="yatrioGlobalLinks"><span aria-hidden="true">☰</span> Menu</button><div class="yatrio-global-links" id="yatrioGlobalLinks"><a href="/travel.html">Explore Nepal</a><a href="/fleet-showroom.html">3D Fleet</a><a href="/operator-compare.html">Compare</a><a href="/plan.html">Plan a trip</a><details class="yatrio-global-more"><summary>More⌄</summary><div class="yatrio-global-more-menu"><a href="/explore.html">Stays & experiences</a><a href="/traveller-dashboard.html">My account</a><a href="/marketplace-account.html">My bookings</a><a href="/trip-companion.html">Trip companion</a><a href="/my-trips.html">My trips & reviews</a><a href="/saved-trips.html">Saved trips</a><a href="/traveller-notifications.html">Notifications</a><a href="/support.html">Support centre</a><a href="/account.html">Choose account / Sign in</a><a href="/operator-account.html">Operator login</a><a href="/become-a-partner.html">Become a partner</a></div></details><a class="yatrio-global-cta" href="/#searchForm">Book a bus</a></div></nav>';
  document.body.insertBefore(header,document.body.firstChild);
  const btn=header.querySelector(".yatrio-global-toggle"),links=header.querySelector(".yatrio-global-links");
  const close=()=>{links.classList.remove("is-open");btn.setAttribute("aria-expanded","false");btn.querySelector("span").textContent="☰"};
  btn.addEventListener("click",()=>{const open=btn.getAttribute("aria-expanded")!=="true";links.classList.toggle("is-open",open);btn.setAttribute("aria-expanded",String(open));btn.querySelector("span").textContent=open?"×":"☰"});
  links.querySelectorAll("a").forEach(a=>a.addEventListener("click",close));
  document.addEventListener("keydown",e=>{if(e.key==="Escape"){close();header.querySelectorAll("details[open]").forEach(d=>d.open=false)}});
  document.addEventListener("click",e=>{if(!header.contains(e.target))close()});
 };
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount,{once:true});else mount();
})();