CREATE TABLE account_friends (
  a TEXT NOT NULL REFERENCES accounts(username_key) ON DELETE CASCADE,
  b TEXT NOT NULL REFERENCES accounts(username_key) ON DELETE CASCADE,
  requested_by TEXT NOT NULL REFERENCES accounts(username_key) ON DELETE CASCADE,
  state TEXT NOT NULL CHECK(state IN ('pending','accepted','declined')),
  updated INTEGER NOT NULL,
  PRIMARY KEY (a,b)
);
CREATE INDEX account_friends_b ON account_friends(b);
CREATE TABLE account_room_invites (
  room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  recipient TEXT NOT NULL REFERENCES accounts(username_key) ON DELETE CASCADE,
  sender TEXT NOT NULL REFERENCES accounts(username_key) ON DELETE CASCADE,
  expires INTEGER NOT NULL,
  state TEXT NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','accepted','declined')),
  PRIMARY KEY (room_id,recipient)
);
CREATE INDEX account_room_invites_recipient ON account_room_invites(recipient,state,expires);
