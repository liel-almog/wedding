-- Existing guests have no recorded affiliation.
ALTER TABLE guests ADD COLUMN affiliation text
    CHECK (affiliation IN ('bride', 'groom', 'both'));
