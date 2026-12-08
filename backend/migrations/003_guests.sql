BEGIN;

CREATE TABLE guests (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    first_name varchar(100) NOT NULL CHECK (first_name ~ '[^[:space:]]'),
    last_name varchar(100) NOT NULL CHECK (last_name ~ '[^[:space:]]'),
    phone_number text NOT NULL CHECK (phone_number ~ '^[+][1-9][0-9]{1,14}$'),
    rsvp text NOT NULL CHECK (rsvp IN ('attending', 'maybe', 'declined')),
    notes varchar(1000) NOT NULL DEFAULT '',
    allergies varchar(1000) NOT NULL DEFAULT ''
);

COMMIT;
