CREATE TABLE IF NOT EXISTS room_stickers (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  sender INTEGER NOT NULL,
  recipient INTEGER,
  mime TEXT NOT NULL,
  data TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS room_stickers_room ON room_stickers(room_id);
