import { db } from "hatchable";
export const access="admin";
export const methods=["GET","POST"];
const STATES=["under_review","identity_verification_required","retention_review_required","awaiting_platform_action","withdrawn"]; // completed is set only by the platform deletion hook
const clean=(v,n=500)=>String(v??"").trim().slice(0,n);
export default async function(req,res){
 if(req.method==="GET"){
  const status=clean(req.query.status,50);
  const q=await db.query("SELECT r.id,r.user_id,r.email,r.reason,r.status,r.requested_at,r.updated_at,r.reviewed_at,r.reviewed_by,r.admin_note,(SELECT count(*)::int FROM bookings b WHERE b.customer_user_id=r.user_id) AS bus_bookings,(SELECT count(*)::int FROM marketplace_bookings b WHERE b.user_id=r.user_id) AS marketplace_bookings FROM account_deletion_requests r WHERE ($1='' OR r.status=$1) ORDER BY CASE WHEN r.status='requested' THEN 0 ELSE 1 END,r.requested_at ASC LIMIT 200",[status]);
  return res.json({requests:q.rows});
 }
 const id=clean(req.body?.request_id,50),status=clean(req.body?.status,50),note=clean(req.body?.admin_note,1000);
 if(!/^[0-9a-f-]{36}$/i.test(id)||!STATES.includes(status))return res.status(400).json({error:"Choose a valid request and review status."});
 const actor=String(req.user?.id||"admin");
 const q=await db.query("UPDATE account_deletion_requests SET status=$2,admin_note=$3,reviewed_by=$4,reviewed_at=now(),updated_at=now() WHERE id=$1 AND status<>'withdrawn' RETURNING id,user_id,email,status,reviewed_at,admin_note",[id,status,note,actor]);
 if(!q.rows.length)return res.status(404).json({error:"Open account-closure request not found."});
 await db.query("INSERT INTO operator_admin_audit(actor_user_id,action,target_type,target_id,reason,details) VALUES($1,'account_deletion_reviewed','account_deletion_request',$2,$3,jsonb_build_object('status',$4::text))",[actor,id,note,status]);
 return res.json({request:q.rows[0],message:"Review status saved. This does not delete the sign-in identity or erase retained booking records."});
}