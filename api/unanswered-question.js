import { db } from "hatchable";
import crypto from "node:crypto";
export const access="public";
const RATE_LIMIT=30,WINDOW_MINUTES=10;
export const methods=["POST"];
function normalize(v){
 let s=String(v??"").toLowerCase().replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,"[email]").replace(/\+?\d[\d\s().-]{7,}\d/g,"[number]").replace(/https?:\/\/\S+/g,"[link]").replace(/\s+/g," ").replace(/[^a-z0-9 ?'-]/g,"").trim();
 return s.slice(0,240);
}
export default async function(req,res){
 // Hash the edge-provided client address; never persist the raw address.
 const edgeIp=String(req.headers?.["x-real-ip"]||req.headers?.["X-Real-IP"]||"unknown").trim().slice(0,100);
 const rateKey="yatrio:unanswered:"+crypto.createHash("sha256").update(edgeIp).digest("hex");
 const rate=await db.query(
  "INSERT INTO referral_click_rate_limits(rate_key,window_started_at,request_count,updated_at) VALUES($1,now(),1,now()) ON CONFLICT(rate_key) DO UPDATE SET window_started_at=CASE WHEN referral_click_rate_limits.window_started_at < now()-($2::int * interval '1 minute') THEN now() ELSE referral_click_rate_limits.window_started_at END,request_count=CASE WHEN referral_click_rate_limits.window_started_at < now()-($2::int * interval '1 minute') THEN 1 ELSE referral_click_rate_limits.request_count+1 END,updated_at=now() RETURNING request_count,GREATEST(0,CEIL(EXTRACT(EPOCH FROM (window_started_at+($2::int * interval '1 minute')-now())))::int) AS retry_after",
  [rateKey,WINDOW_MINUTES]
 );
 const requestCount=Number(rate.rows[0]?.request_count||0);
 if(requestCount===1)await db.query("DELETE FROM referral_click_rate_limits WHERE updated_at<now()-interval '48 hours'");
 if(requestCount>RATE_LIMIT){const retry=Math.max(1,Number(rate.rows[0]?.retry_after||1));res.setHeader("Retry-After",String(retry));return res.status(429).json({error:"Too many unanswered-question submissions. Please try again later.",retry_after_seconds:retry});}
 const q=normalize(req.body?.question);
 if(q.length<8)return res.status(400).json({error:"Question is too short."});
 if(/password|otp|wallet pin|secret|api key|account number/.test(q))return res.status(400).json({error:"Sensitive information must not be submitted."});
 const r=await db.query("INSERT INTO yatrio_unanswered_questions(normalized_question) VALUES($1) ON CONFLICT(normalized_question) DO UPDATE SET occurrences=yatrio_unanswered_questions.occurrences+1,last_seen=now() RETURNING id,occurrences",[q]);
 return res.json({received:true,occurrences:r.rows[0].occurrences});
}