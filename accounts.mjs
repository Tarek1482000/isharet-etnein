import {pbkdf2, timingSafeEqual} from 'node:crypto';

const sessionAge=90*86400;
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
 return db.prepare('SELECT a.username,a.gender FROM account_sessions s JOIN accounts a ON a.username_key=s.username_key WHERE s.token_hash=? AND s.expires>?')
   .bind(await accountHash(token),Date.now()).first();
}
function withAccountCookie(body,value,age){
 const response=json(body);
 response.headers.set('Set-Cookie',accountCookie+'='+value+'; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age='+age);
 return response;
}
async function accountRoute(request,db,pepper){
 if(request.method==='GET')return json({profile:await accountProfile(db,request)});
 if(request.method!=='POST')return json({error:'الطلب غير صالح.'},405);
 if(!ownOrigin(request))return json({error:'الطلب غير صالح.'},403);
 let body;
 try{
   if(Number(request.headers.get('Content-Length'))>2048)return json({error:'الطلب طويل.'},413);
   body=await request.json();
   if(!body||typeof body!=='object')throw new Error();
 }catch{return json({error:'الطلب غير صالح.'},400);}
 if(body.action==='logout'){
   const token=sessionToken(request);
   if(token)await db.prepare('DELETE FROM account_sessions WHERE token_hash=?').bind(await accountHash(token)).run();
   return isPagesRequest(request)?json({profile:null}):withAccountCookie({profile:null},'',0);
 }
 const registering=body.action==='register';
 if(!registering&&body.action!=='login')return json({error:'الطلب غير صالح.'},400);
 const username=typeof body.username==='string'?body.username.trim().normalize('NFKC'):'';
 const password=body.password;
 if(registering&&!/^[A-Za-z0-9_-]{3,22}$/.test(username))return json({error:'اسم المستخدم الجديد لازم يكون من ٣ لـ٢٢ خانة: حروف إنجليزي أو أرقام 0–9، وممكن تستخدم _ أو - من غير مسافات.'},400);
 if(!/^[\p{Script=Arabic}\p{Script=Latin}\p{Nd}_-]{3,22}$/u.test(username))return json({error:'اسم المستخدم من ٣ لـ٢٢ حرف أو رقم، وممكن تستخدم _ أو -.'},400);
 if(typeof password!=='string'||password.length<5||password.length>128)return json({error:'كلمة السر من ٥ لـ١٢٨ خانة.'},400);
 if(registering&&!['male','female','unsure'].includes(body.gender))return json({error:'اختار ذكر أو أنثى أو مش متأكد.'},400);
 if(!pepper)return json({error:'تسجيل الدخول غير متاح مؤقتًا. تقدر تلعب كضيف.'},503);
 const macKey=await accountMacKey(pepper);
 const now=Date.now();
 const bucket=Math.floor(now/900000);
 const limiter=new Uint8Array(await crypto.subtle.sign('HMAC',macKey,accountText.encode('rate:'+bucket+':'+(request.headers.get('CF-Connecting-IP')??'local')))).toHex();
 const count=await db.prepare('INSERT INTO account_limits (id,bucket,attempts) VALUES (?,?,1) ON CONFLICT(id) DO UPDATE SET attempts=attempts+1 WHERE attempts<15 RETURNING attempts').bind(limiter,bucket).first();
 if(!count)return json({error:'محاولات كتير. جرّب تاني بعد شوية.'},429);
 const usernameKey=username.toLowerCase();
 let profile;
 if(registering){
   const salt=hex(16);
   const hash=(await passwordHash(password,salt,macKey)).toString('hex');
   const created=await db.prepare('INSERT INTO accounts (username_key,username,gender,salt,password_hash) VALUES (?,?,?,?,?) ON CONFLICT(username_key) DO NOTHING RETURNING username,gender')
     .bind(usernameKey,username,body.gender,salt,hash).first();
   if(!created)return json({error:'اسم المستخدم مستخدم. اختار اسم تاني أو سجّل دخول.'},409);
   profile=created;
 }else{
   const stored=await db.prepare('SELECT username,gender,salt,password_hash FROM accounts WHERE username_key=?').bind(usernameKey).first();
   const digest=await passwordHash(password,stored?.salt??'00000000000000000000000000000000',macKey);
   if(!stored||!timingSafeEqual(digest,Uint8Array.fromHex(stored.password_hash)))return json({error:'اسم المستخدم أو كلمة السر غلط.'},401);
   profile={username:stored.username,gender:stored.gender};
 }
 const token=hex(32);
 const age=isPagesRequest(request)?8*3600:sessionAge;
 await db.prepare('INSERT INTO account_sessions (token_hash,username_key,expires) VALUES (?,?,?)')
   .bind(await accountHash(token),usernameKey,now+age*1000).run();
 if(isPagesRequest(request))return json({profile,sessionToken:token});
 return withAccountCookie({profile},token,sessionAge);
}
