import {pbkdf2, timingSafeEqual} from 'node:crypto';

const sessionAge=90*86400;
const maxAvatarBytes=70*1024;
const validNewUsername=value=>/^[A-Za-z0-9_-]{3,22}$/.test(value);
const accountCookie='__Host-lamma';
const accountHash=async value=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))).toHex();
const accountText=new TextEncoder();
async function accountMacKey(pepper){
 return crypto.subtle.importKey('raw',accountText.encode(pepper),{name:'HMAC',hash:'SHA-256'},false,['sign']);
}
async function passwordHash(password,salt,key){
 const input=new Uint8Array(await crypto.subtle.sign('HMAC',key,accountText.encode('password:'+password)));
 return new Promise((resolve,reject)=>{
   pbkdf2(input,salt,100000,32,'sha256',(error,digest)=>error?reject(error):resolve(digest));
 });
}
function sessionToken(request){
 if(isPagesRequest(request))return request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
 const token=request.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-lamma=([a-f0-9]{64})(?:;|$)/)?.[1];
 return token;
}
async function accountProfile(db,request){
 const token=sessionToken(request);
 if(!token)return null;
 return db.prepare('SELECT COALESCE(n.name,a.username) AS username,a.username_key,a.gender,v.avatar_id AS avatar FROM account_sessions s JOIN accounts a ON a.username_key=s.username_key LEFT JOIN account_avatars v ON v.username_key=a.username_key LEFT JOIN account_renames n ON n.username_key=a.username_key WHERE s.token_hash=? AND s.expires>?')
   .bind(await accountHash(token),Date.now()).first();
}
function publicAccount(profile){
 if(!profile)return null;
 const {username,gender,avatar}=profile;
 return {username,gender,avatar};
}
async function accountAvatarRoute(request,db){
 const url=new URL(request.url);
 if(request.method==='GET'){
   const id=url.searchParams.get('id');
   if(!/^[a-f0-9]{32}$/.test(id??''))return json({error:'الصورة مش موجودة.'},404);
   const file=await db.prepare('SELECT jpeg FROM account_avatars WHERE avatar_id=?').bind(id).first();
   if(!file)return json({error:'الصورة مش موجودة.'},404);
   return new Response(Uint8Array.from(atob(file.jpeg),char=>char.charCodeAt(0)),{headers:{
     'Content-Type':'image/jpeg','X-Content-Type-Options':'nosniff','Cache-Control':'private, max-age=60'
   }});
 }
 if(!['POST','DELETE'].includes(request.method))return json({error:'الطلب غير صالح.'},405);
 if(request.headers.get('Origin')!==url.origin&&!isPagesRequest(request))return json({error:'افتح اللعبة وحاول تاني.'},403);
 const token=sessionToken(request);
 if(!token||!await accountProfile(db,request))return json({error:'سجّل دخول الأول.'},401);
 const hash=await accountHash(token);
 const now=Date.now();
 if(request.method==='DELETE'){
   await db.prepare('DELETE FROM account_avatars WHERE username_key=(SELECT username_key FROM account_sessions WHERE token_hash=? AND expires>?)').bind(hash,now).run();
   return json({avatar:null});
 }
 if(request.headers.get('Content-Type')!=='image/jpeg')return json({error:'اختار صورة ممكن تتحوّل إلى JPEG.'},415);
 const bytes=await readChatMedia(request,maxAvatarBytes);
 if(!bytes)return json({error:'حجم الصورة كبير. جرّب صورة أصغر.'},413);
 if(!hasMediaSignature(bytes,'image/jpeg')||bytes.at(-2)!==255||bytes.at(-1)!==217)return json({error:'الصورة مش سليمة. اختار صورة تانية.'},400);
 const avatar=hex(16);
 const saved=await db.prepare('INSERT INTO account_avatars (username_key,avatar_id,jpeg) SELECT username_key,?,? FROM account_sessions WHERE token_hash=? AND expires>? ON CONFLICT(username_key) DO UPDATE SET avatar_id=excluded.avatar_id,jpeg=excluded.jpeg')
   .bind(avatar,btoa(Array.from(bytes,byte=>String.fromCharCode(byte)).join('')),hash,now).run();
 return saved.meta.changes?json({avatar}):json({error:'دخولك انتهى. سجّل دخول تاني.'},401);
}
async function roomView(db,r,player){
 const accounts=r.accounts?.filter(Boolean);
 if(!accounts?.length)return {...view(r,player),playerRegistered:r.names.map(()=>false)};
 const {results}=await db.prepare('SELECT a.username_key,v.avatar_id,n.name FROM accounts a LEFT JOIN account_avatars v ON v.username_key=a.username_key LEFT JOIN account_renames n ON n.username_key=a.username_key WHERE a.username_key IN (SELECT value FROM json_each(?))').bind(JSON.stringify(accounts)).all();
 const identities=new Map(results.map(row=>[row.username_key,row]));
 const names=r.names.map((name,seat)=>identities.get(r.accounts[seat])?.name??name);
 return {
   ...view({...r,names},player),
   playerAvatars:names.map((_,seat)=>identities.get(r.accounts[seat])?.avatar_id??null),
   playerRegistered:names.map((_,seat)=>identities.has(r.accounts[seat]))
 };
}
function withAccountCookie(body,value,age){
 const response=json(body);
 response.headers.set('Set-Cookie',accountCookie+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age);
 return response;
}
const accountGenderValues=['male','female','unsure'];
const validAccountPassword=value=>typeof value==='string'&&value.length>=5&&value.length<=128;
const accountRateWindow=60000;
function accountRetry(now){
 const retryAfter=Math.ceil((accountRateWindow-now%accountRateWindow)/1000);
 const response=json({error:'محاولات كتير. استنى لحد ما العداد يخلص.',retryAfter},429);
 response.headers.set('Retry-After',String(retryAfter));
 return response;
}
async function accountAttempt(db,request,macKey,now,scope='login'){
 const bucket=Math.floor(now/accountRateWindow);
 const limiter=new Uint8Array(await crypto.subtle.sign('HMAC',macKey,accountText.encode('rate:'+scope+':'+bucket+':'+(request.headers.get('CF-Connecting-IP')??'local')))).toHex();
 return db.prepare('INSERT INTO account_limits (id,bucket,attempts) VALUES (?,?,1) ON CONFLICT(id) DO UPDATE SET attempts=attempts+1 WHERE attempts<15 RETURNING attempts').bind(limiter,bucket).first();
}
async function renameAccount(request,db,pepper,body,env){
 const profile=await accountProfile(db,request);
 if(!profile)return json({error:'سجّل دخول الأول.'},401);
 const username=typeof body.username==='string'?body.username.trim():'';
 if(!validNewUsername(username))return json({error:'اختار اسم من ٣ لـ٢٢ خانة بحروف إنجليزي أو أرقام أو _ و -.'},400);
 if(username===profile.username)return json({error:'ده اسم المستخدم الحالي. اختار اسم مختلف.'},400);
 if(!pepper)return json({error:'تغيير الاسم مش متاح دلوقتي.'},503);
 const now=Date.now(), macKey=await accountMacKey(pepper);
 if(!await accountAttempt(db,request,macKey,now,'rename'))return accountRetry(now);
 const tokenHash=await accountHash(sessionToken(request));
 const handle=username.toLowerCase();
 const saved=await db.prepare('INSERT INTO account_renames (username_key,handle,name) SELECT a.username_key,?,? FROM account_sessions s JOIN accounts a ON a.username_key=s.username_key LEFT JOIN account_renames n ON n.username_key=a.username_key WHERE s.token_hash=? AND s.expires>? AND COALESCE(n.name,a.username)=? AND NOT EXISTS (SELECT 1 FROM accounts claimed WHERE claimed.username_key=? AND claimed.username_key<>a.username_key) AND NOT EXISTS (SELECT 1 FROM account_renames claimed WHERE claimed.handle=? AND claimed.username_key<>a.username_key) ON CONFLICT(username_key) DO UPDATE SET handle=excluded.handle,name=excluded.name')
   .bind(handle,username,tokenHash,now,profile.username,handle,handle).run();
 if(!saved.meta.changes){
   const current=await accountProfile(db,request);
   if(!current)return json({error:'جلسة الدخول انتهت. سجّل دخول تاني عشان تغيّر اسم المستخدم.',code:'session-ended'},401);
   if(current.username===username)return json(await accountEmailBody(env,publicAccount(current),current.username_key));
   const taken=await db.prepare('SELECT 1 AS taken FROM accounts WHERE username_key=? AND username_key<>? UNION ALL SELECT 1 AS taken FROM account_renames WHERE handle=? AND username_key<>? LIMIT 1')
     .bind(handle,current.username_key,handle,current.username_key).first();
   if(taken)return json({error:'اسم المستخدم ده مستخدم بالفعل. اختار اسم تاني.',code:'username-taken'},409);
   if(current.username!==profile.username)return json({error:'اسم حسابك اتغيّر من جلسة تانية. حدّث الصفحة وجرب تاني.',code:'profile-changed'},409);
   return json({error:'الاسم ما اتحفظش. جرّب تحفظه تاني بعد لحظة.',code:'rename-retry'},409);
 }
 const updated=await accountProfile(db,request);
 return json(await accountEmailBody(env,publicAccount(updated),updated?.username_key));
}
async function updateAccountProfile(request,db,pepper,body,env){
 const token=sessionToken(request);
 if(!token)return json({error:'سجّل دخول الأول عشان تعدّل بياناتك.'},401);
 if(Object.hasOwn(body,'username'))return json({error:'تعديل البيانات من هنا ما بيغيّرش اسم المستخدم.'},400);
 if(!accountGenderValues.includes(body.gender))return json({error:'اختار ذكر أو أنثى أو مش متأكد.'},400);
 const now=Date.now(),tokenHash=await accountHash(token);
 if(body.newPassword===undefined||body.newPassword===''){
   const profile=await db.prepare('UPDATE accounts SET gender=? WHERE username_key=(SELECT username_key FROM account_sessions WHERE token_hash=? AND expires>?) RETURNING username,gender')
     .bind(body.gender,tokenHash,now).first();
   if(!profile)return json({error:'دخولك انتهى. سجّل دخول تاني.'},401);
   const updated=await accountProfile(db,request);
   return json(await accountEmailBody(env,{username:updated?.username??profile.username,gender:profile.gender},updated?.username_key));
 }
 if(!validAccountPassword(body.newPassword)||!validAccountPassword(body.currentPassword))return json({error:'اكتب كلمة السر الحالية والجديدة. كل واحدة من ٥ لـ١٢٨ خانة.'},400);
 if(!pepper)return json({error:'تغيير كلمة السر مش متاح دلوقتي.'},503);
 const macKey=await accountMacKey(pepper);
 if(!await accountAttempt(db,request,macKey,now,'password'))return accountRetry(now);
 const stored=await db.prepare('SELECT a.username,a.username_key,a.salt,a.password_hash FROM account_sessions s JOIN accounts a ON a.username_key=s.username_key WHERE s.token_hash=? AND s.expires>?').bind(tokenHash,now).first();
 if(!stored)return json({error:'دخولك انتهى. سجّل دخول تاني.'},401);
 const current=await passwordHash(body.currentPassword,stored.salt,macKey);
 if(!timingSafeEqual(current,Uint8Array.fromHex(stored.password_hash)))return json({error:'كلمة السر الحالية غلط.'},403);
 const salt=hex(16);
 const hash=(await passwordHash(body.newPassword,salt,macKey)).toString('hex');
 const [changed]=await db.batch([
   db.prepare('UPDATE accounts SET gender=?,salt=?,password_hash=? WHERE username_key=? AND password_hash=? AND EXISTS (SELECT 1 FROM account_sessions WHERE username_key=? AND token_hash=? AND expires>?)')
     .bind(body.gender,salt,hash,stored.username_key,stored.password_hash,stored.username_key,tokenHash,Date.now()),
   db.prepare('DELETE FROM account_sessions WHERE username_key=? AND token_hash<>? AND EXISTS (SELECT 1 FROM accounts WHERE username_key=? AND password_hash=?)')
     .bind(stored.username_key,tokenHash,stored.username_key,hash)
 ]);
 if(!changed.meta.changes)return json({error:'البيانات اتغيّرت أثناء الحفظ. سجّل دخول تاني.'},409);
 const updated=await accountProfile(db,request);
 return json(await accountEmailBody(env,{username:updated?.username??stored.username,gender:body.gender},stored.username_key));
}
async function deleteAccount(request,env,body){
 const db=env.DB,token=sessionToken(request);
 if(!token)return json({error:'سجّل دخول عشان تحذف حسابك.'},401);
 if(body.confirm!==true||!validAccountPassword(body.currentPassword))return json({error:'اكتب كلمة السر الحالية وأكّد إنك عايز تحذف الحساب نهائي.',code:'delete-confirmation'},400);
 if(!env.ACCOUNT_PASSWORD_PEPPER)return json({error:'حذف الحساب مش متاح دلوقتي.',code:'account-unavailable'},503);
 const key=await accountMacKey(env.ACCOUNT_PASSWORD_PEPPER),now=Date.now();
 if(!await accountAttempt(db,request,key,now,'delete'))return accountRetry(now);
 const hash=await accountHash(token);
 const stored=await db.prepare('SELECT a.username,a.username_key,a.salt,a.password_hash FROM account_sessions s JOIN accounts a ON a.username_key=s.username_key WHERE s.token_hash=? AND s.expires>?').bind(hash,now).first();
 if(!stored)return json({error:'جلسة الدخول انتهت. سجّل دخول تاني قبل الحذف.'},401);
 const digest=await passwordHash(body.currentPassword,stored.salt,key);
 if(!timingSafeEqual(digest,Uint8Array.fromHex(stored.password_hash)))return json({error:'كلمة السر الحالية غلط.',code:'wrong-password'},403);
 const id=stored.username_key;
 const [removed]=await db.batch([
  db.prepare('DELETE FROM accounts WHERE username_key=? AND password_hash=? AND EXISTS (SELECT 1 FROM account_sessions WHERE username_key=? AND token_hash=? AND expires>?)')
   .bind(id,stored.password_hash,id,hash,Date.now()),
  db.prepare(`DELETE FROM room_stickers WHERE EXISTS (SELECT 1 FROM rooms r, json_each(r.data,'$.accounts') AS seat
   WHERE r.id=room_stickers.room_id AND seat.value=? AND (seat.key=room_stickers.sender OR seat.key=room_stickers.recipient))
   AND NOT EXISTS (SELECT 1 FROM accounts WHERE username_key=?)`).bind(id,id),
  db.prepare(`DELETE FROM room_media WHERE EXISTS (SELECT 1 FROM rooms r, json_each(r.data,'$.accounts') AS seat
   WHERE r.id=room_media.room_id AND seat.value=? AND seat.key=room_media.sender)
   AND NOT EXISTS (SELECT 1 FROM accounts WHERE username_key=?)`).bind(id,id),
  db.prepare(`DELETE FROM room_push WHERE EXISTS (SELECT 1 FROM rooms r, json_each(r.data,'$.accounts') AS seat
   WHERE r.id=room_push.room_id AND seat.value=? AND seat.key=room_push.player)
   AND NOT EXISTS (SELECT 1 FROM accounts WHERE username_key=?)`).bind(id,id),
  db.prepare(`UPDATE rooms SET version=version+1,data=json_set(data,
   '$.names',json((SELECT json_group_array(CASE WHEN json_extract(rooms.data,'$.accounts['||item.key||']')=? THEN 'حساب محذوف' ELSE item.value END) FROM json_each(rooms.data,'$.names') item)),
   '$.keys',json((SELECT json_group_array(CASE WHEN json_extract(rooms.data,'$.accounts['||item.key||']')=? THEN NULL ELSE item.value END) FROM json_each(rooms.data,'$.keys') item)),
   '$.lastSeen',json((SELECT json_group_array(CASE WHEN json_extract(rooms.data,'$.accounts['||item.key||']')=? THEN NULL ELSE item.value END) FROM json_each(rooms.data,'$.lastSeen') item)),
   '$.accounts',json((SELECT json_group_array(CASE WHEN seat.value=? THEN NULL ELSE seat.value END) FROM json_each(rooms.data,'$.accounts') seat)),
   '$.chat',json((SELECT json_group_array(json(message.value)) FROM json_each(rooms.data,'$.chat') message WHERE NOT EXISTS (
    SELECT 1 FROM json_each(rooms.data,'$.accounts') seat WHERE seat.value=? AND (seat.key=json_extract(message.value,'$.i') OR seat.key=json_extract(message.value,'$.to'))
   ))))
   WHERE EXISTS(SELECT 1 FROM json_each(rooms.data,'$.accounts') seat WHERE seat.value=?)
   AND NOT EXISTS(SELECT 1 FROM accounts WHERE username_key=?)`).bind(id,id,id,id,id,id,id),
  db.prepare(`UPDATE admin_audit SET actor=CASE WHEN actor=? THEN 'حساب محذوف' ELSE actor END,target=CASE WHEN target=? THEN 'حساب محذوف' ELSE target END
   WHERE (actor=? OR target=?) AND NOT EXISTS (SELECT 1 FROM accounts WHERE username_key=?)`).bind(id,id,id,id,id)
 ]);
 if(!removed.meta.changes)return json({error:'الجلسة أو كلمة السر اتغيّرت أثناء الطلب. سجّل دخول تاني قبل الحذف.',code:'session-changed'},409);
 const result={profile:null,deleted:true};
 return isPagesRequest(request)?json(result):withAccountCookie(result,'',0);
}
async function accountRoute(request,env,ctx){
 const {DB:db,ACCOUNT_PASSWORD_PEPPER:pepper}=env;
 if(request.method==='GET'){
   const owner=await accountProfile(db,request);
   return json(await accountEmailBody(env,publicAccount(owner),owner?.username_key));
 }
 if(request.method!=='POST')return json({error:'الطلب غير صالح.'},405);
 if(!ownOrigin(request))return json({error:'الطلب غير صالح.'},403);
 let body;
 try{
   if(Number(request.headers.get('Content-Length'))>2048)return json({error:'الطلب طويل.'},413);
   body=await request.json();
   if(!body||typeof body!=='object')throw new Error();
 }catch{return json({error:'الطلب غير صالح.'},400);}
 if(body.action==='account-delete')return deleteAccount(request,env,body);
 if(body.action==='profile-rename')return renameAccount(request,db,pepper,body,env);
 if(body.action==='profile-edit')return updateAccountProfile(request,db,pepper,body,env);
 if(body.action==='password-reset-request'||body.action==='password-reset-confirm')return accountPasswordReset(request,env,ctx,body);
 if(body.action==='email-request'||body.action==='email-confirm')return accountEmailRoute(request,env,body);
 if(body.action==='logout'){
   const token=sessionToken(request);
   if(token)await db.prepare('DELETE FROM account_sessions WHERE token_hash=?').bind(await accountHash(token)).run();
   return isPagesRequest(request)?json({profile:null}):withAccountCookie({profile:null},'',0);
 }
 const registering=body.action==='register';
 if(!registering&&body.action!=='login')return json({error:'الطلب غير صالح.'},400);
 const username=typeof body.username==='string'?body.username.trim().normalize('NFKC'):'';
 const password=body.password;
 const needsSignupEmail=registering&&canLinkAccountEmail(env);
 const signupEmail=needsSignupEmail?normalizedAccountEmail(body.email):null;
 if(needsSignupEmail&&!signupEmail){
   return json({error:'اكتب إيميل صحيح عشان نبعت لك كود تأكيد الحساب.',code:'signup-email-invalid'},400);
 }
 if(registering&&!validNewUsername(username))return json({error:'اسم المستخدم الجديد لازم يكون من ٣ لـ٢٢ خانة: حروف إنجليزي أو أرقام 0–9، وممكن تستخدم _ أو - من غير مسافات.'},400);
 if(!/^[\p{Script=Arabic}\p{Script=Latin}\p{Nd}_-]{3,22}$/u.test(username))return json({error:'اسم المستخدم من ٣ لـ٢٢ حرف أو رقم، وممكن تستخدم _ أو -.'},400);
 if(!validAccountPassword(password))return json({error:'كلمة السر من ٥ لـ١٢٨ خانة.'},400);
 if(registering&&!accountGenderValues.includes(body.gender))return json({error:'اختار ذكر أو أنثى أو مش متأكد.'},400);
 if(!pepper)return json({error:'تسجيل الدخول غير متاح مؤقتًا. تقدر تلعب كضيف.'},503);
 const macKey=await accountMacKey(pepper);
 const now=Date.now();
 const count=await accountAttempt(db,request,macKey,now);
 if(!count)return accountRetry(now);
 const handle=username.toLowerCase();
 let usernameKey=handle;
 let profile,verifiedHash;
 if(registering){
   const salt=hex(16);
   const hash=(await passwordHash(password,salt,macKey)).toString('hex');
   const created=await db.prepare('INSERT INTO accounts (username_key,username,gender,salt,password_hash) SELECT ?,?,?,?,? WHERE NOT EXISTS (SELECT 1 FROM account_renames WHERE handle=?) ON CONFLICT(username_key) DO NOTHING RETURNING username,gender')
     .bind(usernameKey,username,body.gender,salt,hash,handle).first();
   if(!created)return json({error:'اسم المستخدم مستخدم. اختار اسم تاني أو سجّل دخول.'},409);
   profile=created;
   verifiedHash=hash;
 }else{
   const stored=await db.prepare('SELECT a.username_key,COALESCE(n.name,a.username) AS username,a.gender,a.salt,a.password_hash FROM accounts a LEFT JOIN account_renames n ON n.username_key=a.username_key WHERE a.username_key=COALESCE((SELECT username_key FROM account_renames WHERE handle=?),?) AND (n.handle IS NULL OR n.handle=?)').bind(handle,handle,handle).first();
   const digest=await passwordHash(password,stored?.salt??'00000000000000000000000000000000',macKey);
   if(!stored||!timingSafeEqual(digest,Uint8Array.fromHex(stored.password_hash)))return json({error:'اسم المستخدم أو كلمة السر غلط.'},401);
   usernameKey=stored.username_key;
   const photo=await db.prepare('SELECT avatar_id FROM account_avatars WHERE username_key=?').bind(usernameKey).first();
   profile={username:stored.username,gender:stored.gender,avatar:photo?.avatar_id??null};
   verifiedHash=stored.password_hash;
 }
 const token=hex(32);
 const age=isPagesRequest(request)?8*3600:sessionAge;
 const tokenHash=await accountHash(token);
 const session=await db.prepare('INSERT INTO account_sessions (token_hash,username_key,expires) SELECT ?,username_key,? FROM accounts WHERE username_key=? AND password_hash=?')
   .bind(tokenHash,now+age*1000,usernameKey,verifiedHash).run();
 if(!session.meta.changes)return json({error:'كلمة السر اتغيّرت. سجّل دخول تاني.'},409);
 const result=await accountEmailBody(env,profile,usernameKey);
 if(signupEmail){
   let sent=false;
   try{
     const attempt=await requestAccountEmailVerification(env,{email:signupEmail,tokenHash,macKey,now,stored:{
       username_key:usernameKey,password_hash:verifiedHash
     }});
     sent=attempt.ok;
   }catch{}
   result.signupEmailVerification={email:signupEmail,sent};
 }
 if(isPagesRequest(request))return json({...result,sessionToken:token});
 return withAccountCookie(result,token,sessionAge);
}
