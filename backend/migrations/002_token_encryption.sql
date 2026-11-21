BEGIN;
ALTER TABLE invitations ADD COLUMN token_encrypted bytea;
COMMIT;
