-- Private server-managed schema; no public access to accounts, rooms or answers.
CREATE SCHEMA IF NOT EXISTS lamma;
REVOKE ALL ON SCHEMA lamma FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA lamma TO service_role;
CREATE TABLE IF NOT EXISTS lamma.rooms (id text PRIMARY KEY, version bigint NOT NULL DEFAULT 0, expires bigint NOT NULL, data text NOT NULL CHECK (jsonb_typeof(data::jsonb)='object'));
CREATE INDEX IF NOT EXISTS room_expiry ON lamma.rooms(expires);
CREATE INDEX IF NOT EXISTS rooms_invite_code ON lamma.rooms((data::jsonb->>'inviteCode'),expires);
CREATE INDEX IF NOT EXISTS room_due_round ON lamma.rooms(((data::jsonb->>'dueAt')::bigint)) WHERE data::jsonb->>'phase'='play' AND COALESCE(data::jsonb->>'reminded','false') IN ('false','0');
CREATE TABLE IF NOT EXISTS lamma.accounts (username_key text PRIMARY KEY, username text NOT NULL, gender text NOT NULL CHECK(gender IN ('male','female','unsure')), salt text NOT NULL, password_hash text NOT NULL);
CREATE TABLE IF NOT EXISTS lamma.account_sessions (token_hash text PRIMARY KEY, username_key text NOT NULL REFERENCES lamma.accounts(username_key) ON DELETE CASCADE, expires bigint NOT NULL);
CREATE INDEX IF NOT EXISTS account_sessions_expiry ON lamma.account_sessions(expires);
CREATE INDEX IF NOT EXISTS account_sessions_account ON lamma.account_sessions(username_key);
CREATE TABLE IF NOT EXISTS lamma.account_limits (id text PRIMARY KEY,bucket bigint NOT NULL,attempts integer NOT NULL);
CREATE INDEX IF NOT EXISTS account_limits_bucket ON lamma.account_limits(bucket);
CREATE TABLE IF NOT EXISTS lamma.room_stickers (id text PRIMARY KEY,room_id text NOT NULL REFERENCES lamma.rooms(id) ON DELETE CASCADE,sender integer NOT NULL,recipient integer,mime text NOT NULL,data text NOT NULL);
CREATE INDEX IF NOT EXISTS room_stickers_room ON lamma.room_stickers(room_id);
CREATE TABLE IF NOT EXISTS lamma.room_push (room_id text NOT NULL REFERENCES lamma.rooms(id) ON DELETE CASCADE,player integer NOT NULL,endpoint text NOT NULL,p256dh text NOT NULL,auth text NOT NULL,active_until bigint NOT NULL DEFAULT 0,presence_version bigint NOT NULL DEFAULT 0,PRIMARY KEY(room_id,endpoint));
CREATE INDEX IF NOT EXISTS room_push_room_player ON lamma.room_push(room_id,player);
CREATE TABLE IF NOT EXISTS lamma.web_topics(page_id bigint PRIMARY KEY,title text NOT NULL,deck text NOT NULL,refreshed bigint NOT NULL);
CREATE TABLE IF NOT EXISTS lamma.room_media(id text PRIMARY KEY,room_id text NOT NULL REFERENCES lamma.rooms(id) ON DELETE CASCADE,sender integer NOT NULL,mime text NOT NULL,bytes integer NOT NULL);
CREATE INDEX IF NOT EXISTS room_media_room ON lamma.room_media(room_id);
CREATE TABLE IF NOT EXISTS lamma.room_media_chunks(media_id text NOT NULL REFERENCES lamma.room_media(id) ON DELETE CASCADE,idx integer NOT NULL,data text NOT NULL,PRIMARY KEY(media_id,idx));
CREATE TABLE IF NOT EXISTS lamma.account_friends(a text NOT NULL REFERENCES lamma.accounts(username_key) ON DELETE CASCADE,b text NOT NULL REFERENCES lamma.accounts(username_key) ON DELETE CASCADE,requested_by text NOT NULL REFERENCES lamma.accounts(username_key) ON DELETE CASCADE,state text NOT NULL CHECK(state IN ('pending','accepted','declined')),updated bigint NOT NULL,PRIMARY KEY(a,b));
CREATE INDEX IF NOT EXISTS account_friends_b ON lamma.account_friends(b);
CREATE INDEX IF NOT EXISTS account_friends_requester ON lamma.account_friends(requested_by);
CREATE TABLE IF NOT EXISTS lamma.account_room_invites(room_id text NOT NULL REFERENCES lamma.rooms(id) ON DELETE CASCADE,recipient text NOT NULL REFERENCES lamma.accounts(username_key) ON DELETE CASCADE,sender text NOT NULL REFERENCES lamma.accounts(username_key) ON DELETE CASCADE,expires bigint NOT NULL,state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','accepted','declined')),PRIMARY KEY(room_id,recipient));
CREATE INDEX IF NOT EXISTS account_room_invites_recipient ON lamma.account_room_invites(recipient,state,expires);
CREATE INDEX IF NOT EXISTS account_room_invites_sender ON lamma.account_room_invites(sender);

CREATE TABLE IF NOT EXISTS lamma.account_activity (username_key text PRIMARY KEY REFERENCES lamma.accounts(username_key) ON DELETE CASCADE, seen bigint NOT NULL);
CREATE TABLE IF NOT EXISTS lamma.account_avatars (username_key text PRIMARY KEY REFERENCES lamma.accounts(username_key) ON DELETE CASCADE, avatar_id text NOT NULL UNIQUE, jpeg text NOT NULL);
CREATE TABLE IF NOT EXISTS lamma.account_renames (username_key text PRIMARY KEY REFERENCES lamma.accounts(username_key) ON DELETE CASCADE, handle text NOT NULL UNIQUE, name text NOT NULL);
CREATE TABLE IF NOT EXISTS lamma.account_emails (username_key text PRIMARY KEY REFERENCES lamma.accounts(username_key) ON DELETE CASCADE, email text NOT NULL UNIQUE, verified_at bigint NOT NULL);
CREATE TABLE IF NOT EXISTS lamma.account_password_resets (
  username_key TEXT PRIMARY KEY REFERENCES lamma.accounts(username_key) ON DELETE CASCADE,
  email TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  attempts bigint NOT NULL DEFAULT 0,
  issued_at bigint NOT NULL,
  expires bigint NOT NULL
);
CREATE INDEX IF NOT EXISTS account_password_resets_expires ON lamma.account_password_resets(expires);
CREATE TABLE IF NOT EXISTS lamma.account_email_checks (username_key text PRIMARY KEY REFERENCES lamma.accounts(username_key) ON DELETE CASCADE, session_hash text NOT NULL, password_hash text NOT NULL, email text NOT NULL, code_hash text NOT NULL, attempts integer NOT NULL DEFAULT 0, issued_at bigint NOT NULL, expires bigint NOT NULL);
CREATE INDEX IF NOT EXISTS account_email_checks_expires ON lamma.account_email_checks(expires);
CREATE TABLE IF NOT EXISTS lamma.account_admins (username_key text PRIMARY KEY REFERENCES lamma.accounts(username_key) ON DELETE CASCADE, granted_at bigint NOT NULL);
CREATE TABLE IF NOT EXISTS lamma.admin_audit (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, actor text NOT NULL, at bigint NOT NULL, action text NOT NULL, target text NOT NULL);
DO $$ DECLARE tab record; BEGIN FOR tab IN SELECT tablename FROM pg_tables WHERE schemaname='lamma' LOOP EXECUTE format('ALTER TABLE lamma.%I ENABLE ROW LEVEL SECURITY',tab.tablename); END LOOP; END $$;
REVOKE ALL ON ALL TABLES IN SCHEMA lamma FROM PUBLIC,anon,authenticated;
GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA lamma TO service_role;
