import { db } from "hatchable";
export const access = "user";
export const methods = ["GET","POST","DELETE"];
const ACTIVE=["requested","under_review","identity_verification_required","retention_review_required","awaiting_platform_action"];
const clean=(v,n=300)=>String(v??"").trim().slice(0,n);
export default async function(req,res){
 const uid=String(req.user?.id||"");
 if(!uid)return res.status(401).json({error:"Please sign in."});
 if(req.method==="GET"){
  const q=await db.query("SELECT id,status,reason,requested_at,updated_at,reviewed_at,admin_note FROM account_deletion_requests WHERE user_id=$1 AND status=ANY($2::text[]) ORDER BY requested_at DESC LIMIT 1",[uid,ACTIVE]);
  return res.json({request:q.rows[0]||null,account_remains_active:true});
 }
 if(req.method==="DELETE"){
  const q=await db.query("UPDATE account_deletion_requests SET status='withdrawn',updated_at=now() WHERE user_id=$1 AND status='requested' RETURNING id,status",[uid]);
  if(!q.rows.length)return res.status(409).json({error:"Only a request that has not entered review can be withdrawn online. Contact YATRIO support for help."});
  return res.json({request:q.rows[0],message:"Your account-closure request was withdrawn. Your YATRIO account remains active."});
 }
 if(clean(req.body?.confirmation,40)!=="DELETE MY ACCOUNT")return res.status(400).json({error:"Type DELETE MY ACCOUNT to confirm your request."});
 const u=await db.query("SELECT email FROM users WHERE id=$1 LIMIT 1",[uid]);
 if(!u.rows.length)return res.status(404).json({error:"Your sign-in account could not be verified. Please contact YATRIO support."});
 const reason=clean(req.body?.reason,300);
 const q=await db.query("INSERT INTO account_deletion_requests(user_id,email,reason) VALUES($1,$2,$3) ON CONFLICT(user_id) WHERE status IN ('requested','under_review','identity_verification_required','retention_review_required','awaiting_platform_action') DO UPDATE SET updated_at=now() RETURNING id,status,requested_at,updated_at",[uid,u.rows[0].email||"",reason]);
 const [bus,market]=await Promise.all([
  db.query("SELECT count(*)::int AS count FROM bookings WHERE customer_user_id=$1",[uid]),
  db.query("SELECT count(*)::int AS count FROM marketplace_bookings WHERE user_id=$1",[uid])
 ]);
 return res.status(201).json({request:q.rows[0],retained_booking_counts:{bus:bus.rows[0]?.count||0,marketplace:market.rows[0]?.count||0},account_remains_active:true,message:"Your account-closure request has been recorded. YATRIO will verify your identity and review legal and payment-record retention requirements. Your sign-in remains active until the request is handled; submitting this request does not delete your account or bookings."});
}