-- One row per day, thing and label. Totals only: nothing in here can point at a person, a room or a device.
CREATE TABLE IF NOT EXISTS counts (day TEXT NOT NULL, what TEXT NOT NULL, tag TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (day, what, tag)) WITHOUT ROWID;
