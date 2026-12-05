import { db } from "hatchable";
export const access="user";
export const methods=["POST"];
export default async function(req,res){
 const b=req.body||{},bookingId=String(b.booking_id||""),userId=String(req.user.id);
 const sender=String(b.sender_name||"").trim().slice(0,120),reference=String(b.transfer_reference||"").trim().slice(0,120),date=String(b.transfer_date||"").trim();
 if(!/^[0-9a-f-]{36}$/i.test(bookingId)||!sender||!reference||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date))return res.status(400).json({error:"Enter the sender name, bank transaction reference and transfer date."});
 const settings=await db.query("SELECT enabled,account_holder,bank_name,account_number FROM yatrio_payment_method_settings WHERE method_code='bank_transfer' LIMIT 1");
 if(!settings.rows.length||!settings.rows[0].enabled||!settings.rows[0].account_holder||!settings.rows[0].bank_name||!settings.rows[0].account_number)return res.status(503).json({error:"Nepal bank transfer has not been configured by YATRIO yet. No payment was submitted."});
 const found=await db.query("SELECT id,pnr,total_amount,currency,status,hold_expires_at FROM bookings WHERE id=$1 AND customer_user_id=$2 AND status='awaiting_payment' AND hold_expires_at>now() AND (SELECT count(*) FROM seat_inventory si WHERE si.booking_id=bookings.id AND si.status='held' AND si.hold_expires_at>now())=cardinality(seat_numbers)",[bookingId,userId]);
 if(!found.rows.length)return res.status(409).json({error:"The reservation or seat hold has expired. Please select seats again."});
 const booking=found.rows[0],amount=Number(booking.total_amount);
 const duplicate=await db.query("SELECT id FROM payment_transactions WHERE provider='bank_transfer' AND provider_payment_id=$1 AND status IN ('pending','succeeded') LIMIT 1",[reference]);
 if(duplicate.rows.length)return res.status(409).json({error:"That bank transaction reference has already been submitted. Check the reference and contact support if you need help."});
 const active=await db.query("SELECT id,provider FROM payment_transactions WHERE booking_type='bus' AND booking_id=$1 AND user_id=$2 AND status IN ('initiated','pending') AND expires_at>now() LIMIT 1",[bookingId,userId]);
 if(active.rows.length)return res.status(409).json({error:"An active payment attempt already exists using "+active.rows[0].provider+". Complete or allow it to expire before starting bank transfer."});
 const order="YTR-BANK-"+crypto.randomUUID().replace(/-/g,"").slice(0,16).toUpperCase();
 const payload={sender_name:sender,transfer_reference:reference,transfer_date:date,verification:"awaiting_admin_bank_credit_check"};
 const ins=await db.query("INSERT INTO payment_transactions(booking_type,booking_id,booking_ref,user_id,provider,mode,amount,amount_paisa,currency,purchase_order_id,provider_payment_id,status,provider_payload,expires_at) VALUES('bus',$1,$2,$3,'bank_transfer','manual_review',$4,$5,'NPR',$6,$7,'pending',$8::jsonb,now()+interval '30 minutes') RETURNING id,created_at,expires_at",[bookingId,booking.pnr,userId,amount,Math.round(amount*100),order,reference,JSON.stringify(payload)]);
 await db.transaction([
  {sql:"UPDATE bookings SET payment_mode='bank_transfer',hold_expires_at=now()+interval '30 minutes' WHERE id=$1 AND customer_user_id=$2 AND status='awaiting_payment'",params:[bookingId,userId]},
  {sql:"UPDATE seat_inventory SET hold_expires_at=now()+interval '30 minutes' WHERE booking_id=$1 AND status='held'",params:[bookingId]}
 ]);
 return res.status(201).json({payment_id:ins.rows[0].id,booking_ref:booking.pnr,amount,currency:"NPR",status:"pending",expires_at:ins.rows[0].expires_at,account:settings.rows[0],message:"Transfer details submitted. This is not proof of payment and your ticket is not confirmed. YATRIO must verify the actual credit in its Nepal bank account."});
}