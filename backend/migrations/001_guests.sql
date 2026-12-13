BEGIN;

-- One row per invited guest: their details, their private invitation and their
-- current RSVP.
CREATE TABLE guests (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    -- Guest details
    first_name varchar(100) NOT NULL CHECK (first_name ~ '[^[:space:]]'),
    last_name varchar(100) NOT NULL CHECK (last_name ~ '[^[:space:]]'),
    phone_number text NOT NULL CHECK (phone_number ~ '^[+][1-9][0-9]{1,14}$'),
    language text NOT NULL DEFAULT 'hebrew' CHECK (language IN ('hebrew', 'english')),

    -- Invitation. The API generates the UUIDv7 and rotates it to revoke a link.
    invitation_uuid uuid NOT NULL,
    custom_message varchar(1000) NOT NULL DEFAULT '',
    plus_one_allowed boolean NOT NULL DEFAULT false,

    -- Current RSVP
    rsvp text NOT NULL DEFAULT 'awaiting_reply' CHECK (
        rsvp IN ('awaiting_reply', 'attending', 'maybe', 'declined', 'cancelled')
    ),
    notes varchar(1000) NOT NULL DEFAULT '',
    allergies varchar(1000) NOT NULL DEFAULT '',
    response_changed_at timestamptz,
    -- 'guest', or the Clerk user ID of the admin who recorded the answer.
    response_edited_by text CHECK (response_edited_by = 'guest' OR response_edited_by ~ '^user_.+$'),

    -- An editor is only recorded together with the time of the change.
    CONSTRAINT guests_response_edit_check CHECK (
        response_edited_by IS NULL OR response_changed_at IS NOT NULL
    )
);

-- Guests open their invitation by its UUID.
CREATE UNIQUE INDEX guests_invitation_uuid_uidx ON guests (invitation_uuid);

-- Each guest has their own phone number. The API maps a violation of this
-- index to a conflict response.
CREATE UNIQUE INDEX guests_phone_number_uidx ON guests (phone_number);

COMMIT;
