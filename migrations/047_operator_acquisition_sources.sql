-- Preserve provenance and distinguish directory-listed contacts from verified contacts.
ALTER TABLE operator_acquisition_leads
  ADD COLUMN IF NOT EXISTS source_url text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS source_checked_at date,
  ADD COLUMN IF NOT EXISTS contact_verified boolean NOT NULL DEFAULT false;