CREATE TABLE order_items(
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  order_id      bigint NOT NULL REFERENCES orders (id),
  show_seat_id  bigint NOT NULL REFERENCES show_seats (id),
  price_cents   integer NOT NULL CHECK (price_cents >= 0),
  status        text NOT NULL DEFAULT 'payment_in_flight'
                CHECK (status IN ('payment_in_flight', 'success', 'failed', 'refund_required')),
  UNIQUE (order_id, show_seat_id)
);

CREATE UNIQUE INDEX order_items_one_active_per_show_seat
  ON order_items (show_seat_id)
  WHERE status IN ('payment_in_flight', 'success');