import { db } from "hatchable";
export const access="public";
export const methods=["GET"];
export default async function(req,res){
 const r=await db.query("SELECT title,keywords,answer,links FROM yatrio_knowledge_articles WHERE active=true AND (pending_change IS NULL OR COALESCE(pending_change->>'delete','false') <> 'true') AND audience IN ('passenger','both') ORDER BY updated_at DESC LIMIT 200");
 return res.json({articles:r.rows,updated_at:new Date().toISOString()});
}