CREATE TABLE tours(
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  artist_id  bigint NOT NULL REFERENCES artists (id),
  name       text NOT NULL,
  genre      text NOT NULL,
  UNIQUE (artist_id, name)
);
