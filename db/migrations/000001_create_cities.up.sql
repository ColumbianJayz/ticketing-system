CREATE TABLE cities(
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL, 
  state text,
  country text NOT NULL,
  UNIQUE NULLS NOT DISTINCT (name, state, country)
);