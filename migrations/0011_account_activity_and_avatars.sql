CREATE TABLE IF NOT EXISTS account_activity (
  username_key TEXT PRIMARY KEY REFERENCES accounts(username_key) ON DELETE CASCADE,
  seen INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS account_avatars (
  username_key TEXT PRIMARY KEY REFERENCES accounts(username_key) ON DELETE CASCADE,
  avatar_id TEXT NOT NULL UNIQUE,
  jpeg TEXT NOT NULL
);
