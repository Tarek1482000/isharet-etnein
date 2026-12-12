// Exact, closed list of the existing D1 operations. No client-supplied SQL is executed.
const normalizedSql=sql=>sql.replace(/\s+/g,' ').trim().replace(/\(\s+/g,'(').replace(/\s+\)/g,')');
const inviteQuery="SELECT i.state FROM account_room_invites i JOIN account_friends f ON ((f.a=i.sender AND f.b=i.recipient) OR (f.b=i.sender AND f.a=i.recipient)) WHERE i.room_id=? AND i.recipient=? AND i.expires>? AND i.state!='declined' AND f.state='accepted'";
const saveRoom='UPDATE rooms SET data=?, version=version+1 WHERE id=? AND version=?';
// t = text, n = safe integer, a = array of integers. The optional final entry is PostgreSQL SQL.
const supabaseQueries=[
 ["account_email_read", "SELECT email FROM account_emails WHERE username_key=?", "t"],
 ["account_email_claim", "INSERT INTO account_email_checks (username_key,session_hash,password_hash,email,code_hash,attempts,issued_at,expires) SELECT a.username_key,s.token_hash,a.password_hash,?,?,0,?,? FROM account_sessions s JOIN accounts a ON a.username_key=s.username_key WHERE s.token_hash=? AND s.expires>? AND a.password_hash=? ON CONFLICT(username_key) DO UPDATE SET session_hash=excluded.session_hash,password_hash=excluded.password_hash,email=excluded.email, code_hash=excluded.code_hash,attempts=0,issued_at=excluded.issued_at,expires=excluded.expires WHERE account_email_checks.issued_at<=?", "ttnntntn"],
 ["account_email_failed", "UPDATE account_email_checks SET expires=? WHERE username_key=? AND code_hash=?", "ntt"],
 ["account_email_attempt", "UPDATE account_email_checks SET attempts=attempts+1 WHERE username_key=? AND session_hash=? AND password_hash=? AND expires>? AND attempts<5 RETURNING code_hash", "tttn"],
 ["account_email_verify", "INSERT INTO account_emails (username_key,email,verified_at) SELECT c.username_key,c.email,? FROM account_email_checks c JOIN account_sessions s ON s.token_hash=c.session_hash JOIN accounts a ON a.username_key=c.username_key WHERE c.username_key=? AND c.session_hash=? AND c.code_hash=? AND c.expires>? AND s.expires>? AND a.password_hash=c.password_hash AND NOT EXISTS (SELECT 1 FROM account_emails existing WHERE existing.email=c.email AND existing.username_key<>c.username_key) ON CONFLICT(username_key) DO UPDATE SET email=excluded.email,verified_at=excluded.verified_at", "ntttnn"],
 ["account_email_clear", "DELETE FROM account_email_checks WHERE username_key=? AND session_hash=? AND code_hash=?", "ttt"],
 ["expire_account_email_checks", "DELETE FROM account_email_checks WHERE expires < ?", "n"],
 ["profile", "SELECT COALESCE(n.name,a.username) AS username,a.username_key,a.gender,v.avatar_id AS avatar FROM account_sessions s JOIN accounts a ON a.username_key=s.username_key LEFT JOIN account_avatars v ON v.username_key=a.username_key LEFT JOIN account_renames n ON n.username_key=a.username_key WHERE s.token_hash=? AND s.expires>?", "tn"],
 ["rename", "INSERT INTO account_renames (username_key,handle,name) SELECT a.username_key,?,? FROM account_sessions s JOIN accounts a ON a.username_key=s.username_key LEFT JOIN account_renames n ON n.username_key=a.username_key WHERE s.token_hash=? AND s.expires>? AND a.password_hash=? AND COALESCE(n.name,a.username)=? AND NOT EXISTS (SELECT 1 FROM accounts claimed WHERE claimed.username_key=? AND claimed.username_key<>a.username_key) AND NOT EXISTS (SELECT 1 FROM account_renames claimed WHERE claimed.handle=? AND claimed.username_key<>a.username_key) ON CONFLICT(username_key) DO UPDATE SET handle=excluded.handle,name=excluded.name", "tttntttt"],
 ['profile_edit','UPDATE accounts SET gender=? WHERE username_key=(SELECT username_key FROM account_sessions WHERE token_hash=? AND expires>?) RETURNING username,gender','ttn'],
 ['profile_edit_credentials','SELECT a.username,a.username_key,a.salt,a.password_hash FROM account_sessions s JOIN accounts a ON a.username_key=s.username_key WHERE s.token_hash=? AND s.expires>?','tn'],
 ['profile_edit_password','UPDATE accounts SET gender=?,salt=?,password_hash=? WHERE username_key=? AND password_hash=? AND EXISTS (SELECT 1 FROM account_sessions WHERE username_key=? AND token_hash=? AND expires>?)','tttttttn'],
 ['profile_edit_sessions','DELETE FROM account_sessions WHERE username_key=? AND token_hash<>? AND EXISTS (SELECT 1 FROM accounts WHERE username_key=? AND password_hash=?)','tttt'],
 ['logout','DELETE FROM account_sessions WHERE token_hash=?','t'],
 ['attempt','INSERT INTO account_limits (id,bucket,attempts) VALUES (?,?,1) ON CONFLICT(id) DO UPDATE SET attempts=attempts+1 WHERE attempts<15 RETURNING attempts','tn','INSERT INTO account_limits (id,bucket,attempts) VALUES (?,?,1) ON CONFLICT(id) DO UPDATE SET attempts=account_limits.attempts+1 WHERE account_limits.attempts<15 RETURNING attempts'],
 ["register", "INSERT INTO accounts (username_key,username,gender,salt,password_hash) SELECT ?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM account_renames WHERE handle=?) ON CONFLICT(username_key) DO NOTHING RETURNING username,gender", "tttttt"],
 ["login", "SELECT a.username_key,COALESCE(n.name,a.username) AS username,a.gender,a.salt,a.password_hash FROM accounts a LEFT JOIN account_renames n ON n.username_key=a.username_key WHERE a.username_key=COALESCE((SELECT username_key FROM account_renames WHERE handle=?),?) AND (n.handle IS NULL OR n.handle=?)", "ttt"],
 ['session','INSERT INTO account_sessions (token_hash,username_key,expires) SELECT ?,username_key,? FROM accounts WHERE username_key=? AND password_hash=?','tntt'],
 ['room','SELECT data,version FROM rooms WHERE id=? AND expires>=?','tn'],
 ['media','SELECT mime,bytes FROM room_media WHERE id=? AND room_id=?','tt'],
 ['media_chunk','SELECT data FROM room_media_chunks WHERE media_id=? AND idx=?','tn'],
 ['media_insert','INSERT OR IGNORE INTO room_media (id,room_id,sender,mime,bytes) SELECT ?,?,?,?,? WHERE COALESCE((SELECT SUM(bytes) FROM room_media WHERE room_id=?),0)+?<=?','ttntntnn','INSERT INTO room_media (id,room_id,sender,mime,bytes) SELECT ?,?,?,?,? WHERE COALESCE((SELECT SUM(bytes) FROM room_media WHERE room_id=?),0)+?<=? ON CONFLICT DO NOTHING'],
 ['chunk_insert','INSERT INTO room_media_chunks (media_id,idx,data) VALUES (?,?,?)','tnt'],
 ['room_save',saveRoom,'ttn'],
 ['media_delete','DELETE FROM room_media WHERE id=? AND room_id=?','tt'],
 ['media_owner_delete','DELETE FROM room_media WHERE id=? AND room_id=? AND sender=?','ttn'],
 ['sticker_owner_delete','DELETE FROM room_stickers WHERE id=? AND room_id=? AND sender=?','ttn'],
 ['reminded',"UPDATE rooms SET data=json_set(data,'$.reminded',1), version=version+1 WHERE id=? AND version=?",'tn',"UPDATE rooms SET data=jsonb_set(data::jsonb,'{reminded}','true'::jsonb)::text, version=version+1 WHERE id=? AND version=?"],
 ['due',"SELECT id,version,data FROM rooms WHERE json_extract(data,'$.phase')='play' AND json_extract(data,'$.reminded')=0 AND json_extract(data,'$.dueAt')<=? AND expires>=? ORDER BY json_extract(data,'$.dueAt') LIMIT 1",'nn',"SELECT id,version,data FROM rooms WHERE data::jsonb->>'phase'='play' AND COALESCE(data::jsonb->>'reminded','false') IN ('false','0') AND (data::jsonb->>'dueAt')::bigint<=? AND expires>=? ORDER BY (data::jsonb->>'dueAt')::bigint LIMIT 1"],
 ['sticker_read','SELECT mime,data FROM room_stickers WHERE id=? AND room_id=? AND (recipient IS NULL OR sender=? OR recipient=?)','ttnn'],
 ['expire_rooms','DELETE FROM rooms WHERE expires < ?','n'],
 ['expire_sessions','DELETE FROM account_sessions WHERE expires < ?','n'],
 ['expire_limits','DELETE FROM account_limits WHERE bucket < ?','n'],
 ['room_create','INSERT INTO rooms (id,expires,data) VALUES (?,?,?)','tnt'],
 ['invite_code',"SELECT id FROM rooms WHERE json_extract(data, '$.inviteCode')=? AND expires>=? LIMIT 2",'tn',"SELECT id FROM rooms WHERE data::jsonb->>'inviteCode'=? AND expires>=? LIMIT 2"],
 ['sticker_insert','INSERT INTO room_stickers (id,room_id,sender,recipient,mime,data) SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM room_stickers WHERE room_id=?)<120','ttnnttt'],
 ['push_off','DELETE FROM room_push WHERE room_id=? AND player=? AND endpoint=?','tnt'],
 ['push_add','INSERT INTO room_push (room_id,player,endpoint,p256dh,auth,active_until) SELECT ?,?,?,?,?,? WHERE (SELECT COUNT(*) FROM room_push WHERE room_id=? AND player=?)<2 OR EXISTS (SELECT 1 FROM room_push WHERE room_id=? AND endpoint=? AND player=?) ON CONFLICT(room_id,endpoint) DO UPDATE SET p256dh=excluded.p256dh,auth=excluded.auth,active_until=excluded.active_until WHERE room_push.player=excluded.player','tntttntnttn'],
 ['push_presence','UPDATE room_push SET active_until=?,presence_version=? WHERE room_id=? AND player=? AND endpoint=? AND presence_version<=?','nntntn'],
 ['push_targets','SELECT player,endpoint,p256dh,auth FROM room_push WHERE room_id=? AND active_until<=?','tn'],
 ['push_delete','DELETE FROM room_push WHERE room_id=? AND endpoint=?','tt'],
 ['direct_invite',inviteQuery,'ttn'],
 ['room_direct_save',saveRoom+' AND EXISTS('+inviteQuery+')','ttnttn'],
 ['invite_accept',"UPDATE account_room_invites SET state='accepted' WHERE room_id=? AND recipient=? AND state='pending'",'tt'],
 ["avatar_file", "SELECT jpeg FROM account_avatars WHERE avatar_id=?", "t"],
 ["avatar_delete", "DELETE FROM account_avatars WHERE username_key=(SELECT username_key FROM account_sessions WHERE token_hash=? AND expires>?)", "tn"],
 ["avatar_save", "INSERT INTO account_avatars (username_key,avatar_id,jpeg) SELECT username_key,?,? FROM account_sessions WHERE token_hash=? AND expires>? ON CONFLICT(username_key) DO UPDATE SET avatar_id=excluded.avatar_id,jpeg=excluded.jpeg", "tttn"],
 ["room_avatars", "SELECT a.username_key,v.avatar_id,n.name FROM accounts a LEFT JOIN account_avatars v ON v.username_key=a.username_key LEFT JOIN account_renames n ON n.username_key=a.username_key WHERE a.username_key IN (SELECT value FROM json_each(?))", "t", "SELECT a.username_key,v.avatar_id,n.name FROM accounts a LEFT JOIN account_avatars v ON v.username_key=a.username_key LEFT JOIN account_renames n ON n.username_key=a.username_key WHERE a.username_key IN (SELECT value FROM jsonb_array_elements_text((?)::jsonb))"],
 ["avatar_current", "SELECT avatar_id FROM account_avatars WHERE username_key=?", "t"],
 ["account_activity", "INSERT INTO account_activity (username_key,seen) VALUES (?,?) ON CONFLICT(username_key) DO UPDATE SET seen=excluded.seen WHERE account_activity.seen<=?", "tnn"],
 ["contacts", "SELECT COALESCE(n.name,u.username) AS username,u.username_key AS account_key,f.state,f.requested_by=? AS outgoing,v.avatar_id AS avatar,p.seen FROM account_friends f JOIN accounts u ON u.username_key=CASE WHEN f.a=? THEN f.b ELSE f.a END LEFT JOIN account_renames n ON n.username_key=u.username_key LEFT JOIN account_activity p ON p.username_key=u.username_key AND f.state='accepted' LEFT JOIN account_avatars v ON v.username_key=u.username_key AND f.state='accepted' WHERE (f.a=? OR f.b=?) AND f.state!='declined' ORDER BY f.state DESC, u.username LIMIT 120", "tttt", "SELECT COALESCE(n.name,u.username) AS username,u.username_key AS account_key,f.state,(f.requested_by=?)::integer AS outgoing,v.avatar_id AS avatar,p.seen FROM account_friends f JOIN accounts u ON u.username_key=CASE WHEN f.a=? THEN f.b ELSE f.a END LEFT JOIN account_renames n ON n.username_key=u.username_key LEFT JOIN account_activity p ON p.username_key=u.username_key AND f.state='accepted' LEFT JOIN account_avatars v ON v.username_key=u.username_key AND f.state='accepted' WHERE (f.a=? OR f.b=?) AND f.state!='declined' ORDER BY f.state DESC, u.username LIMIT 120"],
 ["invitations", "SELECT i.room_id AS room,COALESCE(n.name,u.username) AS username,i.expires FROM account_room_invites i JOIN rooms r ON r.id=i.room_id JOIN accounts u ON u.username_key=i.sender LEFT JOIN account_renames n ON n.username_key=u.username_key JOIN account_friends f ON ((f.a=i.sender AND f.b=i.recipient) OR (f.b=i.sender AND f.a=i.recipient)) WHERE i.recipient=? AND i.state='pending' AND i.expires>? AND r.expires>? AND f.state='accepted' AND json_extract(r.data,'$.phase')='wait' AND json_array_length(r.data,'$.names')<12 ORDER BY i.expires DESC LIMIT 24", "tnn", "SELECT i.room_id AS room,COALESCE(n.name,u.username) AS username,i.expires FROM account_room_invites i JOIN rooms r ON r.id=i.room_id JOIN accounts u ON u.username_key=i.sender LEFT JOIN account_renames n ON n.username_key=u.username_key JOIN account_friends f ON ((f.a=i.sender AND f.b=i.recipient) OR (f.b=i.sender AND f.a=i.recipient)) WHERE i.recipient=? AND i.state='pending' AND i.expires>? AND r.expires>? AND f.state='accepted' AND r.data::jsonb->>'phase'='wait' AND jsonb_array_length(r.data::jsonb->'names')<12 ORDER BY i.expires DESC LIMIT 24"],
 ['invite_decline',"UPDATE account_room_invites SET state='declined' WHERE room_id=? AND recipient=? AND state='pending'",'tt'],
 ["account_exists", "SELECT a.username_key FROM accounts a LEFT JOIN account_renames n ON n.username_key=a.username_key WHERE a.username_key=COALESCE((SELECT username_key FROM account_renames WHERE handle=?),?) AND (n.handle IS NULL OR n.handle=?)", "ttt"],
 ['friend_request',"INSERT INTO account_friends (a,b,requested_by,state,updated) SELECT ?,?,?,'pending',? WHERE (SELECT COUNT(*) FROM account_friends WHERE (a=? OR b=?) AND (state!='declined' OR updated>?))<100 AND (SELECT COUNT(*) FROM account_friends WHERE (a=? OR b=?) AND state!='declined')<120 ON CONFLICT(a,b) DO UPDATE SET requested_by=excluded.requested_by,state='pending',updated=excluded.updated WHERE account_friends.state='declined' AND account_friends.updated<?",'tttnttnttn'],
 ['friend_state',"UPDATE account_friends SET state=?,updated=? WHERE a=? AND b=? AND state='pending' AND requested_by=?",'tnttt'],
 ['friend_delete','DELETE FROM account_friends WHERE a=? AND b=? AND state=?','ttt'],
 ['friend_invite_cancel',"UPDATE account_room_invites SET state='declined' WHERE state='pending' AND ((sender=? AND recipient=?) OR (sender=? AND recipient=?))",'tttt'],
 ['room_expiry','SELECT data,expires FROM rooms WHERE id=? AND expires>?','tn'],
 ['invite_send',"INSERT INTO account_room_invites (room_id,recipient,sender,expires) SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM account_friends WHERE a=? AND b=? AND state='accepted') ON CONFLICT(room_id,recipient) DO NOTHING",'tttntt'],
 ['topic','SELECT page_id,title,deck,refreshed FROM web_topics WHERE page_id=?','n'],
 ['topic_save','INSERT INTO web_topics (page_id,title,deck,refreshed) VALUES (?,?,?,?) ON CONFLICT(page_id) DO UPDATE SET title=excluded.title,deck=excluded.deck,refreshed=excluded.refreshed','nttn'],
 ['topics_list',null,'a','SELECT page_id,title,deck FROM web_topics WHERE page_id IN (SELECT value::bigint FROM jsonb_array_elements_text(?))']
];
const supabaseQueryMap=new Map(supabaseQueries.filter(q=>q[1]).map(q=>[normalizedSql(q[1]),q]));
function supabaseOperation(sql,args){
 const canonical=normalizedSql(sql);
 if(/^SELECT page_id,title,deck FROM web_topics WHERE page_id IN \(\?(?:,\?){0,11}\)$/.test(canonical))return {id:'topics_list',args:[args]};
 const spec=supabaseQueryMap.get(canonical);
 if(!spec||spec[2].length!==args.length)throw new Error('Unsupported database operation');
 return {id:spec[0],args};
}
