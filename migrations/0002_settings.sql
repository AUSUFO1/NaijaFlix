-- Site switches the admin can change without a deploy (for example ads on or off).
CREATE TABLE settings (
  key    TEXT PRIMARY KEY,
  value  TEXT NOT NULL
);
INSERT INTO settings (key, value) VALUES ('ads_live', '0');
