CREATE TABLE IF NOT EXISTS account_deletion_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id text NOT NULL,
  email text NOT NULL DEFAULT '',
  reason text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'requested'
    CHECK (status IN ('requested','under_review','identity_verification_required','retention_review_required','awaiting_platform_action','withdrawn')),
  requested_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by text NOT NULL DEFAULT '',
  admin_note text NOT NULL DEFAULT ''
);
CREATE UNIQUE INDEX IF NOT EXISTS account_deletion_one_open_per_user
  ON account_deletion_requests(user_id)
  WHERE status IN ('requested','under_review','identity_verification_required','retention_review_required','awaiting_platform_action');
CREATE INDEX IF NOT EXISTS account_deletion_status_requested
  ON account_deletion_requests(status, requested_at DESC);
CREATE TABLE IF NOT EXISTS referral_click_rate_limits (
  rate_key text PRIMARY KEY,
  window_started_at timestamptz NOT NULL DEFAULT now(),
  request_count integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS referral_click_rate_limits_updated
  ON referral_click_rate_limits(updated_at);