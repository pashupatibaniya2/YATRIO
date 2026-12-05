import { db } from "hatchable";
import { notifyBooking } from "lib/booking-notifications.js";
export const access="admin";
export const methods=["GET","POST"];
export default async function(req,res){
 if(req.method==="GET"){
  const r=await db.query("SELECT p.id,p.booking_id,p.booking_ref,p.amount,p.currency,p.provider_payment_id,p.provider_payload,p.created_at,p.expires_at,b.status AS booking_status,b.passenger_name,b.passenger_phone FROM payment_transactions p LEFT JOIN bookings b ON b.id=p.booking_id WHERE p.provider='bank_transfer' AND p.status='pending' ORDER BY p.created_at ASC LIMIT 100");
  return res.json({payments:r.rows});
 }
 const b=req.body||{},id=String(b.payment_id||""),action=String(b.action||"");
 if(!/^[0-9a-f-]{36}$/i.test(id)||!["verify","reject"].includes(action))return res.status(400).json({error:"A valid payment ID and verify/reject action are required."});
 const found=await db.query("SELECT p.id,p.booking_id,p.booking_ref,p.user_id,p.amount,p.provider_payment_id,p.provider_payload,b.status AS booking_status FROM payment_transactions p LEFT JOIN bookings b ON b.id=p.booking_id WHERE p.id=$1 AND p.provider='bank_transfer' AND p.status='pending' LIMIT 1",[id]);
 if(!found.rows.length)return res.status(404).json({error:"Pending bank transfer was not found."});
 const p=found.rows[0];
 if(action==="verify"){
  if(b.bank_credit_confirmed!==true)return res.status(400).json({error:"Confirm that the matching funds are visible as cleared credit in YATRIO's bank account before verifying."});
  const note=String(b.admin_note||"").trim().slice(0,500);
  const result=await db.transaction([
   {sql:"UPDATE bookings SET status=CASE WHEN hold_expires_at>now() AND (SELECT count(*) FROM seat_inventory WHERE booking_id=$1 AND status='held' AND hold_expires_at>now())=cardinality(seat_numbers) THEN 'confirmed' ELSE 'payment_review' END,payment_mode='bank_transfer',hold_expires_at=NULL WHERE id=$1 AND status='awaiting_payment' RETURNING status",params:[p.booking_id]},
   {sql:"UPDATE seat_inventory SET status='booked',hold_token=NULL,hold_expires_at=NULL WHERE booking_id=$1 AND status='held' AND EXISTS(SELECT 1 FROM bookings WHERE id=$1 AND status='confirmed')",params:[p.booking_id]},
   {sql:"UPDATE seat_inventory SET status='available',booking_id=NULL,hold_token=NULL,hold_expires_at=NULL WHERE booking_id=$1 AND status='held' AND NOT EXISTS(SELECT 1 FROM bookings WHERE id=$1 AND status='confirmed')",params:[p.booking_id]},
   {sql:"UPDATE payment_transactions SET status='succeeded',verified_at=now(),failure_reason=NULL,provider_payload=COALESCE(provider_payload,'{}'::jsonb)||$1::jsonb,updated_at=now() WHERE id=$2 AND status='pending'",params:[JSON.stringify({verification:"admin_confirmed_bank_credit",admin_note:note,verified_at:new Date().toISOString()}),id]}
  ]);
  const state=result.results?.[0]?.rows?.[0]?.status||"payment_review";
  try{const q=await db.query("SELECT passenger_email,passenger_phone,passenger_name,total_amount,currency FROM bookings WHERE id=$1",[p.booking_id]);if(q.rows.length){const x=q.rows[0];await notifyBooking({userId:String(p.user_id),bookingType:"bus",bookingId:p.booking_id,bookingRef:p.booking_ref,eventType:state==="confirmed"?"bus_paid":"bus_review",to:x.passenger_email,phone:x.passenger_phone,name:x.passenger_name,amount:x.total_amount,currency:x.currency,service:"Bus journey",details:state==="confirmed"?"Bank transfer verified by YATRIO.":"Funds verified, but the seat hold expired. Booking requires manual resolution."});}}catch(e){console.error("Bank transfer verification notification failed.");}
  return res.json({verified:true,payment_status:"succeeded",booking_status:state,message:state==="confirmed"?"Bank credit verified and ticket confirmed.":"Bank credit verified; seat hold expired, so booking requires manual review/refund handling."});
 }
 const note=String(b.admin_note||"").trim().slice(0,500);
 await db.transaction([
  {sql:"UPDATE payment_transactions SET status='failed',failure_reason=$1,provider_payload=COALESCE(provider_payload,'{}'::jsonb)||$2::jsonb,updated_at=now() WHERE id=$3 AND status='pending'",params:[note||"Bank transfer could not be matched to cleared funds.",JSON.stringify({verification:"rejected_by_admin",admin_note:note}),id]},
  {sql:"UPDATE bookings SET status='expired',hold_expires_at=NULL WHERE id=$1 AND status='awaiting_payment'",params:[p.booking_id]},
  {sql:"UPDATE seat_inventory SET status='available',booking_id=NULL,hold_token=NULL,hold_expires_at=NULL WHERE booking_id=$1 AND status='held'",params:[p.booking_id]}
 ]);
 return res.json({verified:false,payment_status:"failed",message:"Transfer submission rejected; the pending reservation was expired and held seats released."});
}