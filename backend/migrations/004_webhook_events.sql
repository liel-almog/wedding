BEGIN;
CREATE TABLE whatsapp_status_events (
 provider_message_id text NOT NULL,
 status text NOT NULL CHECK (status IN ('delivered','read','failed')),
 received_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (provider_message_id,status)
);
COMMIT;
