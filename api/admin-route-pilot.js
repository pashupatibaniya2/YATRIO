import { db } from "hatchable";
export const access = "admin";
export const methods = ["GET","POST"];
const clean=(v,max=1200)=>String(v??"").trim().slice(0,max);
export default async function(req,res){
 if(req.method==="GET"){
  const [routes,tasks,network,leads]=await Promise.all([
   db.query("SELECT r.id,ca.name AS origin,cz.name AS destination,r.distance_km,r.duration_label,(SELECT count(*)::int FROM schedules s WHERE s.route_id=r.id AND s.status='scheduled' AND s.departure_at>now()) AS future_departures,(SELECT count(DISTINCT b.operator_id)::int FROM schedules s JOIN buses b ON b.id=s.bus_id JOIN operators o ON o.id=b.operator_id WHERE s.route_id=r.id AND s.status='scheduled' AND s.departure_at>now() AND o.status='approved' AND (SELECT count(*) FROM operator_documents d WHERE d.operator_id=o.id AND d.review_status='approved')=4 AND (SELECT count(*) FROM operator_documents d WHERE d.operator_id=o.id)=4) AS verified_operators,(SELECT count(DISTINCT b.id)::int FROM schedules s JOIN buses b ON b.id=s.bus_id WHERE s.route_id=r.id AND s.status='scheduled' AND s.departure_at>now() AND b.status='active') AS active_scheduled_buses FROM routes r JOIN terminals ta ON ta.id=r.origin_terminal_id JOIN terminals tz ON tz.id=r.destination_terminal_id JOIN cities ca ON ca.id=ta.city_id JOIN cities cz ON cz.id=tz.city_id ORDER BY ca.name,cz.name"),
   db.query("SELECT route_id,task_key,task_label,is_complete,notes,updated_at FROM route_pilot_tasks ORDER BY task_label"),
   db.query("SELECT (SELECT count(*)::int FROM operators WHERE status='approved' AND owner_user_id IS NOT NULL) AS approved_operators,(SELECT count(*)::int FROM operators WHERE status='pending' AND owner_user_id IS NOT NULL) AS pending_real_operators,(SELECT count(*)::int FROM buses b JOIN operators o ON o.id=b.operator_id WHERE b.status='active' AND o.owner_user_id IS NOT NULL AND o.status='approved') AS active_real_buses,(SELECT count(*)::int FROM schedules s JOIN buses b ON b.id=s.bus_id JOIN operators o ON o.id=b.operator_id WHERE s.status='scheduled' AND s.departure_at>now() AND o.status='approved' AND o.owner_user_id IS NOT NULL) AS real_future_departures,(SELECT count(*)::int FROM operators WHERE description ILIKE '%sample operator for product demonstration%') AS demo_operators"),
   db.query("SELECT status,count(*)::int AS count FROM operator_acquisition_leads GROUP BY status")
  ]);
  return res.json({generated_at:new Date().toISOString(),routes:routes.rows,tasks:tasks.rows,network:network.rows[0],acquisition:leads.rows,policy:"Pilot route list is a planning baseline. A route is not bookable until real operator verification, bus and driver checks, future schedule, seat inventory, payment and support controls are complete."});
 }
 const b=req.body||{},routeId=clean(b.route_id,50),taskKey=clean(b.task_key,60),notes=clean(b.notes,1200),done=b.is_complete===true;
 if(!/^[0-9a-f-]{36}$/i.test(routeId)||!/^[a-z_]{3,60}$/.test(taskKey))return res.status(400).json({error:"Choose a valid pilot route and checklist item."});
 if(done&&notes.length<10)return res.status(400).json({error:"Add a short evidence note (at least 10 characters) before marking this item complete."});
 const updated=await db.query("UPDATE route_pilot_tasks SET is_complete=$1,notes=$2,updated_by=$3,updated_at=now() WHERE route_id=$4 AND task_key=$5 RETURNING route_id,task_key,is_complete,notes,updated_at",[done,notes,String(req.member?.id||"admin"),routeId,taskKey]);
 if(!updated.rows.length)return res.status(404).json({error:"Pilot checklist item not found."});
 return res.json({task:updated.rows[0],message:"Pilot checklist updated."});
}