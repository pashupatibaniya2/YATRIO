import { db } from "hatchable";
export const access="public";
export const methods=["GET"];
export default async function(req,res){
 const audience=String(req.query.audience||"passenger");
 if(!["passenger","operator"].includes(audience))return res.status(400).json({error:"Choose passenger or operator audience."});
 const r=await db.query("SELECT title,keywords,answer,links FROM yatrio_knowledge_articles WHERE active=true AND audience IN ($1,'both') ORDER BY updated_at DESC LIMIT 200",[audience]);
 return res.json({articles:r.rows,updated_at:new Date().toISOString()});
}