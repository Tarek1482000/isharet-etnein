ALTER TABLE account_sessions RENAME TO account_sessions_previous;
ALTER TABLE accounts RENAME TO accounts_previous;
CREATE TABLE accounts (
  username_key TEXT PRIMARY KEY,
  username TEXT NOT NULL,
  gender TEXT NOT NULL CHECK(gender IN ('male','female','unsure')),
  salt TEXT NOT NULL,
  password_hash TEXT NOT NULL
);
INSERT INTO accounts SELECT * FROM accounts_previous;
CREATE TABLE account_sessions (
  token_hash TEXT PRIMARY KEY,
  username_key TEXT NOT NULL REFERENCES accounts(username_key) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);
INSERT INTO account_sessions SELECT * FROM account_sessions_previous;
DROP TABLE account_sessions_previous;
DROP TABLE accounts_previous;
CREATE INDEX account_sessions_expiry ON account_sessions(expires);
