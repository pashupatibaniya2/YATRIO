import { db } from "hatchable";
import crypto from "node:crypto";
export const access = "public";
export const methods = ["POST"];
const RATE_LIMIT=30,WINDOW_MINUTES=10;
export default async function(req,res) {
  const code=String(req.body?.code||"").trim().toUpperCase();
  const visitor=String(req.body?.visitor_key||"").trim();
  const campaign=String(req.body?.campaign||"operator-referral").trim().slice(0,60)||"operator-referral";
  if(!/^[A-Z0-9]{6,20}$/.test(code)||!/^[a-zA-Z0-9_-]{12,80}$/.test(visitor))
    return res.status(400).json({error:"A valid referral code and anonymous visitor key are required."});
  // The edge proxy sets X-Real-IP. Only a one-way digest is persisted; raw addresses are not stored.
  const edgeIp=String(req.headers?.["x-real-ip"]||req.headers?.["X-Real-IP"]||"").trim().slice(0,80);
  const rateIdentity=edgeIp||("visitor:"+visitor);
  const rateKey=crypto.createHash("sha256").update(rateIdentity).digest("hex");
  const limit=await db.query("INSERT INTO referral_click_rate_limits(rate_key,window_started_at,request_count,updated_at) VALUES($1,now(),1,now()) ON CONFLICT(rate_key) DO UPDATE SET window_started_at=CASE WHEN referral_click_rate_limits.window_started_at < now()-interval '10 minutes' THEN now() ELSE referral_click_rate_limits.window_started_at END,request_count=CASE WHEN referral_click_rate_limits.window_started_at < now()-interval '10 minutes' THEN 1 ELSE referral_click_rate_limits.request_count+1 END,updated_at=now() RETURNING request_count, GREATEST(0,CEIL(EXTRACT(EPOCH FROM (window_started_at+interval '10 minutes'-now())))::int) AS retry_after",[rateKey]);
  if(Number(limit.rows[0]?.request_count||0)===1)await db.query("DELETE FROM referral_click_rate_limits WHERE updated_at<now()-interval '48 hours'");
  if(Number(limit.rows[0]?.request_count||0)>RATE_LIMIT){
    res.setHeader("Retry-After",String(Math.max(1,limit.rows[0]?.retry_after||1)));
    return res.status(429).json({error:"Too many referral requests. Please wait a few minutes and try again.",retry_after_seconds:Math.max(1,limit.rows[0]?.retry_after||1)});
  }
  const found=await db.query("SELECT c.operator_id FROM operator_referral_codes c JOIN operators o ON o.id=c.operator_id WHERE c.code=$1 AND o.status='approved'",[code]);
  if(!found.rows.length)return res.status(404).json({error:"Referral code is not active."});
  await db.query("INSERT INTO operator_referral_click_events (referral_code,operator_id,campaign,visitor_key) VALUES ($1,$2,$3,$4) ON CONFLICT (referral_code,visitor_key) DO NOTHING",[code,found.rows[0].operator_id,campaign,visitor]);
  return res.json({ok:true,tracked:true});
}