CREATE TABLE accounts (
  username_key TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  gender TEXT NOT NULL CHECK(gender IN ('male','female')),
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL
);
CREATE TABLE account_sessions (
  token_hash TEXT PRIMARY KEY,
  username_key TEXT NOT NULL REFERENCES accounts(username_key) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);
CREATE INDEX account_sessions_expiry ON account_sessions(expires);
CREATE TABLE account_limits (
  id TEXT PRIMARY KEY,
  bucket INTEGER NOT NULL,
  attempts INTEGER NOT NULL
);
CREATE INDEX account_limits_bucket ON account_limits(bucket);
