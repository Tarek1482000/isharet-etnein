CREATE TABLE IF NOT EXISTS room_push (
  room_id TEXT NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
  player INTEGER NOT NULL,
  endpoint TEXT NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  PRIMARY KEY (room_id, endpoint)
);
CREATE INDEX IF NOT EXISTS room_push_room_player ON room_push(room_id,player);
