CREATE TABLE orders(
  id                   bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id              bigint NOT NULL REFERENCES users (id),
  confirmation_number  text NOT NULL,
  transaction_number   text,
  idempotency_key      text NOT NULL,
  status               text NOT NULL DEFAULT 'payment_in_flight' CHECK (status IN ('payment_in_flight', 'success', 'failed', 'refund_required')),
  total_cents          integer NOT NULL CHECK (total_cents >= 0),
  created_at           timestamptz NOT NULL DEFAULT now(),
  updated_at           timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, idempotency_key),
  UNIQUE (confirmation_number),
  UNIQUE (transaction_number)
);
