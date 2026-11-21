BEGIN;
CREATE TABLE admins (
    clerk_user_id text PRIMARY KEY
);

CREATE TABLE invitations (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    recipient_name text NOT NULL CHECK (btrim(recipient_name) <> ''),
    phone text NOT NULL CHECK (phone ~ '^[+][1-9][0-9]{1,14}$'),
    language text NOT NULL CHECK (language IN ('he', 'en')),
    allows_companion boolean NOT NULL DEFAULT false,
    automatic_sending boolean NOT NULL DEFAULT false,
    custom_message text NOT NULL DEFAULT '',
    token_hash bytea NOT NULL UNIQUE CHECK (octet_length(token_hash) = 32),
    revision bigint NOT NULL DEFAULT 1 CHECK (revision > 0)
);

CREATE TABLE rsvps (
    invitation_id bigint PRIMARY KEY REFERENCES invitations(id),
    status text NOT NULL CHECK (status IN ('attending', 'declined', 'cancelled')),
    dietary text NOT NULL DEFAULT '',
    companion_name text NOT NULL DEFAULT '',
    companion_dietary text NOT NULL DEFAULT '',
    note text NOT NULL DEFAULT '',
    updated_at timestamptz NOT NULL DEFAULT now(),
    editor_admin_id text REFERENCES admins(clerk_user_id),
    CHECK (companion_name <> '' OR companion_dietary = ''),
    CHECK (status = 'attending' OR (dietary = '' AND companion_name = '' AND companion_dietary = ''))
);
COMMIT;
