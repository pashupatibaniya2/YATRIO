import { db } from "hatchable";
export const access = "public";
export const methods = ["GET"];
export default async function(req,res) {
  const scheduleId = String(req.query.schedule_id || "");
  if (!/^[0-9a-f-]{36}$/i.test(scheduleId)) return res.status(400).json({error:"A valid schedule_id is required."});
  const eligible=await db.query("SELECT s.id FROM schedules s JOIN buses b ON b.id=s.bus_id JOIN operators o ON o.id=b.operator_id WHERE s.id=$1 AND s.status='scheduled' AND s.departure_at>now() AND b.status='active' AND o.status='approved' AND (SELECT count(*) FROM operator_documents od WHERE od.operator_id=o.id AND od.review_status='approved')=4 AND (SELECT count(*) FROM operator_documents od WHERE od.operator_id=o.id)=4",[scheduleId]);
  if(!eligible.rows.length)return res.status(404).json({error:"This departure is not currently available."});
  // Read-only public endpoint: expired holds display as available; the booking transaction and expiry job perform state changes.
  const { rows } = await db.query(
    "SELECT si.id AS inventory_id, bs.seat_number, bs.seat_type, CASE WHEN si.status='booked' THEN 'booked' WHEN si.status='blocked' THEN 'blocked' WHEN si.status='held' AND si.hold_expires_at > now() THEN 'held' ELSE 'available' END AS display_status FROM seat_inventory si JOIN bus_seats bs ON bs.id=si.seat_id WHERE si.schedule_id=$1 ORDER BY bs.seat_number",
    [scheduleId]
  );
  res.json({ seats: rows, demo_data: false });
}