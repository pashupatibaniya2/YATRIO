import { db } from "hatchable";

// Namespaced keys share the existing short-window counter table; no customer data or raw IP is stored.
async function digest(value) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes)).map(x => x.toString(16).padStart(2, "0")).join("");
}
export async function enforceUserRateLimit(userId, scope, limit, windowMinutes = 10) {
  const key = "yatrio:" + scope + ":" + await digest(String(userId));
  const result = await db.query(
    "INSERT INTO referral_click_rate_limits(rate_key,window_started_at,request_count,updated_at) VALUES($1,now(),1,now()) " +
    "ON CONFLICT(rate_key) DO UPDATE SET " +
    "window_started_at=CASE WHEN referral_click_rate_limits.window_started_at < now()-($2::int * interval '1 minute') THEN now() ELSE referral_click_rate_limits.window_started_at END, " +
    "request_count=CASE WHEN referral_click_rate_limits.window_started_at < now()-($2::int * interval '1 minute') THEN 1 ELSE referral_click_rate_limits.request_count+1 END, " +
    "updated_at=now() RETURNING request_count,GREATEST(0,CEIL(EXTRACT(EPOCH FROM (window_started_at+($2::int * interval '1 minute')-now())))::int) AS retry_after",
    [key, windowMinutes]
  );
  const count = Number(result.rows[0]?.request_count || 0);
  const retryAfter = Math.max(1, Number(result.rows[0]?.retry_after || 1));
  if (count === 1) await db.query("DELETE FROM referral_click_rate_limits WHERE updated_at < now()-interval '48 hours'");
  return { allowed: count <= limit, retryAfter, remaining: Math.max(0, limit - count) };
}