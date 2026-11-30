import { db } from "hatchable";
export const access = "user";
export const methods = ["GET"];

export default async function(req,res) {
  const uid=String(req.user?.id||"");
  if(!uid)return res.status(401).json({error:"Sign in to view your own YATRIO account information."});

  const ref=String(req.query.booking_ref||"").trim().toUpperCase().slice(0,24);
  let bookings;
  if(ref) {
    if(!/^YT[A-Z0-9]{6,20}$/.test(ref))return res.status(400).json({error:"Enter a valid YATRIO booking reference."});
    bookings=await db.query(
      "SELECT bk.pnr AS booking_ref,bk.status,bk.payment_mode,bk.total_amount,bk.currency,bk.created_at,s.departure_at,ca.name AS origin,cz.name AS destination,b.name AS bus_name FROM bookings bk JOIN schedules s ON s.id=bk.schedule_id JOIN buses b ON b.id=s.bus_id JOIN routes r ON r.id=s.route_id JOIN terminals ta ON ta.id=r.origin_terminal_id JOIN terminals tz ON tz.id=r.destination_terminal_id JOIN cities ca ON ca.id=ta.city_id JOIN cities cz ON cz.id=tz.city_id WHERE bk.customer_user_id=$1 AND upper(bk.pnr)=$2 LIMIT 1",
      [uid,ref]
    );
    if(!bookings.rows.length)return res.status(404).json({error:"That booking reference was not found in your signed-in YATRIO account."});
  } else {
    bookings=await db.query(
      "SELECT bk.pnr AS booking_ref,bk.status,bk.payment_mode,bk.total_amount,bk.currency,bk.created_at,s.departure_at,ca.name AS origin,cz.name AS destination,b.name AS bus_name FROM bookings bk JOIN schedules s ON s.id=bk.schedule_id JOIN buses b ON b.id=s.bus_id JOIN routes r ON r.id=s.route_id JOIN terminals ta ON ta.id=r.origin_terminal_id JOIN terminals tz ON tz.id=r.destination_terminal_id JOIN cities ca ON ca.id=ta.city_id JOIN cities cz ON cz.id=tz.city_id WHERE bk.customer_user_id=$1 ORDER BY bk.created_at DESC LIMIT 5",
      [uid]
    );
  }

  const op=(await db.query(
    "SELECT o.id,o.name,o.status FROM operators o JOIN operator_users ou ON ou.operator_id=o.id WHERE ou.user_id=$1 ORDER BY o.created_at DESC LIMIT 1",
    [uid]
  )).rows[0]||null;
  let operator=null;
  if(op) {
    const docs=await db.query(
      "SELECT document_type,review_status,review_note FROM operator_documents WHERE operator_id=$1 ORDER BY document_type",
      [op.id]
    );
    const fleet=await db.query(
      "SELECT count(*)::int AS total_buses,count(*) FILTER (WHERE status='active')::int AS active_buses FROM buses WHERE operator_id=$1",
      [op.id]
    );
    const schedules=await db.query(
      "SELECT count(*) FILTER (WHERE status='scheduled' AND departure_at>now())::int AS upcoming_departures FROM schedules s JOIN buses b ON b.id=s.bus_id WHERE b.operator_id=$1",
      [op.id]
    );
    operator={
      name:op.name,
      status:op.status,
      documents:docs.rows,
      fleet:fleet.rows[0]||{total_buses:0,active_buses:0},
      upcoming_departures:schedules.rows[0]?.upcoming_departures||0,
      required_document_types:["business_registration","pan_vat","transport_license","authorized_contact_id"]
    };
  }

  return res.json({
    account_context:true,
    privacy:"Only information belonging to the signed-in account is returned. No passwords, payment credentials, passenger contact details or document files are exposed.",
    bookings:bookings.rows,
    booking_lookup:ref?ref:null,
    operator
  });
}