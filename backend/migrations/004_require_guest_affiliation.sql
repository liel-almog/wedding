-- Assign any missing affiliations before applying this migration.
ALTER TABLE guests ALTER COLUMN affiliation SET NOT NULL;
