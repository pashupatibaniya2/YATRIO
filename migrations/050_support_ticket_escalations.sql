CREATE TABLE IF NOT EXISTS support_ticket_escalations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ticket_id uuid NOT NULL REFERENCES support_tickets(id) ON DELETE CASCADE,
  escalation_level text NOT NULL CHECK (escalation_level IN ('critical','high','overdue')),
  reason text NOT NULL,
  triggered_at timestamptz NOT NULL DEFAULT now(),
  acknowledged_by text,
  acknowledged_at timestamptz,
  UNIQUE(ticket_id, escalation_level)
);
CREATE INDEX IF NOT EXISTS support_ticket_escalations_open_idx
  ON support_ticket_escalations(acknowledged_at, escalation_level, triggered_at DESC);