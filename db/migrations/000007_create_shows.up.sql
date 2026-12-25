CREATE TABLE shows(
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  tour_id    bigint NOT NULL REFERENCES tours (id),
  venue_id   bigint NOT NULL REFERENCES venues (id),
  starts_at  timestamptz NOT NULL,
  UNIQUE (venue_id, starts_at)
);
