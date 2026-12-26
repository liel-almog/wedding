-- Edits must name the revision they were based on, so stale ones are rejected.
ALTER TABLE guests ADD COLUMN revision bigint NOT NULL DEFAULT 1 CHECK (revision > 0);
