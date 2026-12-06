import { db } from "hatchable";
export const access="public";
export const methods=["POST"];
function normalize(v){
 let s=String(v??"").toLowerCase().replace(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi,"[email]").replace(/\+?\d[\d\s().-]{7,}\d/g,"[number]").replace(/https?:\/\/\S+/g,"[link]").replace(/\s+/g," ").replace(/[^a-z0-9 ?'-]/g,"").trim();
 return s.slice(0,240);
}
export default async function(req,res){
 const q=normalize(req.body?.question);
 if(q.length<8)return res.status(400).json({error:"Question is too short."});
 if(/password|otp|wallet pin|secret|api key|account number/.test(q))return res.status(400).json({error:"Sensitive information must not be submitted."});
 const r=await db.query("INSERT INTO yatrio_unanswered_questions(normalized_question) VALUES($1) ON CONFLICT(normalized_question) DO UPDATE SET occurrences=yatrio_unanswered_questions.occurrences+1,last_seen=now() RETURNING id,occurrences",[q]);
 return res.json({received:true,occurrences:r.rows[0].occurrences});
}