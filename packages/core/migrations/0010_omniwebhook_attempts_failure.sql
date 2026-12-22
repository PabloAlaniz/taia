-- omniwebhook 0.6: the delivery ledger also records why an attempt got no
-- response (failure). Copied verbatim from postgresLedgerSchema() in
-- omniwebhook, which adds the column to the table that 0006 created.

CREATE TABLE IF NOT EXISTS omniwebhook_attempts (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  message_id text NOT NULL,
  endpoint_id text NOT NULL,
  attempt integer NOT NULL,
  at bigint NOT NULL,
  delivery_class text NOT NULL,
  state text NOT NULL,
  status integer,
  problem text,
  duration_ms bigint NOT NULL,
  next_at bigint,
  failure text
);
ALTER TABLE omniwebhook_attempts ADD COLUMN IF NOT EXISTS failure text;
CREATE INDEX IF NOT EXISTS omniwebhook_attempts_message_idx ON omniwebhook_attempts (message_id, endpoint_id);
CREATE INDEX IF NOT EXISTS omniwebhook_attempts_endpoint_idx ON omniwebhook_attempts (endpoint_id, at);
