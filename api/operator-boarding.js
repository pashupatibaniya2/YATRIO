import { db } from "hatchable";
export const access = "user";
export const methods = ["GET","POST"];
async function operatorForUser(userId) {
  const r=await db.query("SELECT o.id,o.name FROM operators o JOIN operator_users ou ON ou.operator_id=o.id WHERE ou.user_id=$1 AND ou.role IN ('owner','admin') AND o.status='approved' ORDER BY o.created_at DESC LIMIT 1",[userId]);
  return r.rows[0]||null;
}
async function bookingForOperator(pnr,operatorId) {
  const r=await db.query(
    "SELECT bk.id,bk.customer_user_id,bk.pnr,bk.passenger_name,bk.passenger_phone,bk.seat_numbers,bk.status,bk.total_amount,bk.currency,s.departure_at,s.arrival_at,b.name AS bus_name,b.registration_no,ca.name AS origin_city,cz.name AS destination_city,ta.name AS origin_terminal,tz.name AS destination_terminal,COALESCE((SELECT p.status FROM payment_transactions p WHERE p.booking_type='bus' AND p.booking_id=bk.id ORDER BY p.created_at DESC LIMIT 1),'not_started') AS payment_status,(SELECT bt.created_at FROM booking_timeline bt WHERE bt.booking_type='bus' AND bt.booking_id=bk.id AND bt.event_type='bus_boarded' ORDER BY bt.created_at DESC LIMIT 1) AS boarded_at FROM bookings bk JOIN schedules s ON s.id=bk.schedule_id JOIN buses b ON b.id=s.bus_id JOIN routes r ON r.id=s.route_id JOIN terminals ta ON ta.id=r.origin_terminal_id JOIN terminals tz ON tz.id=r.destination_terminal_id JOIN cities ca ON ca.id=ta.city_id JOIN cities cz ON cz.id=tz.city_id WHERE bk.pnr=$1 AND b.operator_id=$2 LIMIT 1",
    [pnr,operatorId]
  );
  return r.rows[0]||null;
}
function safeBooking(x) {
 return {pnr:x.pnr,passenger_name:x.passenger_name,seat_numbers:x.seat_numbers||[],status:x.status,payment_status:x.payment_status,boarded_at:x.boarded_at,departure_at:x.departure_at,arrival_at:x.arrival_at,bus_name:x.bus_name,registration_no:x.registration_no,origin_city:x.origin_city,destination_city:x.destination_city,origin_terminal:x.origin_terminal,destination_terminal:x.destination_terminal,total_amount:Number(x.total_amount),currency:x.currency||"NPR"};
}
async function recordBoarding(x,operator,uid,res) {
 if(x.status!=="confirmed"||x.payment_status!=="succeeded")return res.status(409).json({error:"Boarding is blocked. The booking must be confirmed and payment must be verified first."});
 if(!x.customer_user_id)return res.status(409).json({error:"This booking has no customer account timeline and cannot be checked in through this workflow."});
 const recorded=await db.query(
  "WITH event AS (INSERT INTO booking_timeline (user_id,booking_type,booking_id,event_type,title,detail) VALUES ($1,'bus',$2,'bus_boarded',$3,$4) ON CONFLICT (booking_type,booking_id,event_type) WHERE event_type='bus_boarded' DO NOTHING RETURNING id,created_at) INSERT INTO operator_admin_audit (actor_user_id,action,target_type,target_id,operator_id,reason,details) SELECT $5,'boarding_confirmed','bus_booking',$2,$6,'Passenger checked in by operator',jsonb_build_object('pnr',$7,'seat_numbers',$8::jsonb,'passenger_name',$3,'timeline_event_id',event.id) FROM event RETURNING id,created_at",
  [x.customer_user_id,x.id,x.passenger_name,"Passenger "+x.passenger_name+" boarded. Seats: "+(x.seat_numbers||[]).join(", "),uid,operator.id,x.pnr,JSON.stringify(x.seat_numbers||[])]
 );
 if(!recorded.rows.length)return res.status(409).json({error:"This booking was already checked in. Duplicate boarding is prevented."});
 return res.status(201).json({success:true,boarding:{pnr:x.pnr,boarded_at:recorded.rows[0].created_at,passenger_name:x.passenger_name,seat_numbers:x.seat_numbers||[]},message:"Boarding recorded successfully."});
}
async function bookingFromQr(token,operatorId) {
 const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(token));
 const hash=Array.from(new Uint8Array(bytes)).map(x=>x.toString(16).padStart(2,"0")).join("");
 const q=await db.query(
  "SELECT bk.id,bk.customer_user_id,bk.pnr,bk.passenger_name,bk.passenger_phone,bk.seat_numbers,bk.status,bk.total_amount,bk.currency,s.departure_at,s.arrival_at,b.name AS bus_name,b.registration_no,ca.name AS origin_city,cz.name AS destination_city,ta.name AS origin_terminal,tz.name AS destination_terminal,COALESCE((SELECT p.status FROM payment_transactions p WHERE p.booking_type='bus' AND p.booking_id=bk.id ORDER BY p.created_at DESC LIMIT 1),'not_started') AS payment_status,(SELECT bt.created_at FROM booking_timeline bt WHERE bt.booking_type='bus' AND bt.booking_id=bk.id AND bt.event_type='bus_boarded' ORDER BY bt.created_at DESC LIMIT 1) AS boarded_at,a.details->>'expires_at' AS token_expires_at FROM operator_admin_audit a JOIN bookings bk ON bk.id=a.target_id::uuid JOIN schedules s ON s.id=bk.schedule_id JOIN buses b ON b.id=s.bus_id JOIN routes r ON r.id=s.route_id JOIN terminals ta ON ta.id=r.origin_terminal_id JOIN terminals tz ON tz.id=r.destination_terminal_id JOIN cities ca ON ca.id=ta.city_id JOIN cities cz ON cz.id=tz.city_id WHERE a.action='boarding_qr_issued' AND a.target_type='bus_booking' AND a.details->>'token_hash'=$1 AND a.operator_id=$2 AND b.operator_id=$2 ORDER BY a.created_at DESC LIMIT 1",
  [hash,operatorId]
 );
 return q.rows[0]||null;
}
export default async function(req,res) {
 const uid=String(req.user?.id||"");
 if(!uid)return res.status(401).json({error:"Please sign in with an approved operator account."});
 const operator=await operatorForUser(uid);
 if(!operator)return res.status(403).json({error:"Only approved operator owners or administrators can verify boarding for their company."});
 if(req.method==="GET"){
  const pnr=String(req.query?.pnr||"").trim().toUpperCase();
  if(pnr){
   if(!/^[A-Z0-9-]{5,24}$/.test(pnr))return res.status(400).json({error:"Enter a valid PNR reference."});
   const x=await bookingForOperator(pnr,operator.id);
   if(!x)return res.status(404).json({error:"No booking with that PNR was found for your operator."});
   const eligible=x.status==="confirmed"&&x.payment_status==="succeeded";
   return res.json({operator:operator.name,booking:safeBooking(x),eligible,already_boarded:!!x.boarded_at,message:x.boarded_at?"This passenger has already been marked as boarded.":eligible?"Payment is verified. Check the passenger and seat details before confirming boarding.":"Boarding is blocked: this booking is not both confirmed and payment-verified."});
  }
  const list=await db.query("SELECT bt.booking_id,bt.title AS passenger_name,bk.pnr,bk.seat_numbers,s.departure_at,ca.name AS origin,cz.name AS destination,b.name AS bus_name,bt.created_at AS boarded_at FROM booking_timeline bt JOIN bookings bk ON bk.id=bt.booking_id JOIN schedules s ON s.id=bk.schedule_id JOIN buses b ON b.id=s.bus_id JOIN routes r ON r.id=s.route_id JOIN terminals ta ON ta.id=r.origin_terminal_id JOIN terminals tz ON tz.id=r.destination_terminal_id JOIN cities ca ON ca.id=ta.city_id JOIN cities cz ON cz.id=tz.city_id WHERE bt.booking_type='bus' AND bt.event_type='bus_boarded' AND b.operator_id=$1 ORDER BY bt.created_at DESC LIMIT 30",[operator.id]);
  return res.json({operator:operator.name,boardings:list.rows.map(x=>({pnr:x.pnr,passenger_name:x.passenger_name,seat_numbers:x.seat_numbers||[],departure_at:x.departure_at,origin:x.origin,destination:x.destination,bus_name:x.bus_name,boarded_at:x.boarded_at}))});
 }
 if(req.method==="POST"){
  const body=req.body&&typeof req.body==="object"?req.body:{};
  if(body.token){
   const raw=String(body.token).trim();
   const token=raw.startsWith("YATRIO1.")?raw.slice(8):raw;
   if(!/^[A-Za-z0-9_-]{43}$/.test(token))return res.status(400).json({error:"This QR credential is not valid. Ask the passenger to refresh their ticket QR."});
   const x=await bookingFromQr(token,operator.id);
   if(!x)return res.status(404).json({error:"QR credential not found for your operator. Check that this ticket belongs to your company."});
   if(!x.token_expires_at||new Date(x.token_expires_at).getTime()<=Date.now())return res.status(410).json({error:"This boarding QR has expired. Ask the passenger to refresh the QR on their ticket."});
   if(x.boarded_at)return res.status(409).json({error:"This ticket has already been used for boarding."});
   return recordBoarding(x,operator,uid,res);
  }
  const pnr=String(body.pnr||"").trim().toUpperCase();
  if(!/^[A-Z0-9-]{5,24}$/.test(pnr))return res.status(400).json({error:"Enter a valid PNR reference or scan a YATRIO ticket QR."});
  const x=await bookingForOperator(pnr,operator.id);
  if(!x)return res.status(404).json({error:"No booking with that PNR was found for your operator."});
  if(x.boarded_at)return res.status(409).json({error:"This booking has already been marked as boarded."});
  return recordBoarding(x,operator,uid,res);
 }
 return res.status(405).json({error:"Method not allowed."});
}