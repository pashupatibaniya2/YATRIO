import { db } from "hatchable";
export const access="user";
export const methods=["GET"];
export default async function(req,res){
 const uid=String(req.user?.id||"");
 if(!uid)return res.status(401).json({error:"Sign in to the operator account."});
 const member=await db.query("SELECT 1 FROM operator_users WHERE user_id=$1 LIMIT 1",[uid]);
 if(!member.rows.length)return res.status(403).json({error:"Operator membership required."});
 const r=await db.query("SELECT title,keywords,answer,links FROM yatrio_knowledge_articles WHERE active=true AND (pending_change IS NULL OR COALESCE(pending_change->>'delete','false') <> 'true') AND audience IN ('operator','both') ORDER BY updated_at DESC LIMIT 200");
 return res.json({articles:r.rows,updated_at:new Date().toISOString()});
}