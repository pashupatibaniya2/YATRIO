import { db } from "hatchable";
export const access = "user";
export const methods = ["DELETE"];
export default async function(req,res) {
  const userId=String(req.user?.id||"");
  if(!userId)return res.status(401).json({error:"Please sign in to manage trip sharing."});
  if(req.method!=="DELETE")return res.status(405).json({error:"Method not allowed."});
  const bookingId=String(req.body?.booking_id||"");
  if(!/^[0-9a-f-]{36}$/i.test(bookingId))return res.status(400).json({error:"A valid booking is required."});
  const owned=await db.query("SELECT id FROM bookings WHERE id=$1 AND customer_user_id=$2",[bookingId,userId]);
  if(!owned.rows.length)return res.status(404).json({error:"This booking could not be found in your account."});
  const revoked=await db.query("DELETE FROM bus_trip_share_links WHERE booking_id=$1 AND user_id=$2 RETURNING booking_id",[bookingId,userId]);
  return res.json({revoked:revoked.rows.length>0,message:revoked.rows.length?"Trip location sharing has been disabled.":"There is no active trip-sharing link for this booking."});
}