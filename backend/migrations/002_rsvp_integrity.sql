BEGIN;

ALTER TABLE invitations
    ADD CONSTRAINT invitations_id_plus_one_key UNIQUE (id, plus_one_allowed);

-- With a companion the key must match (invitation_id, true). Without one,
-- the original invitation_id foreign key still enforces parent membership.
ALTER TABLE rsvps
    ADD COLUMN requires_plus_one boolean GENERATED ALWAYS AS
        (CASE WHEN companion_name IS NOT NULL THEN true END) STORED,
    ADD CONSTRAINT rsvps_companion_eligible
        FOREIGN KEY (invitation_id, requires_plus_one)
        REFERENCES invitations (id, plus_one_allowed) ON DELETE CASCADE,
    ADD CONSTRAINT rsvps_companion_named
        CHECK (companion_name IS NULL OR companion_name ~ '[^[:space:]]');

-- Any edit to the invitation invalidates previously read guest views.
CREATE FUNCTION advance_invitation_revision() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    NEW.revision := OLD.revision + 1;
    RETURN NEW;
END;
$$;

CREATE TRIGGER advance_invitation_revision
    BEFORE UPDATE ON invitations
    FOR EACH ROW EXECUTE FUNCTION advance_invitation_revision();

CREATE FUNCTION invalidate_rsvp_revision() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE
    old_id bigint;
    new_id bigint;
BEGIN
    IF TG_OP <> 'INSERT' THEN
        old_id := OLD.invitation_id;
    END IF;
    IF TG_OP <> 'DELETE' THEN
        new_id := NEW.invitation_id;
    END IF;

    -- Bind the parent to the RSVP table's schema regardless of the writer's search_path.
    -- An UPDATE of either parent runs advance_invitation_revision exactly once.
    EXECUTE format('UPDATE %I.invitations SET revision = revision + 1 WHERE id IN ($1, $2)', TG_TABLE_SCHEMA)
        USING old_id, new_id;
    RETURN NULL;
END;
$$;

CREATE TRIGGER invalidate_rsvp_revision
    AFTER INSERT OR UPDATE OR DELETE ON rsvps
    FOR EACH ROW EXECUTE FUNCTION invalidate_rsvp_revision();

COMMIT;
