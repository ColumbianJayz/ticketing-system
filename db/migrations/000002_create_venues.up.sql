CREATE TABLE venues(
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  city_id     bigint NOT NULL REFERENCES cities (id),
  name        text NOT NULL,
  street      text NOT NULL,
  zip         text NOT NULL,
  UNIQUE (city_id, name, street, zip)
);