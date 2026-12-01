import { db, storage } from "hatchable";

export const access = "scheduler";
export const methods = ["POST"];

// Platform-only end-user deletion ceremony. Never expose this as a user/admin route.
export default async function(req,res) {
  if (req.headers?.["x-hatchable-trigger"] !== "user-deleting") {
    return res.status(403).json({ error: "Platform-invoked only." });
  }
  const user = req.body?.user || {};
  const userId = String(user.id || "");
  const mode = String(req.body?.mode || "");
  if (!userId || userId.length > 200 || !["delete","anonymize"].includes(mode)) {
    return res.status(400).json({ error: "A valid platform deletion subject and mode are required." });
  }
  const tombstone = "deleted:" + userId;

  // Collect every user-owned object key before removing the database index rows.
  // Keep the queries narrowly scoped to the account being deleted.
  const keyRows = await db.query(
    "SELECT storage_key AS key FROM bus_fleet_images WHERE user_id=$1 OR operator_id IN (SELECT operator_id FROM operator_users WHERE user_id=$1 UNION SELECT id FROM operators WHERE owner_user_id=$1) " +
    "UNION SELECT storage_key AS key FROM operator_documents WHERE user_id=$1 OR operator_id IN (SELECT operator_id FROM operator_users WHERE user_id=$1 UNION SELECT id FROM operators WHERE owner_user_id=$1) " +
    "UNION SELECT seat_layout_config #>> '{vehicle,exterior,logo_storage_key}' AS key FROM buses WHERE operator_id IN (SELECT operator_id FROM operator_users WHERE user_id=$1 UNION SELECT id FROM operators WHERE owner_user_id=$1) AND COALESCE(seat_layout_config #>> '{vehicle,exterior,logo_storage_key}','')<>'' " +
    "UNION SELECT storage_key AS key FROM marketplace_listing_images WHERE user_id=$1 OR listing_id IN (SELECT id FROM marketplace_listings WHERE user_id=$1) " +
    "UNION SELECT storage_key AS key FROM community_journeys WHERE user_id=$1 " +
    "UNION SELECT avatar_storage_key AS key FROM traveller_profiles WHERE user_id=$1 AND avatar_storage_key IS NOT NULL AND avatar_storage_key<>''",
    [userId]
  );
  const storageKeys = [...new Set(keyRows.rows.map(r => String(r.key || "")).filter(Boolean))];

  // Delete objects first. If storage deletion fails, throw before changing DB rows:
  // the platform aborts the identity-deletion ceremony and the owner can retry.
  // Batches bound concurrency for accounts with many community uploads.
  for (let i=0; i<storageKeys.length; i+=20) {
    await Promise.all(storageKeys.slice(i,i+20).map(key => storage.del(key)));
  }

  // Financial/booking records are retained in anonymised form; operational
  // account data, private messages, profile data and active sharing are removed.
  await db.transaction([
    { sql: "DELETE FROM support_ticket_messages WHERE user_id=$1 OR sender_user_id=$1", params: [userId] },
    { sql: "DELETE FROM support_tickets WHERE user_id=$1", params: [userId] },
    { sql: "DELETE FROM communication_messages WHERE user_id=$1 OR sender_user_id=$1", params: [userId] },
    { sql: "DELETE FROM communication_thread_members WHERE user_id=$1", params: [userId] },
    { sql: "UPDATE communication_threads SET created_by=CASE WHEN created_by=$1 THEN $2 ELSE created_by END,user_id=CASE WHEN user_id=$1 THEN $2 ELSE user_id END,participant_user_ids=array_remove(participant_user_ids,$1) WHERE created_by=$1 OR user_id=$1 OR $1=ANY(participant_user_ids)", params: [userId,tombstone] },
    { sql: "DELETE FROM booking_notifications WHERE user_id=$1", params: [userId] },
    { sql: "DELETE FROM booking_timeline WHERE user_id=$1", params: [userId] },
    { sql: "DELETE FROM saved_trips WHERE user_id=$1", params: [userId] },
    { sql: "DELETE FROM shared_trip_views WHERE user_id=$1", params: [userId] },
    { sql: "DELETE FROM passenger_trip_locations WHERE user_id=$1", params: [userId] },
    { sql: "DELETE FROM bus_trip_share_links WHERE user_id=$1", params: [userId] },
    { sql: "DELETE FROM community_journey_reports WHERE user_id=$1 OR journey_id IN (SELECT id FROM community_journeys WHERE user_id=$1)", params: [userId] },
    { sql: "DELETE FROM community_journeys WHERE user_id=$1", params: [userId] },
    { sql: "DELETE FROM operator_reviews WHERE user_id=$1", params: [userId] },
    { sql: "DELETE FROM schedule_driver_assignments WHERE user_id=$1 OR driver_id IN (SELECT id FROM operator_drivers WHERE user_id=$1)", params: [userId] },
    { sql: "DELETE FROM operator_drivers WHERE user_id=$1", params: [userId] },
    { sql: "DELETE FROM bus_live_locations WHERE user_id=$1 OR recorded_by=$1", params: [userId] },
    { sql: "DELETE FROM bus_fleet_images WHERE user_id=$1 OR operator_id IN (SELECT operator_id FROM operator_users WHERE user_id=$1 UNION SELECT id FROM operators WHERE owner_user_id=$1)", params: [userId] },
    { sql: "DELETE FROM operator_documents WHERE user_id=$1 OR operator_id IN (SELECT operator_id FROM operator_users WHERE user_id=$1 UNION SELECT id FROM operators WHERE owner_user_id=$1)", params: [userId] },
    { sql: "UPDATE buses SET seat_layout_config=jsonb_set(COALESCE(seat_layout_config,'{}'::jsonb),'{vehicle,exterior,logo_storage_key}','null'::jsonb,true) WHERE operator_id IN (SELECT operator_id FROM operator_users WHERE user_id=$1 UNION SELECT id FROM operators WHERE owner_user_id=$1) AND COALESCE(seat_layout_config #>> '{vehicle,exterior,logo_storage_key}','')<>''", params: [userId] },
    { sql: "DELETE FROM operator_users WHERE user_id=$1", params: [userId] },
    { sql: "UPDATE operators SET status='suspended',owner_user_id=NULL,phone=NULL,contact_name='Former account holder' WHERE owner_user_id=$1", params: [userId] },
    { sql: "UPDATE marketplace_availability SET status='inactive' WHERE user_id=$1", params: [userId] },
    { sql: "DELETE FROM marketplace_listing_images WHERE user_id=$1 OR listing_id IN (SELECT id FROM marketplace_listings WHERE user_id=$1)", params: [userId] },
    { sql: "UPDATE marketplace_listings SET status='paused',user_id=$2,updated_at=now() WHERE user_id=$1", params: [userId,tombstone] },
    { sql: "UPDATE marketplace_providers SET status='suspended',user_id=$2,contact_name='Former account holder',phone='Removed',admin_note='',updated_at=now() WHERE user_id=$1", params: [userId,tombstone] },
    { sql: "DELETE FROM marketplace_provider_booking_actions WHERE user_id=$1", params: [userId] },
    { sql: "UPDATE marketplace_bookings SET traveler_name='Deleted account',traveler_email='',traveler_phone='Removed',customer_note='',booking_details='{}'::jsonb,user_id=$2,updated_at=now() WHERE user_id=$1", params: [userId,tombstone] },
    { sql: "UPDATE marketplace_bookings SET provider_user_id=$2,updated_at=now() WHERE provider_user_id=$1", params: [userId,tombstone] },
    { sql: "UPDATE marketplace_provider_bookings SET user_id=$2 WHERE user_id=$1", params: [userId,tombstone] },
    { sql: "UPDATE bookings SET passenger_name='Deleted account',passenger_email=NULL,passenger_phone='Removed',customer_user_id=NULL WHERE customer_user_id=$1", params: [userId] },
    { sql: "UPDATE payment_transactions SET user_id=$2,provider_payload='{}'::jsonb,checkout_url=NULL,failure_reason=NULL,updated_at=now() WHERE user_id=$1", params: [userId,tombstone] },
    { sql: "UPDATE bus_cancellation_requests SET user_id=$2,reason='Account removed',admin_note='',updated_at=now() WHERE user_id=$1", params: [userId,tombstone] },
    { sql: "UPDATE account_deletion_requests SET user_id=$2,email='deleted+'||md5($1)||'@invalid',reason='',admin_note='',status='completed',reviewed_at=now(),updated_at=now() WHERE user_id=$1", params: [userId,tombstone] },
    { sql: "DELETE FROM traveller_profiles WHERE user_id=$1", params: [userId] }
  ]);

  return res.json({
    ok: true,
    mode,
    deleted_storage_objects: storageKeys.length,
    retained: ["anonymised bus booking and payment records","anonymised marketplace booking records","financial and cancellation audit records"],
    removed: ["traveller profile and saved trips","notifications and private activity timeline","support and private message content","live location and trip-sharing tokens","community posts and reviews","operator/provider account access and active listings","user-owned uploaded documents, fleet photos, vehicle logos, listing photos, community photos and avatar objects"]
  });
}