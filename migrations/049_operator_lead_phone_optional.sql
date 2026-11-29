-- Some legitimate regional operators publish a web contact form but no direct phone.
ALTER TABLE operator_acquisition_leads ALTER COLUMN phone DROP NOT NULL;