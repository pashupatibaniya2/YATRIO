CREATE TABLE IF NOT EXISTS route_pilot_tasks (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 route_id uuid NOT NULL REFERENCES routes(id) ON DELETE CASCADE,
 task_key varchar(60) NOT NULL,
 task_label varchar(180) NOT NULL,
 is_complete boolean NOT NULL DEFAULT false,
 notes text NOT NULL DEFAULT '',
 updated_by text,
 updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(route_id,task_key)
);
INSERT INTO route_pilot_tasks (route_id,task_key,task_label)
SELECT r.id,v.task_key,v.task_label
FROM routes r CROSS JOIN (VALUES
 ('operator_agreement','Operator partnership terms agreed'),
 ('route_survey','Route and road-condition survey completed'),
 ('boarding_points','Pickup and drop-off points confirmed'),
 ('fare_approved','Fare and included services approved'),
 ('vehicle_inspection','Pilot bus and safety equipment inspected'),
 ('driver_documents','Driver and vehicle documents checked'),
 ('schedule_confirmed','Departure timetable confirmed with operator'),
 ('seat_inventory_test','Seat map and inventory test passed'),
 ('support_contacts','Operator and YATRIO escalation contacts confirmed'),
 ('cancellation_terms','Cancellation and disruption terms agreed'),
 ('payment_reconciliation','Payment and settlement process verified'),
 ('pilot_rehearsal','End-to-end pilot rehearsal completed')
) AS v(task_key,task_label)
ON CONFLICT(route_id,task_key) DO NOTHING;
CREATE INDEX IF NOT EXISTS route_pilot_tasks_route_idx ON route_pilot_tasks(route_id,task_key);