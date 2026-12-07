CREATE UNIQUE INDEX IF NOT EXISTS idx_booking_timeline_bus_boarded_once
ON booking_timeline(booking_type,booking_id,event_type)
WHERE event_type='bus_boarded';