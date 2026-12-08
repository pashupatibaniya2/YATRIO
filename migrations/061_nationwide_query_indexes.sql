-- Nationwide search and seat-map query indexes.
-- These are additive and safe to apply to an existing deployment.
CREATE INDEX IF NOT EXISTS idx_schedules_status_departure_route
  ON schedules(status, departure_at, route_id);

CREATE INDEX IF NOT EXISTS idx_cities_lower_name
  ON cities (lower(name));

CREATE INDEX IF NOT EXISTS idx_terminals_city_id
  ON terminals(city_id);

CREATE INDEX IF NOT EXISTS idx_buses_operator_status
  ON buses(operator_id, status);

CREATE INDEX IF NOT EXISTS idx_operator_documents_operator_review
  ON operator_documents(operator_id, review_status);

CREATE INDEX IF NOT EXISTS idx_seat_inventory_schedule_status_expiry
  ON seat_inventory(schedule_id, status, hold_expires_at);
