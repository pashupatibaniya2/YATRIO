import { db, config } from "hatchable";
export const access="admin";
export const methods=["GET"];
export default async function(req,res){
 const [summary,operators,khaltiKey,esewaCode,esewaKey,foneMerchant,foneSecret,foneUser,fonePass]=await Promise.all([
  db.query(`SELECT
   (SELECT count(*)::int FROM operators) AS operators_total,
   (SELECT count(*)::int FROM operators o WHERE o.status='approved' AND (SELECT count(*) FROM operator_documents d WHERE d.operator_id=o.id)=4 AND (SELECT count(*) FROM operator_documents d WHERE d.operator_id=o.id AND d.review_status='approved')=4) AS operators_approved,
   (SELECT count(*)::int FROM operator_documents WHERE review_status='pending') AS pending_documents,
   (SELECT count(*)::int FROM buses) AS buses_total,
   (SELECT count(*)::int FROM buses WHERE status='active') AS active_buses,
   (SELECT count(*)::int FROM bus_fleet_images WHERE review_status='pending') AS pending_photos,
   (SELECT count(*)::int FROM bus_fleet_images WHERE review_status='approved') AS approved_photos,
   (SELECT count(*)::int FROM schedules WHERE status='scheduled' AND departure_at>now()) AS future_departures,
   (SELECT count(*)::int FROM bookings) AS bookings_total,
   (SELECT count(*)::int FROM payment_transactions WHERE status='succeeded') AS successful_payments,
   (SELECT count(*)::int FROM operators o WHERE o.description NOT ILIKE '%sample operator for product demonstration%' OR o.description IS NULL) AS real_operators_total,
   (SELECT count(*)::int FROM operators o WHERE o.description ILIKE '%sample operator for product demonstration%') AS demo_operators_total,
   (SELECT count(*)::int FROM operators o WHERE (o.description NOT ILIKE '%sample operator for product demonstration%' OR o.description IS NULL) AND o.status='approved' AND (SELECT count(*) FROM operator_documents d WHERE d.operator_id=o.id)=4 AND (SELECT count(*) FROM operator_documents d WHERE d.operator_id=o.id AND d.review_status='approved')=4) AS real_operators_approved,
   (SELECT count(*)::int FROM buses b JOIN operators o ON o.id=b.operator_id WHERE o.description NOT ILIKE '%sample operator for product demonstration%' OR o.description IS NULL) AS real_buses_total,
   (SELECT count(*)::int FROM buses b JOIN operators o ON o.id=b.operator_id WHERE b.status='active' AND (o.description NOT ILIKE '%sample operator for product demonstration%' OR o.description IS NULL)) AS real_active_buses,
   (SELECT count(*)::int FROM schedules s JOIN buses b ON b.id=s.bus_id JOIN operators o ON o.id=b.operator_id WHERE s.status='scheduled' AND s.departure_at>now() AND (o.description NOT ILIKE '%sample operator for product demonstration%' OR o.description IS NULL)) AS real_future_departures,
   (SELECT count(*)::int FROM bookings bk JOIN schedules s ON s.id=bk.schedule_id JOIN buses b ON b.id=s.bus_id JOIN operators o ON o.id=b.operator_id WHERE o.description NOT ILIKE '%sample operator for product demonstration%' OR o.description IS NULL) AS real_bookings_total,
   (SELECT count(*)::int FROM bookings bk JOIN schedules s ON s.id=bk.schedule_id JOIN buses b ON b.id=s.bus_id JOIN operators o ON o.id=b.operator_id WHERE o.description ILIKE '%sample operator for product demonstration%') AS demo_bookings_total,
   (SELECT count(*)::int FROM payment_transactions pt JOIN bookings bk ON bk.id=pt.booking_id JOIN schedules s ON s.id=bk.schedule_id JOIN buses b ON b.id=s.bus_id JOIN operators o ON o.id=b.operator_id WHERE pt.booking_type='bus' AND pt.status='succeeded' AND (o.description NOT ILIKE '%sample operator for product demonstration%' OR o.description IS NULL)) AS real_successful_payments,
   (SELECT count(*)::int FROM payment_transactions pt JOIN bookings bk ON bk.id=pt.booking_id JOIN schedules s ON s.id=bk.schedule_id JOIN buses b ON b.id=s.bus_id JOIN operators o ON o.id=b.operator_id WHERE pt.booking_type='bus' AND pt.status='succeeded' AND o.description ILIKE '%sample operator for product demonstration%') AS demo_successful_payments`),
  db.query(`SELECT o.id,o.name,o.phone,o.status,o.created_at,(o.description ILIKE '%sample operator for product demonstration%') AS is_demo,(o.status='approved' AND (SELECT count(*) FROM operator_documents d WHERE d.operator_id=o.id)=4 AND (SELECT count(*) FROM operator_documents d WHERE d.operator_id=o.id AND d.review_status='approved')=4) AS verification_complete,
   (SELECT count(*)::int FROM operator_documents d WHERE d.operator_id=o.id) AS documents_total,
   (SELECT count(*)::int FROM operator_documents d WHERE d.operator_id=o.id AND d.review_status='approved') AS documents_approved,
   (SELECT count(*)::int FROM operator_documents d WHERE d.operator_id=o.id AND d.review_status='pending') AS documents_pending,
   (SELECT count(*)::int FROM operator_documents d WHERE d.operator_id=o.id AND d.review_status='rejected') AS documents_rejected,
   (SELECT count(*)::int FROM buses b WHERE b.operator_id=o.id) AS buses_total,
   (SELECT count(*)::int FROM buses b WHERE b.operator_id=o.id AND b.status='active') AS buses_active,
   (SELECT count(*)::int FROM bus_fleet_images i WHERE i.operator_id=o.id) AS photos_total,
   (SELECT count(*)::int FROM bus_fleet_images i WHERE i.operator_id=o.id AND i.review_status='approved') AS photos_approved,
   (SELECT count(*)::int FROM bus_fleet_images i WHERE i.operator_id=o.id AND i.review_status='pending') AS photos_pending,
   (SELECT count(*)::int FROM schedules s JOIN buses b ON b.id=s.bus_id WHERE b.operator_id=o.id AND s.status='scheduled' AND s.departure_at>now()) AS future_departures,
   (SELECT count(*)::int FROM schedules s JOIN buses b ON b.id=s.bus_id WHERE b.operator_id=o.id AND s.status='scheduled' AND s.departure_at>now() AND EXISTS(SELECT 1 FROM schedule_driver_assignments a WHERE a.schedule_id=s.id)) AS departures_with_driver,
   (SELECT count(*)::int FROM bookings bk JOIN schedules s ON s.id=bk.schedule_id JOIN buses b ON b.id=s.bus_id WHERE b.operator_id=o.id) AS bookings_total,
   (SELECT count(*)::int FROM payment_transactions pt JOIN bookings bk ON pt.booking_id=bk.id WHERE pt.booking_type='bus' AND pt.status='succeeded' AND bk.operator_id=o.id) AS successful_payments
   FROM operators o ORDER BY o.created_at DESC`),
  config.get("KHALTI_LIVE_SECRET_KEY"),config.get("ESEWA_PRODUCT_CODE"),config.get("ESEWA_SECRET_KEY"),config.get("FONEPAY_MERCHANT_CODE"),config.get("FONEPAY_SECRET_KEY"),config.get("FONEPAY_USERNAME"),config.get("FONEPAY_PASSWORD")
 ]);
 const payment_config={khalti:{configured:!!khaltiKey},esewa:{configured:!!esewaCode&&!!esewaKey,product_code_configured:!!esewaCode,secret_configured:!!esewaKey},fonepay:{configured:!!foneMerchant&&!!foneSecret&&!!foneUser&&!!fonePass,merchant_configured:!!foneMerchant,secret_configured:!!foneSecret,username_configured:!!foneUser,password_configured:!!fonePass}};
 return res.json({generated_at:new Date().toISOString(),summary:summary.rows[0],operators:operators.rows,payment_config,notes:{approval:"Operators require all four approved documents.",photos:"Fleet photos are hidden from travellers until approved.",publishing:"Only active buses and future scheduled departures can be discoverable.",payments:"Payment readiness is not established by bookings alone; provider credentials and successful live callbacks must be verified."}});
}