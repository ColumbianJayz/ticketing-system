\set ON_ERROR_STOP on

BEGIN;

INSERT INTO cities (name, state, country)
VALUES ('New York', 'NY', 'USA');

INSERT INTO venues (city_id, name, street, zip)
SELECT id, 'Demo Arena', '1 Demo Plaza', '10001'
FROM cities
WHERE name = 'New York' AND state = 'NY' AND country = 'USA';

INSERT INTO artists (name)
VALUES ('The Demo Band');

INSERT INTO tours (artist_id, name, genre)
SELECT id, 'Demo World Tour', 'Rock'
FROM artists
WHERE name = 'The Demo Band';

INSERT INTO shows (tour_id, venue_id, starts_at)
SELECT tours.id, venues.id, '2027-06-19 19:30:00-04'
FROM tours
CROSS JOIN venues
WHERE tours.name = 'Demo World Tour'
  AND venues.name = 'Demo Arena';

INSERT INTO users (name, email)
VALUES ('Test User', 'test@example.com');

-- 20,000 seats: every section x its rows x 25 seats
INSERT INTO seats (venue_id, section, row_label, seat_number)
SELECT venues.id, sections.name, chr(64 + row_n), seat_n::text
FROM venues
CROSS JOIN (
  SELECT 'F' || n AS name, 20 AS row_count FROM generate_series(1, 4) AS n
  UNION ALL
  SELECT (100 + n)::text, 20 FROM generate_series(1, 20) AS n
  UNION ALL
  SELECT (200 + n)::text, 16 FROM generate_series(1, 20) AS n
) AS sections
CROSS JOIN LATERAL generate_series(1, sections.row_count) AS row_n
CROSS JOIN generate_series(1, 25) AS seat_n
WHERE venues.name = 'Demo Arena';

-- One show_seat per seat in the show's own venue, priced by tier
INSERT INTO show_seats (show_id, seat_id, price_cents, status)
SELECT
  shows.id,
  seats.id,
  CASE
    WHEN seats.section LIKE 'F%' THEN 25000
    WHEN seats.section LIKE '1%' THEN 15000
    WHEN seats.section LIKE '2%' THEN 7500
  END,
  'available'
FROM shows
JOIN tours ON tours.id = shows.tour_id
JOIN seats ON seats.venue_id = shows.venue_id
WHERE tours.name = 'Demo World Tour';

COMMIT;
