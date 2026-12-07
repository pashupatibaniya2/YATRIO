import { db } from "hatchable";
import { enforceUserRateLimit } from "lib/request-rate-limit.js";
export const access = "user";
export const methods = ["POST"];

const b64url = bytes => {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/g,"");
};
async function sha256(value) {
  const digest = await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));
  return Array.from(new Uint8Array(digest)).map(x=>x.toString(16).padStart(2,"0")).join("");
}
export default async function(req,res) {
  const uid=String(req.user?.id||"");
  if(!uid)return res.status(401).json({error:"Please sign in to view your ticket."});
  const limitCheck=await enforceUserRateLimit(uid,"boarding-qr-issue",20,10);
  if(!limitCheck.allowed){res.setHeader("Retry-After",String(limitCheck.retryAfter));return res.status(429).json({error:"Too many boarding QR requests. Please wait before refreshing again.",retry_after_seconds:limitCheck.retryAfter});}
  if(req.method!=="POST")return res.status(405).json({error:"Method not allowed."});
  const bookingId=String(req.body?.booking_id||"");
  if(!/^[0-9a-f-]{36}$/i.test(bookingId))return res.status(400).json({error:"A valid booking reference is required."});
  const q=await db.query(
    "SELECT bk.id,bk.pnr,bk.status,bk.customer_user_id,b.operator_id,COALESCE((SELECT p.status FROM payment_transactions p WHERE p.booking_type='bus' AND p.booking_id=bk.id ORDER BY p.created_at DESC LIMIT 1),'not_started') AS payment_status FROM bookings bk JOIN schedules s ON s.id=bk.schedule_id JOIN buses b ON b.id=s.bus_id WHERE bk.id=$1 AND bk.customer_user_id=$2 LIMIT 1",
    [bookingId,uid]
  );
  const x=q.rows[0];
  if(!x)return res.status(404).json({error:"This booking could not be found in your account."});
  if(x.status!=="confirmed"||x.payment_status!=="succeeded")return res.status(409).json({error:"A boarding QR is available only for confirmed, payment-verified tickets."});
  const recent=await db.query("SELECT COUNT(*)::int AS issued FROM operator_admin_audit WHERE actor_user_id=$1 AND action='boarding_qr_issued' AND target_type='bus_booking' AND target_id=$2 AND created_at>now()-interval '10 minutes'",[uid,x.id]);
  if(Number(recent.rows[0]?.issued||0)>=10)return res.status(429).json({error:"Too many QR refreshes for this ticket. Please wait a few minutes before requesting another code."});
  const bytes=new Uint8Array(32);crypto.getRandomValues(bytes);
  const token=b64url(bytes);
  const tokenHash=await sha256(token);
  const expiresAt=new Date(Date.now()+10*60*1000).toISOString();
  await db.query(
    "INSERT INTO operator_admin_audit (actor_user_id,action,target_type,target_id,operator_id,reason,details) VALUES ($1,'boarding_qr_issued','bus_booking',$2,$3,'Short-lived passenger boarding credential issued',jsonb_build_object('token_hash',$4,'expires_at',$5::text,'pnr',$6))",
    [uid,x.id,x.operator_id,tokenHash,expiresAt,x.pnr]
  );
  return res.json({success:true,token,expires_at:expiresAt,valid_for_seconds:600,format:"YATRIO1.<token>"});
}