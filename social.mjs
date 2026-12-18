const socialActions=new Set(['social-list','friend-request','friend-accept','friend-decline','friend-remove','room-invite','room-decline']);
const socialAccountKey=value=>typeof value==='string'?value.trim().normalize('NFKC').toLowerCase():'';
const validSocialName=value=>/^[\p{Script=Arabic}\p{Script=Latin}\p{Nd}_-]{3,22}$/u.test(value);
function ownOrigin(request){
 return (request.headers.get('Origin')===new URL(request.url).origin||isPagesRequest(request))&&request.headers.get('Content-Type')?.startsWith('application/json');
}
const availableDirectInvite=`
   SELECT i.state FROM account_room_invites i
   JOIN account_friends f ON ((f.a=i.sender AND f.b=i.recipient) OR (f.b=i.sender AND f.a=i.recipient))
   WHERE i.room_id=? AND i.recipient=? AND i.expires>? AND i.state!='declined' AND f.state='accepted'
 `;
async function directRoomInvite(db,room,recipient,now){
 return db.prepare(availableDirectInvite).bind(room,recipient,now).first();
}
async function markInviteJoined(db,room,recipient){
 await db.prepare("UPDATE account_room_invites SET state='accepted' WHERE room_id=? AND recipient=? AND state='pending'")
   .bind(room,recipient).run();
}
async function socialRoute(request,db,b,now){
 if(!ownOrigin(request))return json({error:'افتح اللعبة وحاول تاني.'},403);
 const profile=await accountProfile(db,request);
 if(!profile)return json({error:'سجّل دخول عشان تستخدم الأصحاب والدعوات.'},401);
 const me=profile.username_key;
 if(b.action==='social-list'){
   await db.prepare('INSERT INTO account_activity (username_key,seen) VALUES (?,?) ON CONFLICT(username_key) DO UPDATE SET seen=excluded.seen WHERE account_activity.seen<=?')
     .bind(me,now,now-45000).run();
   const [contacts,invitations]=await Promise.all([
     db.prepare(`SELECT COALESCE(n.name,u.username) AS username,u.username_key AS account_key,f.state,f.requested_by=? AS outgoing,v.avatar_id AS avatar,p.seen
       FROM account_friends f JOIN accounts u ON u.username_key=CASE WHEN f.a=? THEN f.b ELSE f.a END
       LEFT JOIN account_renames n ON n.username_key=u.username_key
       LEFT JOIN account_activity p ON p.username_key=u.username_key AND f.state='accepted'
       LEFT JOIN account_avatars v ON v.username_key=u.username_key AND f.state='accepted'
       WHERE (f.a=? OR f.b=?) AND f.state!='declined'
       ORDER BY f.state DESC, u.username LIMIT 120`).bind(me,me,me,me).all(),
     db.prepare(`SELECT i.room_id AS room,COALESCE(n.name,u.username) AS username,i.expires
       FROM account_room_invites i JOIN rooms r ON r.id=i.room_id JOIN accounts u ON u.username_key=i.sender
       LEFT JOIN account_renames n ON n.username_key=u.username_key
       JOIN account_friends f ON ((f.a=i.sender AND f.b=i.recipient) OR (f.b=i.sender AND f.a=i.recipient))
       WHERE i.recipient=? AND i.state='pending' AND i.expires>? AND r.expires>? AND f.state='accepted'
         AND json_extract(r.data,'$.phase')='wait' AND json_array_length(r.data,'$.names')<12
       ORDER BY i.expires DESC LIMIT 24`).bind(me,now,now).all()
   ]);
   const localPresence=new Map();
   if(typeof b.id==='string'&&/^[a-f0-9]{16}$/.test(b.id)&&typeof b.token==='string'){
     const row=await db.prepare('SELECT data,version FROM rooms WHERE id=? AND expires>=?').bind(b.id,now).first();
     const room=row?JSON.parse(row.data):null;
     const seat=room?.keys?.indexOf(b.token)??-1;
     if(seat>=0&&room.accounts?.[seat]===me){
       for(const [i,account] of room.accounts.entries()){
         const seen=room.lastSeen?.[i];
         if(account&&Number.isFinite(seen)){
           const age=Math.max(0,now-seen);
           localPresence.set(account,Math.min(age,localPresence.get(account)??Infinity));
         }
       }
     }
   }
   return json({contacts:contacts.results.map(({seen,avatar,account_key,...contact})=>{
     if(contact.state!=='accepted')return contact;
     const roomAge=localPresence.get(account_key)??Infinity;
     const accountAge=Number.isFinite(seen)?Math.max(0,now-seen):Infinity;
     const age=Math.min(roomAge,accountAge);
     const identity=avatar?{...contact,avatar}:contact;
     return Number.isFinite(age)?{...identity,lastSeenMs:age,presence:age<90000?'online':'offline'}:identity;
   }),invites:invitations.results});
 }
 if(b.action==='room-decline'){
   if(typeof b.id!=='string'||!/^[a-f0-9]{16}$/.test(b.id))return json({error:'الدعوة غير صالحة.'},400);
   await db.prepare("UPDATE account_room_invites SET state='declined' WHERE room_id=? AND recipient=? AND state='pending'").bind(b.id,me).run();
   return json({ok:true});
 }
 const handle=socialAccountKey(b.username);
 if(!validSocialName(handle))return json({error:'اكتب اسم المستخدم بتاع صاحبك.'},400);
 const target=await db.prepare('SELECT a.username_key FROM accounts a LEFT JOIN account_renames n ON n.username_key=a.username_key WHERE a.username_key=COALESCE((SELECT username_key FROM account_renames WHERE handle=?),?) AND (n.handle IS NULL OR n.handle=?)').bind(handle,handle,handle).first();
 if(!target)return json({error:'اسم المستخدم ده مش موجود. اتأكد من كتابته.'},404);
 const other=target.username_key;
 if(other===me)return json({error:'اكتب اسم المستخدم بتاع صاحبك.'},400);
 const [a,bb]=[me,other].sort();
 if(b.action==='friend-request'){
   const result=await db.prepare(`INSERT INTO account_friends (a,b,requested_by,state,updated)
     SELECT ?,?,?,'pending',? WHERE (SELECT COUNT(*) FROM account_friends
       WHERE (a=? OR b=?) AND (state!='declined' OR updated>?))<100
       AND (SELECT COUNT(*) FROM account_friends WHERE (a=? OR b=?) AND state!='declined')<120
     ON CONFLICT(a,b) DO UPDATE SET requested_by=excluded.requested_by,state='pending',updated=excluded.updated
       WHERE account_friends.state='declined' AND account_friends.updated<?`).bind(a,bb,me,now,me,me,now-86400000,other,other,now-86400000).run();
   if(!result.meta.changes)return json({error:'بصّ في قايمة الأصحاب أو الطلبات. لو الطلب اترفض، جرّب بكرة.'},409);
   return json({ok:true});
 }
 if(b.action==='friend-accept'||b.action==='friend-decline'){
   const state=b.action==='friend-accept'?'accepted':'declined';
   const updated=await db.prepare("UPDATE account_friends SET state=?,updated=? WHERE a=? AND b=? AND state='pending' AND requested_by=?")
     .bind(state,now,a,bb,other).run();
   if(!updated.meta.changes)return json({error:'طلب الإضافة ما بقاش متاح.'},409);
   return json({ok:true});
 }
 if(b.action==='friend-remove'){
   await db.batch([
     db.prepare('DELETE FROM account_friends WHERE a=? AND b=? AND state=?').bind(a,bb,'accepted'),
     db.prepare("UPDATE account_room_invites SET state='declined' WHERE state='pending' AND ((sender=? AND recipient=?) OR (sender=? AND recipient=?))").bind(me,other,other,me)
   ]);
   return json({ok:true});
 }
 if(typeof b.id!=='string'||!/^[a-f0-9]{16}$/.test(b.id)||typeof b.token!=='string')return json({error:'افتح أوضة الأول.'},400);
 const room=await db.prepare('SELECT data,expires FROM rooms WHERE id=? AND expires>?').bind(b.id,now).first();
 if(!room)return json({error:'الأوضة خلصت. افتح أوضة جديدة.'},404);
 const r=JSON.parse(room.data);
 if(r.keys[0]!==b.token||r.accounts?.[0]!==me)return json({error:'صاحب الأوضة بس يقدر يدعي أصحابه.'},403);
 if(r.phase!=='wait')return json({code:'room-invite-started',error:'الماتش بدأ. افتح أوضة جديدة عشان تبعت دعوة.'},409);
 if(r.names.length>=capacity)return json({code:'room-invite-full',error:'الأوضة مليانة. افتح أوضة جديدة عشان تدعي صاحبك.'},409);
 if(r.accounts?.includes(other))return json({code:'room-invite-present',error:'صاحبك موجود في الأوضة دي بالفعل.'},409);
 const inserted=await db.prepare(`INSERT INTO account_room_invites (room_id,recipient,sender,expires)
   SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM account_friends WHERE a=? AND b=? AND state='accepted')
   ON CONFLICT(room_id,recipient) DO NOTHING`).bind(b.id,other,me,Math.min(room.expires,now+1800000),a,bb).run();
 if(!inserted.meta.changes){
   const detail=await db.prepare('SELECT (SELECT state FROM account_friends WHERE a=? AND b=?) AS friendship,i.state AS invitation,i.expires FROM (SELECT 1) seed LEFT JOIN account_room_invites i ON i.room_id=? AND i.recipient=?').bind(a,bb,b.id,other).first();
   if(detail?.invitation==='declined')return json({code:'room-invite-declined',error:'صاحبك رفض دعوة الأوضة دي. تقدر تدعوه في أوضة جديدة.'},409);
   if(detail?.invitation==='accepted')return json({code:'room-invite-accepted',error:'صاحبك قبل دعوة الأوضة دي بالفعل.'},409);
   if(detail?.invitation==='pending'){
     if(detail.expires<=now)return json({code:'room-invite-expired',error:'مدة دعوة الأوضة دي خلصت. افتح أوضة جديدة عشان تبعت له دعوة.'},409);
     return json({code:'room-invite-duplicate',error:'الدعوة اتبعتت للحساب ده في الأوضة دي ومستنية موافقته في «الأصحاب».'},409);
   }
   if(detail?.friendship==='pending')return json({code:'room-invite-friend-pending',error:'طلب الصداقة لسه مستني الموافقة. بعد ما يتقبل تقدر تبعت دعوة لعب.'},409);
   if(detail?.friendship!=='accepted')return json({code:'room-invite-friend-required',error:'الحساب ده مش ضمن أصحابك. ابعت له طلب إضافة الأول.'},409);
   return json({error:'حالة الدعوة اتغيّرت وإنت بتبعتها. حدّث قائمة الأصحاب وحاول تاني.'},409);
 }
 return json({ok:true});
}
