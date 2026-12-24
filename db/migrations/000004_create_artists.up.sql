CREATE TABLE artists(
  id    bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name  text NOT NULL,
  UNIQUE (name)
);
