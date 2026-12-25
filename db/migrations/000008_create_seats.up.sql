CREATE TABLE seats(
  id           bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  venue_id     bigint NOT NULL REFERENCES venues (id),
  section      text NOT NULL,
  row_label    text NOT NULL,
  seat_number  text NOT NULL,
  view         text,
  UNIQUE (venue_id, section, row_label, seat_number)
);
