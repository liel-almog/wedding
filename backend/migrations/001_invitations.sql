BEGIN;

CREATE TABLE admins (
    clerk_user_id text PRIMARY KEY CHECK (clerk_user_id ~ '^user_.+$')
);

CREATE TABLE invitations (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    recipient_name text NOT NULL CHECK (btrim(recipient_name) <> ''),
    phone_number text NOT NULL CHECK (phone_number ~ '^[+][1-9][0-9]{1,14}$'),
    language text NOT NULL CHECK (language IN ('he', 'en')),
    plus_one_allowed boolean NOT NULL DEFAULT false,
    automation_included boolean NOT NULL DEFAULT true,
    custom_message text,
    token_hash bytea NOT NULL UNIQUE CHECK (octet_length(token_hash) = 32),
    revision bigint NOT NULL DEFAULT 1 CHECK (revision > 0)
);

CREATE TABLE rsvps (
    invitation_id bigint PRIMARY KEY REFERENCES invitations(id) ON DELETE CASCADE,
    status text NOT NULL CHECK (status IN ('attending', 'declined', 'cancelled')),
    dietary_needs text,
    companion_name text CHECK (btrim(companion_name) <> ''),
    companion_dietary_needs text,
    note text,
    updated_at timestamptz NOT NULL DEFAULT now(),
    last_editor text NOT NULL CHECK (last_editor = 'guest' OR last_editor ~ '^user_.+$'),
    CHECK (companion_name IS NOT NULL OR companion_dietary_needs IS NULL),
    CHECK (status = 'attending' OR (companion_name IS NULL AND dietary_needs IS NULL))
);

COMMIT;
