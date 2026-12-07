import { db } from "hatchable";
export const access = "user";
export const methods = ["GET"];

export default async function(req,res) {
  const bookingId=String(req.query?.booking_id||"");
  if(!/^[0-9a-f-]{36}$/i.test(bookingId)) return res.status(400).json({error:"A valid booking reference is required."});
  const uid=String(req.user?.id||"");
  const result=await db.query(
    "SELECT bk.id,bk.pnr,bk.passenger_name,bk.passenger_phone,bk.passenger_email,bk.seat_numbers,bk.total_amount,bk.currency,bk.status,bk.payment_mode,bk.created_at,bk.hold_expires_at,s.departure_at,s.arrival_at,b.name AS bus_name,b.registration_no,b.bus_type,o.name AS operator_name,o.phone AS operator_phone,ta.name AS origin_terminal,tz.name AS destination_terminal,ca.name AS origin_city,cz.name AS destination_city,COALESCE((SELECT p.status FROM payment_transactions p WHERE p.booking_type='bus' AND p.booking_id=bk.id ORDER BY p.created_at DESC LIMIT 1),'not_started') AS payment_status,COALESCE((SELECT p.provider FROM payment_transactions p WHERE p.booking_type='bus' AND p.booking_id=bk.id ORDER BY p.created_at DESC LIMIT 1),bk.payment_mode) AS payment_provider FROM bookings bk JOIN schedules s ON s.id=bk.schedule_id JOIN buses b ON b.id=s.bus_id JOIN operators o ON o.id=b.operator_id JOIN routes r ON r.id=s.route_id JOIN terminals ta ON ta.id=r.origin_terminal_id JOIN terminals tz ON tz.id=r.destination_terminal_id JOIN cities ca ON ca.id=ta.city_id JOIN cities cz ON cz.id=tz.city_id WHERE bk.id=$1 AND bk.customer_user_id=$2 LIMIT 1",
    [bookingId,uid]
  );
  if(!result.rows.length) return res.status(404).json({error:"This booking could not be found in your account."});
  const x=result.rows[0];
  const ticketIssued=x.status==="confirmed" && x.payment_status==="succeeded";
  return res.json({
    ticket_issued:ticketIssued,
    booking:{
      pnr:x.pnr,passenger_name:x.passenger_name,passenger_phone:x.passenger_phone,
      passenger_email:x.passenger_email,seat_numbers:x.seat_numbers||[],
      total_amount:Number(x.total_amount),currency:x.currency||"NPR",
      status:x.status,payment_status:x.payment_status,payment_provider:x.payment_provider,
      payment_mode:x.payment_mode,created_at:x.created_at,hold_expires_at:x.hold_expires_at
    },
    journey:{
      origin_city:x.origin_city,destination_city:x.destination_city,
      origin_terminal:x.origin_terminal,destination_terminal:x.destination_terminal,
      departure_at:x.departure_at,arrival_at:x.arrival_at,
      bus_name:x.bus_name,bus_type:x.bus_type,registration_no:x.registration_no,
      operator_name:x.operator_name,operator_phone:x.operator_phone
    },
    message:ticketIssued?"Payment is verified and this ticket is confirmed.":x.status==="payment_review"?"Payment needs manual review. This is not a confirmed ticket.":"This reservation is not yet a confirmed ticket. Complete payment and wait for YATRIO verification."
  });
}