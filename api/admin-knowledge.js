import { db } from "hatchable";
export const access="admin";
export const methods=["GET","POST"];
const clean=(v,n)=>String(v??"").trim().slice(0,n);
function parseLinks(v){
 if(!Array.isArray(v))return [];
 return v.slice(0,5).map(x=>({label:clean(x?.label,60),href:clean(x?.href,180)}))
  .filter(x=>x.label&&/^\/(?!\/)/.test(x.href));
}
export default async function(req,res){
 if(req.method==="GET"){
  const r=await db.query("SELECT id,title,audience,keywords,answer,links,active,updated_by,created_at,updated_at FROM yatrio_knowledge_articles ORDER BY updated_at DESC LIMIT 300");
  return res.json({articles:r.rows});
 }
 const b=req.body||{},action=clean(b.action,20),actor=String(req.user?.id||"admin");
 if(action==="delete"){
  const id=clean(b.id,50);
  if(!/^[0-9a-f-]{36}$/i.test(id))return res.status(400).json({error:"Invalid knowledge article."});
  const r=await db.query("DELETE FROM yatrio_knowledge_articles WHERE id=$1 RETURNING id",[id]);
  if(!r.rows.length)return res.status(404).json({error:"Article not found."});
  return res.json({deleted:true,id});
 }
 const id=clean(b.id,50),title=clean(b.title,160),audience=clean(b.audience,20),answer=clean(b.answer,5000);
 const keywords=[...new Set((Array.isArray(b.keywords)?b.keywords: String(b.keywords||"").split(",")).map(x=>clean(x,60).toLowerCase()).filter(Boolean))].slice(0,20);
 const links=parseLinks(b.links);
 if(id&&!/^[0-9a-f-]{36}$/i.test(id))return res.status(400).json({error:"Invalid article ID."});
 if(title.length<3||answer.length<10||!["passenger","operator","both"].includes(audience)||!keywords.length)
  return res.status(400).json({error:"Provide a title, audience, at least one keyword and an answer of at least 10 characters."});
 const r=await db.query(
  "INSERT INTO yatrio_knowledge_articles(id,title,audience,keywords,answer,links,active,updated_by,updated_at) VALUES(COALESCE($1::uuid,gen_random_uuid()),$2,$3,$4,$5,$6::jsonb,$7,$8,now()) ON CONFLICT(id) DO UPDATE SET title=EXCLUDED.title,audience=EXCLUDED.audience,keywords=EXCLUDED.keywords,answer=EXCLUDED.answer,links=EXCLUDED.links,active=EXCLUDED.active,updated_by=EXCLUDED.updated_by,updated_at=now() RETURNING id,title,audience,keywords,answer,links,active,updated_by,created_at,updated_at",
  [id||null,title,audience,keywords,answer,JSON.stringify(links),b.active!==false,actor]);
 return res.status(id?200:201).json({article:r.rows[0],message:id?"Knowledge article updated.":"Knowledge article created."});
}