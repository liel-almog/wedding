BEGIN;
CREATE TABLE message_batches (
    id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    round text NOT NULL CHECK (round IN ('initial', 'reminder', 'final')),
    created_by text NOT NULL REFERENCES admins(clerk_user_id),
    state text NOT NULL DEFAULT 'draft' CHECK (state IN ('draft', 'confirmed')),
    confirmed_at timestamptz,
    CHECK ((state = 'confirmed') = (confirmed_at IS NOT NULL))
);
CREATE TABLE batch_recipients (
    batch_id bigint NOT NULL REFERENCES message_batches(id),
    invitation_id bigint NOT NULL REFERENCES invitations(id),
    destination text NOT NULL,
    language text NOT NULL CHECK (language IN ('he', 'en')),
    message_parameters jsonb NOT NULL,
    state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending', 'sending', 'accepted', 'delivered', 'read', 'failed', 'unknown', 'skipped', 'review')),
    attempt_at timestamptz,
    provider_message_id text UNIQUE,
    failure_reason text,
    PRIMARY KEY (batch_id, invitation_id)
);
CREATE INDEX batch_recipients_pending_idx ON batch_recipients (batch_id, invitation_id) WHERE state = 'pending';
COMMIT;
