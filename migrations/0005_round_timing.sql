ALTER TABLE room_push ADD COLUMN active_until INTEGER NOT NULL DEFAULT 0;
ALTER TABLE room_push ADD COLUMN presence_version INTEGER NOT NULL DEFAULT 0;

CREATE INDEX IF NOT EXISTS room_due_round
ON rooms(json_extract(data, '$.dueAt'))
WHERE json_extract(data, '$.phase')='play'
  AND json_extract(data, '$.reminded')=0;
