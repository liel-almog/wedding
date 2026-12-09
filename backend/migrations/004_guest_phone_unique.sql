BEGIN;

CREATE UNIQUE INDEX guest_phone_number_uidx ON guest (phone_number);

COMMIT;
