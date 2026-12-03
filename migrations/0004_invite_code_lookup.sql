CREATE INDEX IF NOT EXISTS rooms_invite_code
ON rooms(json_extract(data, '$.inviteCode'), expires);
