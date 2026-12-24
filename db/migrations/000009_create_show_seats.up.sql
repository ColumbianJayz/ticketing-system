CREATE TABLE show_seats(
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  show_id      bigint NOT NULL REFERENCES shows (id),
  seat_id      bigint NOT NULL REFERENCES seats (id),
  price_cents  integer NOT NULL CHECK (price_cents >= 0),
  status       text NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'sold')),
  UNIQUE (show_id, seat_id)
);
