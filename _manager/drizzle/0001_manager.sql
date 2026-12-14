CREATE TABLE IF NOT EXISTS dashboard (
  id INTEGER PRIMARY KEY CHECK(id=1), revision INTEGER NOT NULL, value TEXT NOT NULL, colors TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS accounts (
  account TEXT PRIMARY KEY, admin INTEGER NOT NULL DEFAULT 0,
  digest TEXT, invite TEXT UNIQUE, until INTEGER, generation TEXT NOT NULL
);
CREATE UNIQUE INDEX IF NOT EXISTS one_owner ON accounts(admin) WHERE admin=1;
CREATE TABLE IF NOT EXISTS sessions (
  hash TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(account) ON DELETE CASCADE,
  generation TEXT NOT NULL, expires INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS attempts (bucket TEXT PRIMARY KEY, count INTEGER NOT NULL, until INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS attempts_expiry ON attempts(until);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires);
