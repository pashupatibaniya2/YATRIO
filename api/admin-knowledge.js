import { db } from "hatchable";
export const access="admin";
export const methods=["GET","POST"];
const clean=(v,n)=>String(v??"").trim().slice(0,n);
const snap=a=>({id:a.id,title:a.title,audience:a.audience,keywords:a.keywords,answer:a.answer,links:a.links,active:a.active,version:a.version});
function links(v){return Array.isArray(v)?v.slice(0,5).map(x=>({label:clean(x?.label,60),href:clean(x?.href,180)})).filter(x=>x.label&&/^\/(?!\/)/.test(x.href)):[]}
export default async function(req,res){
 const actor=String(req.user?.id||"admin"),b=req.body||{},action=clean(b.action,20);
 if(req.method==="GET"){
  const [articles,audit,questions]=await Promise.all([
   db.query("SELECT id,title,audience,keywords,answer,links,active,updated_by,created_at,updated_at,version,pending_change,pending_by,pending_at FROM yatrio_knowledge_articles ORDER BY updated_at DESC LIMIT 300"),
   db.query("SELECT id,article_id,action,version,actor,snapshot,created_at FROM yatrio_knowledge_audit ORDER BY created_at DESC LIMIT 100"),
   db.query("SELECT id,normalized_question,occurrences,first_seen,last_seen,status FROM yatrio_unanswered_questions ORDER BY occurrences DESC,last_seen DESC LIMIT 100")
  ]);
  return res.json({articles:articles.rows,audit:audit.rows,questions:questions.rows});
 }
 if(action==="review-question"){
  const status=["reviewed","dismissed","open"].includes(b.status)?b.status:"reviewed";
  const r=await db.query("UPDATE yatrio_unanswered_questions SET status=$2 WHERE id=$1 RETURNING id,status",[b.id,status]);
  return res.json({question:r.rows[0]||null});
 }
 const id=clean(b.id,50);
 if(action==="approve"){
  if(!/^[0-9a-f-]{36}$/i.test(id))return res.status(400).json({error:"Invalid article ID."});
  const found=await db.query("SELECT * FROM yatrio_knowledge_articles WHERE id=$1",[id]);
  if(!found.rows.length||!found.rows[0].pending_change)return res.status(404).json({error:"No pending change found."});
  const old=found.rows[0],p=old.pending_change;
  if(old.pending_by===actor)return res.status(409).json({error:"A different administrator must approve this change."});
  await db.query("INSERT INTO yatrio_knowledge_audit(article_id,action,version,actor,snapshot) VALUES($1,'approved',$2,$3,$4::jsonb)",[id,old.version,actor,JSON.stringify(snap(old))]);
  if(p.delete){await db.query("DELETE FROM yatrio_knowledge_articles WHERE id=$1",[id]);return res.json({deleted:true,id,message:"Deletion approved."});}
  const r=await db.query("UPDATE yatrio_knowledge_articles SET title=$2,audience=$3,keywords=$4,answer=$5,links=$6::jsonb,active=$7,updated_by=$8,updated_at=now(),version=version+1,pending_change=NULL,pending_by=NULL,pending_at=NULL WHERE id=$1 RETURNING id,title,version,active",[id,p.title,p.audience,p.keywords,p.answer,JSON.stringify(p.links||[]),p.active!==false,actor]);
  return res.json({article:r.rows[0],message:"Change approved and published."});
 }
 if(action==="rollback"){
  if(!/^[0-9a-f-]{36}$/i.test(id)||!Number.isInteger(Number(b.version)))return res.status(400).json({error:"Select an article and version."});
  const h=await db.query("SELECT snapshot FROM yatrio_knowledge_audit WHERE article_id=$1 AND version=$2 ORDER BY created_at DESC LIMIT 1",[id,Number(b.version)]);
  if(!h.rows.length)return res.status(404).json({error:"Version snapshot not found."});
  const p=h.rows[0].snapshot;
  await db.query("INSERT INTO yatrio_knowledge_audit(article_id,action,version,actor,snapshot) VALUES($1,'rollback-requested',$2,$3,$4::jsonb)",[id,Number(b.version),actor,JSON.stringify(p)]);
  const r=await db.query("UPDATE yatrio_knowledge_articles SET pending_change=$2::jsonb,pending_by=$3,pending_at=now() WHERE id=$1 RETURNING id,title,version",[id,JSON.stringify({...p,active:p.active!==false}),actor]);
  return res.json({article:r.rows[0],message:"Rollback prepared as a pending change; a different administrator must approve it."});
 }
 if(action==="delete"){
  if(!/^[0-9a-f-]{36}$/i.test(id))return res.status(400).json({error:"Invalid article ID."});
  const f=await db.query("SELECT * FROM yatrio_knowledge_articles WHERE id=$1",[id]);
  if(!f.rows.length)return res.status(404).json({error:"Article not found."});
  await db.query("INSERT INTO yatrio_knowledge_audit(article_id,action,version,actor,snapshot) VALUES($1,'delete-requested',$2,$3,$4::jsonb)",[id,f.rows[0].version,actor,JSON.stringify(snap(f.rows[0]))]);
  const r=await db.query("UPDATE yatrio_knowledge_articles SET pending_change=$2::jsonb,pending_by=$3,pending_at=now() WHERE id=$1 RETURNING id",[id,JSON.stringify({delete:true}),actor]);
  return res.json({deleted:false,pending:true,id:r.rows[0].id,message:"Deletion requested; it requires approval by a different administrator."});
 }
 const title=clean(b.title,160),audience=clean(b.audience,20),answer=clean(b.answer,5000);
 const keywords=[...new Set((Array.isArray(b.keywords)?b.keywords:String(b.keywords||"").split(",")).map(x=>clean(x,60).toLowerCase()).filter(Boolean))].slice(0,20),ln=links(b.links);
 if(id&&!/^[0-9a-f-]{36}$/i.test(id))return res.status(400).json({error:"Invalid article ID."});
 if(title.length<3||answer.length<10||!["passenger","operator","both"].includes(audience)||!keywords.length)return res.status(400).json({error:"Provide a title, audience, at least one keyword and an answer of at least 10 characters."});
 const pending={title,audience,keywords,answer,links:ln,active:b.active!==false};
 if(id){
  const f=await db.query("SELECT * FROM yatrio_knowledge_articles WHERE id=$1",[id]);
  if(!f.rows.length)return res.status(404).json({error:"Article not found."});
  const old=f.rows[0];
  if(old.pending_change)return res.status(409).json({error:"Resolve the existing pending change first."});
  await db.query("INSERT INTO yatrio_knowledge_audit(article_id,action,version,actor,snapshot) VALUES($1,'edit-submitted',$2,$3,$4::jsonb)",[id,old.version,actor,JSON.stringify(snap(old))]);
  await db.query("UPDATE yatrio_knowledge_articles SET pending_change=$2::jsonb,pending_by=$3,pending_at=now(),updated_by=$3,updated_at=now() WHERE id=$1",[id,JSON.stringify(pending),actor]);
  return res.json({pending:true,id,message:"Change saved for independent approval. The currently published answer remains unchanged."});
 }
 const r=await db.query("INSERT INTO yatrio_knowledge_articles(title,audience,keywords,answer,links,active,updated_by,pending_change,pending_by,pending_at) VALUES($1,$2,$3,$4,$5::jsonb,false,$6,$7::jsonb,$6,now()) RETURNING id,title,version",[title,audience,keywords,answer,JSON.stringify(ln),actor,JSON.stringify(pending)]);
 await db.query("INSERT INTO yatrio_knowledge_audit(article_id,action,version,actor,snapshot) VALUES($1,'create-submitted',1,$2,$3::jsonb)",[r.rows[0].id,actor,JSON.stringify(pending)]);
 return res.status(201).json({article:r.rows[0],pending:true,message:"New article submitted for independent approval; it is not public yet."});
}