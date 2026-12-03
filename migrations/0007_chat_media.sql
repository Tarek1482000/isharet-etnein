CREATE TABLE IF NOT EXISTS room_media (
  id TEXT PRIMARY KEY,
  room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  sender INTEGER NOT NULL,
  mime TEXT NOT NULL,
  bytes INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS room_media_room ON room_media(room_id);

CREATE TABLE IF NOT EXISTS room_media_chunks (
  media_id TEXT NOT NULL REFERENCES room_media(id) ON DELETE CASCADE,
  idx INTEGER NOT NULL,
  data TEXT NOT NULL,
  PRIMARY KEY (media_id,idx)
);
