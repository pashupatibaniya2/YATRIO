import { db, storage } from "hatchable";
function publicSeatLayoutConfig(value){const clean=v=>Array.isArray(v)?v.map(clean):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).filter(([k])=>!/(storage.?key|secret|password|token)/i.test(k)).map(([k,x])=>[k,clean(x)])):v;return clean(value||{});}
export const access="public";
export const methods=["GET"];
export default async function(req,res){
 const {rows}=await db.query(
  "SELECT b.id AS bus_id,b.name AS bus_name,b.bus_type,b.capacity,b.amenities,b.seat_layout_config,o.name AS operator_name,o.slug AS operator_slug,(SELECT count(*) FROM schedules s WHERE s.bus_id=b.id AND s.status='scheduled' AND s.departure_at>now())::int AS upcoming_services FROM buses b JOIN operators o ON o.id=b.operator_id WHERE b.status='active' AND o.status='approved' AND (SELECT count(*) FROM operator_documents od WHERE od.operator_id=o.id AND od.review_status='approved')=4 AND (SELECT count(*) FROM operator_documents od WHERE od.operator_id=o.id)=4 ORDER BY o.name,b.name LIMIT 80");
 const ids=rows.map(x=>x.bus_id);
 const imgs=ids.length?await db.query("SELECT bus_id,id,image_type,alt_text,storage_key,sort_order FROM (SELECT bus_id,id,image_type,alt_text,storage_key,sort_order,ROW_NUMBER() OVER(PARTITION BY bus_id ORDER BY sort_order,created_at) AS image_rank FROM bus_fleet_images WHERE bus_id=ANY($1::uuid[]) AND review_status='approved') ranked WHERE image_rank<=4 ORDER BY bus_id,image_rank",[ids]):{rows:[]};
 const grouped=new Map();
 const resolvedImages=await Promise.all(imgs.rows.map(async im=>{try{return {id:im.id,bus_id:im.bus_id,image_type:im.image_type,alt_text:im.alt_text,url:await storage.url(im.storage_key)}}catch(e){return null}}));
 for(const im of resolvedImages){if(!im)continue;if(!grouped.has(im.bus_id))grouped.set(im.bus_id,[]);grouped.get(im.bus_id).push(im);}
 const vehicles=await Promise.all(rows.map(async b=>{
  const config=b.seat_layout_config||{},vehicle=config.vehicle||{},exterior=vehicle.exterior||{};let logo_url=null;
  if(exterior.logo_storage_key){try{logo_url=await storage.url(exterior.logo_storage_key)}catch(e){}}
  return {bus_id:b.bus_id,bus_name:b.bus_name,bus_type:b.bus_type,capacity:b.capacity,amenities:Array.isArray(b.amenities)?b.amenities:[],operator_name:b.operator_name,operator_slug:b.operator_slug,upcoming_services:b.upcoming_services,seat_layout_config:publicSeatLayoutConfig(config),bus_images:grouped.get(b.bus_id)||[],logo_url};
 }));
 res.json({vehicles,count:vehicles.length,demo_data:true,notice:"Fleet records and schedules may include demonstration data. Only approved operator fleet photos and logos are shown."});
}