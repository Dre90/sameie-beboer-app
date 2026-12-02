-- Days the residents chose in the e-mail. ISO dates (YYYY-MM-DD); empty means not chosen.
ALTER TABLE unit_status
  ADD COLUMN preferred_days TEXT[] NOT NULL DEFAULT '{}' CHECK (cardinality(preferred_days) <= 7);
