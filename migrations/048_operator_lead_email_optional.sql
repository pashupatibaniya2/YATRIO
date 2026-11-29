-- Email is optional in the acquisition form; preserve missing contact emails as NULL.
ALTER TABLE operator_acquisition_leads ALTER COLUMN email DROP NOT NULL;