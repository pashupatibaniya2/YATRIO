import { db, storage } from "hatchable";
function publicSeatLayoutConfig(value){const clean=v=>Array.isArray(v)?v.map(clean):v&&typeof v==="object"?Object.fromEntries(Object.entries(v).filter(([k])=>!/(storage.?key|secret|password|token)/i.test(k)).map(([k,x])=>[k,clean(x)])):v;return clean(value||{});}
export const access = "public";
export const methods = ["GET"];
export default async function(req,res) {
 const from=String(req.query.from||"").trim(),to=String(req.query.to||"").trim(),date=String(req.query.date||"").trim();
 const {rows}=await db.query(
  "SELECT s.id AS schedule_id,b.id AS bus_id,b.operator_id,o.name AS operator_name,o.slug AS operator_slug,b.name AS bus_name,b.bus_type,b.capacity,b.amenities,b.seat_layout_config,r.distance_km,r.duration_label,a.name AS origin_terminal,z.name AS destination_terminal,ca.name AS origin_city,cz.name AS destination_city,s.departure_at,s.arrival_at,s.fare,(SELECT count(*) FROM seat_inventory si WHERE si.schedule_id=s.id AND (si.status='available' OR (si.status='held' AND si.hold_expires_at<now()))) AS available_seats FROM schedules s JOIN buses b ON b.id=s.bus_id JOIN operators o ON o.id=b.operator_id JOIN routes r ON r.id=s.route_id JOIN terminals a ON a.id=r.origin_terminal_id JOIN terminals z ON z.id=r.destination_terminal_id JOIN cities ca ON ca.id=a.city_id JOIN cities cz ON cz.id=z.city_id WHERE o.status='approved' AND (o.description IS NULL OR o.description NOT ILIKE '%sample operator for product demonstration%') AND (SELECT count(*) FROM operator_documents od WHERE od.operator_id=o.id AND od.review_status='approved')=4 AND (SELECT count(*) FROM operator_documents od WHERE od.operator_id=o.id)=4 AND b.status='active' AND s.status='scheduled' AND s.departure_at>now() AND ($1='' OR lower(ca.name)=lower($1)) AND ($2='' OR lower(cz.name)=lower($2)) AND ($3='' OR to_char(s.departure_at AT TIME ZONE 'Asia/Kathmandu','YYYY-MM-DD')=$3) ORDER BY s.departure_at ASC LIMIT 100",[from,to,date]);
 const ids=[...new Set(rows.map(x=>x.bus_id))],operatorIds=[...new Set(rows.map(x=>x.operator_id))];
 const images=ids.length?await db.query("SELECT id,bus_id,image_type,alt_text,storage_key,sort_order FROM (SELECT id,bus_id,image_type,alt_text,storage_key,sort_order,ROW_NUMBER() OVER(PARTITION BY bus_id ORDER BY sort_order,created_at) AS image_rank FROM bus_fleet_images WHERE bus_id=ANY($1::uuid[]) AND review_status='approved') ranked WHERE image_rank<=4 ORDER BY bus_id,image_rank",[ids]):{rows:[]};
 const grouped=new Map();
 const resolvedImages=await Promise.all(images.rows.map(async image=>{try{return {...image,url:await storage.url(image.storage_key)}}catch(e){return null}}));
 for(const image of resolvedImages){if(!image)continue;if(!grouped.has(image.bus_id))grouped.set(image.bus_id,[]);grouped.get(image.bus_id).push(image);}
 const base=(await db.query("SELECT rules FROM yatrio_cancellation_policy WHERE id=1")).rows[0]?.rules||[];
 const custom=operatorIds.length?await db.query("SELECT operator_id,rules FROM operator_cancellation_policies WHERE operator_id=ANY($1::uuid[])",[operatorIds]):{rows:[]};
 const byOperator=new Map(custom.rows.map(x=>[x.operator_id,x.rules]));
 const results=rows.map(x=>{
  const own=byOperator.get(x.operator_id);
  const rules=base.map((tier,i)=>{const requested=own?.[i]?.fee_percent;const fee=Math.min(Number.isFinite(Number(requested))?Number(requested):Number(tier.fee_percent),Number(tier.fee_percent));return {...tier,fee_percent:fee,refund_percent:100-fee};});
  return {...x,seat_layout_config:publicSeatLayoutConfig(x.seat_layout_config),cancellation_policy:{rules,source:own?"operator":"platform"},bus_images:(grouped.get(x.bus_id)||[]).map(({id,image_type,alt_text,url})=>({id,image_type,alt_text,url})),seat_layout_image:(grouped.get(x.bus_id)||[]).find(i=>i.image_type==='seat_layout')?.url||null};
 });
 res.json({results,demo_data:false,message:results.length?"Live departures from verified operators.":"No verified bus departures are available for this route and date yet. Try another date or route. Only published schedules from verified operators are shown."});
}