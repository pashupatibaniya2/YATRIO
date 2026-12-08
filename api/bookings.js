import { db } from "hatchable";
import { notifyBooking } from "lib/booking-notifications.js";
import { enforceUserRateLimit } from "lib/request-rate-limit.js";
export const access = "user";
export const methods = ["POST"];
export default async function(req,res) {
  const uid = String(req.user?.id || "");
  if (!uid) return res.status(401).json({error:"Please sign in before reserving seats."});
  const limitCheck = await enforceUserRateLimit(uid, "booking-create", 10, 10);
  if (!limitCheck.allowed) { res.setHeader("Retry-After", String(limitCheck.retryAfter)); return res.status(429).json({error:"Too many reservation attempts. Please wait before trying again.",retry_after_seconds:limitCheck.retryAfter}); }
  const body = req.body && typeof req.body === "object" ? req.body : {};
  const paymentProvider = String(body.payment_provider || "");
  const holdMinutes = paymentProvider === "bank_transfer" ? 30 : 8;
  const scheduleId = String(body.schedule_id || "");
  const name = String(body.passenger_name || "").trim();
  const phone = String(body.passenger_phone || "").trim();
  const email = String(body.passenger_email || "").trim();
  const seatIds = Array.isArray(body.seat_ids) ? [...new Set(body.seat_ids.map(String))] : [];
  const phoneDigits = phone.replace(/\D/g, "");
  const validName = name.length >= 2 && name.length <= 100 && !/[\u0000-\u001f]/.test(name);
  const validPhone = /^[+()\-\s.\d]+$/.test(phone) && phoneDigits.length >= 7 && phoneDigits.length <= 15;
  const validEmail = !email || (email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email));
  if (!/^[0-9a-f-]{36}$/i.test(scheduleId) || !validName || !validPhone || !validEmail || seatIds.length < 1 || seatIds.length > 6 || seatIds.some(x => !/^[0-9a-f-]{36}$/i.test(x))) {
    return res.status(400).json({error:"Check the passenger name, mobile number, optional email, and select 1–6 valid seats."});
  }
  const { rows: scheduleRows } = await db.query(
    "SELECT s.fare,s.bus_id,b.operator_id,o.commission_rate FROM schedules s JOIN buses b ON b.id=s.bus_id JOIN operators o ON o.id=b.operator_id WHERE s.id=$1 AND s.status='scheduled' AND s.departure_at > now() AND o.status='approved' AND b.status='active' AND (SELECT count(*) FROM operator_documents od WHERE od.operator_id=o.id AND od.review_status='approved')=4 AND (SELECT count(*) FROM operator_documents od WHERE od.operator_id=o.id)=4",
    [scheduleId]
  );
  if (!scheduleRows.length) return res.status(404).json({error:"This departure is no longer available."});
  if(paymentProvider==="bank_transfer"){
    const method=await db.query("SELECT enabled,account_holder,bank_name,account_number FROM yatrio_payment_method_settings WHERE method_code='bank_transfer' LIMIT 1");
    if(!method.rows.length||!method.rows[0].enabled||!method.rows[0].account_holder||!method.rows[0].bank_name||!method.rows[0].account_number)return res.status(503).json({error:"Nepal bank transfer is not configured for checkout yet."});
  }
  const token = crypto.randomUUID();
  const held = await db.query(
    "WITH requested AS MATERIALIZED (SELECT id,seat_id,status,hold_expires_at FROM seat_inventory WHERE schedule_id=$2 AND id=ANY($3::uuid[]) ORDER BY id FOR UPDATE), claimable AS MATERIALIZED (SELECT id,seat_id FROM requested WHERE status='available' OR (status='held' AND hold_expires_at < now())), claim_count AS (SELECT count(*)::int AS total FROM claimable), claimed AS (UPDATE seat_inventory si SET status='held',hold_token=$1,hold_expires_at=now()+($4::int * interval '1 minute') FROM claimable c CROSS JOIN claim_count cc WHERE si.id=c.id AND cc.total=cardinality($3::uuid[]) AND (si.status='available' OR (si.status='held' AND si.hold_expires_at < now())) RETURNING si.id,si.seat_id) SELECT id,seat_id FROM claimed",
    [token,scheduleId,seatIds,holdMinutes]
  );
  if (held.rows.length !== seatIds.length) {
    await db.query("UPDATE seat_inventory SET status='available', hold_token=NULL, hold_expires_at=NULL, booking_id=NULL WHERE hold_token=$1",[token]);
    return res.status(409).json({error:"One or more selected seats have just been taken. Please refresh the seat map."});
  }
  const { rows: seatRows } = await db.query("SELECT seat_number FROM bus_seats WHERE id=ANY($1::uuid[]) ORDER BY seat_number",[held.rows.map(x=>x.seat_id)]);
  const fare = Number(scheduleRows[0].fare);
  const gross = fare * seatIds.length;
  const rate = Number(scheduleRows[0].commission_rate);
  const commission = Math.round((gross * rate / 100) * 100) / 100;
  const payout = Math.round((gross - commission) * 100) / 100;
  const pnr = "YT" + crypto.randomUUID().replace(/-/g,"").slice(0,8).toUpperCase();
  try {
    const created = await db.query(
      "INSERT INTO bookings (pnr,schedule_id,passenger_name,passenger_email,passenger_phone,seat_numbers,total_amount,status,payment_mode,customer_user_id,operator_id,commission_rate,commission_amount,provider_payout_amount,currency,hold_expires_at) VALUES ($1,$2,$3,$4,$5,$6,$7,'awaiting_payment','unpaid',$8,$9,$10,$11,$12,'NPR',now()+($13::int * interval '1 minute')) RETURNING id,pnr,total_amount,status,created_at,commission_amount,provider_payout_amount,hold_expires_at",
      [pnr,scheduleId,name,email,phone,seatRows.map(x=>x.seat_number),gross,req.user?.id ? String(req.user.id) : null,scheduleRows[0].operator_id,rate,commission,payout,holdMinutes]
    );
    const linked=await db.query("UPDATE seat_inventory SET booking_id=$1 WHERE hold_token=$2 AND status='held' AND hold_expires_at > now() RETURNING id",[created.rows[0].id,token]);
    if(linked.rows.length!==seatIds.length) throw new Error("The seat hold expired before the reservation could be completed. Please select seats again.");
    try { await notifyBooking({userId:String(req.user?.id||""),bookingType:"bus",bookingId:created.rows[0].id,bookingRef:created.rows[0].pnr,eventType:"bus_request",to:email,phone,name,service:"Bus journey",amount:gross,currency:"NPR",details:"Seats: "+seatRows.map(x=>x.seat_number).join(", ")}); } catch(e) { console.error("Booking notification could not be recorded."); }
    res.status(201).json({booking:created.rows[0], seats:seatRows.map(x=>x.seat_number), hold_expires_in_minutes:holdMinutes, payment_required:true, message:"Reservation reference created. Payment is required; the booking is not a confirmed ticket until the wallet provider verifies payment."});
  } catch (e) {
    await db.query("UPDATE bookings SET status='expired' WHERE pnr=$1 AND status='awaiting_payment'",[pnr]);
    await db.query("UPDATE seat_inventory SET status='available',hold_token=NULL,hold_expires_at=NULL,booking_id=NULL WHERE hold_token=$1",[token]);
    const message=String(e.message||"");
    return res.status(409).json({error:message.startsWith("The seat hold expired")?message:"Reservation could not be completed. Please refresh the seat map and try again."});
  }
}