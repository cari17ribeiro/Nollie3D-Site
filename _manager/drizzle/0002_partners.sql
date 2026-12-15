CREATE TABLE IF NOT EXISTS shops (
  id TEXT PRIMARY KEY, revision INTEGER NOT NULL DEFAULT 1,
  doc TEXT NOT NULL, public TEXT,
  email TEXT UNIQUE, invite TEXT UNIQUE, until INTEGER, digest TEXT, generation TEXT
);
CREATE TABLE IF NOT EXISTS shop_sessions (
  hash TEXT PRIMARY KEY, shop TEXT NOT NULL REFERENCES shops(id),
  generation TEXT NOT NULL, expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS shop_session_expiry ON shop_sessions(expires);
CREATE TABLE IF NOT EXISTS settlements (
  id TEXT PRIMARY KEY, shop TEXT NOT NULL REFERENCES shops(id), reference TEXT NOT NULL,
  snapshot TEXT NOT NULL, status TEXT NOT NULL, changed TEXT
);
CREATE UNIQUE INDEX IF NOT EXISTS live_ref ON settlements(shop,reference) WHERE status!='cancelled';
CREATE TABLE IF NOT EXISTS shop_pictures (
  id TEXT PRIMARY KEY, shop TEXT NOT NULL REFERENCES shops(id), picture TEXT NOT NULL
);
