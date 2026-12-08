import { db, storage } from "hatchable";
export const access = "public";
export const methods = ["GET"];
export default async function(req,res) {
  const slug=String(req.query.slug||"").trim().toLowerCase();
  if(!/^[a-z0-9-]{2,60}$/.test(slug))return res.status(400).json({error:"A valid operator profile link is required."});
  const found=await db.query("SELECT o.id,o.name,o.slug,o.description,o.phone,o.status,o.created_at,(SELECT count(*) FROM operator_documents d WHERE d.operator_id=o.id AND d.review_status='approved') AS approved_documents,(SELECT count(*) FROM operator_documents d WHERE d.operator_id=o.id) AS total_documents FROM operators o WHERE o.slug=$1 AND o.status='approved' AND (SELECT count(*) FROM operator_documents d WHERE d.operator_id=o.id AND d.review_status='approved')=4 AND (SELECT count(*) FROM operator_documents d WHERE d.operator_id=o.id)=4 LIMIT 1",[slug]);
  if(!found.rows.length)return res.status(404).json({error:"This operator profile is not currently available."});
  const operator=found.rows[0];
  const buses=await db.query("SELECT b.id,b.name,b.bus_type,b.capacity,b.amenities,(SELECT count(*) FROM schedules s WHERE s.bus_id=b.id AND s.status='scheduled' AND s.departure_at>now()) AS upcoming_departures FROM buses b WHERE b.operator_id=$1 AND b.status='active' ORDER BY b.name",[operator.id]);
  const ids=buses.rows.map(x=>x.id);
  const images=ids.length?await db.query("SELECT id,bus_id,image_type,alt_text,storage_key,sort_order FROM (SELECT id,bus_id,image_type,alt_text,storage_key,sort_order,ROW_NUMBER() OVER(PARTITION BY bus_id ORDER BY sort_order,created_at) AS image_rank FROM bus_fleet_images WHERE bus_id=ANY($1::uuid[]) AND review_status='approved') ranked WHERE image_rank<=4 ORDER BY bus_id,image_rank",[ids]):{rows:[]};
  const grouped={};
  const resolvedImages=await Promise.all(images.rows.map(async item=>{try{return {id:item.id,bus_id:item.bus_id,type:item.image_type,alt_text:item.alt_text,url:await storage.url(item.storage_key)}}catch(e){return null}}));
  for(const item of resolvedImages){if(!item)continue;if(!grouped[item.bus_id])grouped[item.bus_id]=[];grouped[item.bus_id].push({id:item.id,type:item.type,alt_text:item.alt_text,url:item.url});}
  const routes=await db.query("SELECT DISTINCT ca.name AS origin,cz.name AS destination FROM schedules s JOIN buses b ON b.id=s.bus_id JOIN routes r ON r.id=s.route_id JOIN terminals ta ON ta.id=r.origin_terminal_id JOIN terminals tz ON tz.id=r.destination_terminal_id JOIN cities ca ON ca.id=ta.city_id JOIN cities cz ON cz.id=tz.city_id WHERE b.operator_id=$1 AND b.status='active' AND s.status='scheduled' AND s.departure_at>now() ORDER BY ca.name,cz.name",[operator.id]);
  const reviews=await db.query("SELECT id,rating,title,body,created_at FROM operator_reviews WHERE operator_id=$1 AND status='published' ORDER BY created_at DESC LIMIT 12",[operator.id]);
  const rating=await db.query("SELECT count(*)::int AS review_count,round(avg(rating)::numeric,1) AS average_rating FROM operator_reviews WHERE operator_id=$1 AND status='published'",[operator.id]);
  return res.json({operator:{name:operator.name,slug:operator.slug,description:operator.description,phone:operator.phone,verified:Number(operator.approved_documents)===4&&Number(operator.total_documents)===4,approved_documents:Number(operator.approved_documents)},buses:buses.rows.map(b=>({...b,amenities:b.amenities||[],images:grouped[b.id]||[]})),routes:routes.rows,reviews:reviews.rows,review_count:rating.rows[0].review_count,average_rating:rating.rows[0].average_rating,demo_data:true});
}