CREATE TABLE IF NOT EXISTS yatrio_payment_method_settings (
  method_code TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT FALSE,
  integration_status TEXT NOT NULL DEFAULT 'not_configured',
  settlement_country TEXT NOT NULL DEFAULT 'NP',
  settlement_currency TEXT NOT NULL DEFAULT 'NPR',
  account_holder TEXT NOT NULL DEFAULT '',
  bank_name TEXT NOT NULL DEFAULT '',
  account_number TEXT NOT NULL DEFAULT '',
  branch_name TEXT NOT NULL DEFAULT '',
  qr_image_url TEXT NOT NULL DEFAULT '',
  customer_instructions TEXT NOT NULL DEFAULT '',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (method_code IN ('bank_transfer','international_card','upi_cross_border'))
);
INSERT INTO yatrio_payment_method_settings(method_code,display_name,integration_status)
VALUES
 ('bank_transfer','Nepal bank transfer','manual_review'),
 ('international_card','International debit / credit card','provider_required'),
 ('upi_cross_border','Cross-border UPI QR','provider_required')
ON CONFLICT(method_code) DO NOTHING;
CREATE INDEX IF NOT EXISTS idx_payment_transactions_manual_review
ON payment_transactions(created_at DESC)
WHERE provider='bank_transfer' AND status='pending';
CREATE UNIQUE INDEX IF NOT EXISTS idx_payment_bank_transfer_reference
ON payment_transactions(provider_payment_id)
WHERE provider='bank_transfer' AND provider_payment_id IS NOT NULL AND status IN ('pending','succeeded');