import { db } from "hatchable";
export const access = "scheduler";
export const methods = ["POST"];
export default async function(req,res){
  if(req.headers["x-hatchable-trigger"]!=="cron") return res.status(403).json({error:"Scheduled execution only."});
  const critical=await db.query(
    "INSERT INTO support_ticket_escalations(ticket_id,escalation_level,reason) SELECT t.id,'critical',CASE WHEN t.category='safety' OR lower(t.subject||' '||coalesce(m.body,'')) ~ '(accident|injur|emergency|unsafe|assault|harass|stranded|missing person|threat)' THEN 'Potential passenger safety concern — immediate human review required.' ELSE 'Urgent-priority ticket — immediate human review required.' END FROM support_tickets t LEFT JOIN LATERAL(SELECT body FROM support_ticket_messages WHERE ticket_id=t.id ORDER BY created_at DESC LIMIT 1)m ON true WHERE t.status<>'resolved' AND (t.priority='urgent' OR t.category='safety' OR lower(t.subject||' '||coalesce(m.body,'')) ~ '(accident|injur|emergency|unsafe|assault|harass|stranded|missing person|threat)') ON CONFLICT(ticket_id,escalation_level) DO NOTHING RETURNING id"
  );
  const high=await db.query(
    "INSERT INTO support_ticket_escalations(ticket_id,escalation_level,reason) SELECT t.id,'high',CASE WHEN t.category='payment' AND t.created_at<now()-interval '4 hours' THEN 'Payment-related ticket has remained unresolved for over 4 hours.' ELSE 'High-priority ticket requires administrator attention.' END FROM support_tickets t WHERE t.status<>'resolved' AND ((t.priority='high') OR (t.category='payment' AND t.created_at<now()-interval '4 hours')) AND NOT (t.priority='urgent' OR t.category='safety') ON CONFLICT(ticket_id,escalation_level) DO NOTHING RETURNING id"
  );
  const overdue=await db.query(
    "INSERT INTO support_ticket_escalations(ticket_id,escalation_level,reason) SELECT t.id,'overdue','Ticket has remained unresolved for more than 24 hours.' FROM support_tickets t WHERE t.status<>'resolved' AND t.created_at<now()-interval '24 hours' ON CONFLICT(ticket_id,escalation_level) DO NOTHING RETURNING id"
  );
  return res.json({created:{critical:critical.rowCount||critical.rows.length,high:high.rowCount||high.rows.length,overdue:overdue.rowCount||overdue.rows.length},checked_at:new Date().toISOString()});
}