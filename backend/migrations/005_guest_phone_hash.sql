BEGIN;

-- SHA-256 of phone_number, computed by the API on insert and never exposed to
-- clients. Requires an empty guest table: existing rows have no hash to fill in.
ALTER TABLE guest ADD COLUMN phone_hash bytea NOT NULL CHECK (octet_length(phone_hash) = 32);

CREATE UNIQUE INDEX guest_phone_hash_uidx ON guest (phone_hash);

COMMIT;
