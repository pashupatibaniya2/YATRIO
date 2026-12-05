(()=>{"use strict";
const STOP=new Set(["the","a","an","is","are","was","were","do","does","did","can","could","would","should","i","we","you","my","me","our","your","it","to","for","of","in","on","at","and","or","with","how","what","when","where","why","please","tell","show","about","get","have","has","be","this","that","there","now","yatrio"]);
const ALIASES={
 bus:["coach","vehicle","transport"],ticket:["booking","reservation","pnr"],booking:["ticket","reserve","reservation"],
 price:["fare","cost","charge"],fare:["price","cost"],payment:["pay","paid","checkout","settlement"],refund:["money back","reimburse"],
 operator:["bus company","transport company","partner"],document:["paperwork","certificate","license","licence"],
 schedule:["timetable","departure","service"],seat:["berth","sleeper","seat inventory"],destination:["place","tourist place","travel spot"],
 qr:["quick response","scan"],international:["foreign","overseas","cross border"],account:["profile","sign in","login"],
 safety:["emergency","accident","unsafe"],support:["help","complaint","issue","problem"]
};
function norm(s){return String(s||"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^\p{L}\p{N}\s-]/gu," ").replace(/\s+/g," ").trim()}
function tokens(s){return norm(s).split(" ").filter(x=>x.length>1&&!STOP.has(x))}
function expand(s){let out=norm(s);for(const [k,vals] of Object.entries(ALIASES)){if(vals.some(v=>out.includes(v)))out+=" "+k; if(out.includes(k))out+=" "+vals.join(" ")}return out}
function score(query,faq){const q=expand(query),qt=new Set(tokens(q));let score=0,matched=0;
 for(const raw of (faq.keywords||[])){const k=norm(raw);if(!k)continue;if(q.includes(k)){score+=Math.min(14,5+k.length*.35);matched++;continue}
  const kt=tokens(k);if(!kt.length)continue;const hits=kt.filter(t=>qt.has(t)).length;if(hits===kt.length){score+=3+hits*1.8;matched++}else if(kt.length>1&&hits/kt.length>=.75){score+=hits*1.2}
 }
 return {score,matched};
}
function match(query,kb,audience){if(!kb||!query)return null;const list=audience==="operator"?kb.operator_faqs:kb.passenger_faqs;const ranked=(list||[]).map((faq,index)=>({...score(query,faq),faq,index})).sort((a,b)=>b.score-a.score||b.matched-a.matched||a.index-b.index);const best=ranked[0];if(!best||best.score<4.5||best.matched<1)return null;return best.faq}
async function paymentAvailability(){try{const r=await fetch("/api/payment-methods",{headers:{Accept:"application/json"}});if(!r.ok)return null;const d=await r.json();return {settlement:d.settlement,available:(d.methods||[]).filter(x=>x.available).map(x=>x.label),unavailable:(d.unavailable||[]).map(x=>({label:x.label,reason:x.reason}))}}catch(e){return null}}
window.YatrioKnowledge=Object.freeze({version:"2.0",match,paymentAvailability,normalize:norm});
})();