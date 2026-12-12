import {randomInt} from 'node:crypto';

const emailCodeLife=15*60*1000;
const emailCooldown=60*1000;

function normalizedAccountEmail(value){
 if(typeof value!=='string')return null;
 const email=value.trim().toLowerCase();
 if(email.length>254)return null;
 const [local,domain,...extra]=email.split('@');
 if(!domain||extra.length||local.length>64||!/^[a-z0-9_+!#$%&'*\/=?^`{|}~-]+(?:\.[a-z0-9_+!#$%&'*\/=?^`{|}~-]+)*$/.test(local))return null;
 const label='[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?';
 return new RegExp('^'+label+'(?:\\.'+label+')+$').test(domain)?email:null;
}

function canLinkAccountEmail(env){
 return Boolean(env.ACCOUNT_PASSWORD_PEPPER&&env.BREVO_API_KEY&&normalizedAccountEmail(env.ACCOUNT_EMAIL_FROM));
}

async function accountEmailBody(env,profile,usernameKey){
 const available=canLinkAccountEmail(env);
 if(available&&profile&&usernameKey){
   const record=await env.DB.prepare('SELECT email FROM account_emails WHERE username_key=?').bind(usernameKey).first();
   if(record)profile={...profile,email:record.email};
 }
 return {profile,emailLinkAvailable:available};
}

async function emailCodeHash(macKey,tokenHash,code){
 const tag=await crypto.subtle.sign('HMAC',macKey,accountText.encode('account-email:'+tokenHash+':'+code));
 return new Uint8Array(tag).toHex();
}

async function sendAccountEmailCode(env,email,code,purpose='تأكيد الإيميل'){
 try{
   const sent=await fetch('https://api.brevo.com/v3/smtp/email',{
     method:'POST',signal:AbortSignal.timeout(8000),
     headers:{'api-key':env.BREVO_API_KEY,'Content-Type':'application/json'},
     body:JSON.stringify({
       sender:{email:env.ACCOUNT_EMAIL_FROM.trim(),name:'لمّة لعب'},to:[{email}],
       subject:'كود '+purpose+' في لمّة لعب',
       textContent:'كود '+purpose+' هو '+code+'. الكود صالح لمدة ١٥ دقيقة. لو ما طلبتش الكود، تجاهل الرسالة.'
     })
   });
   return sent.status===201;
 }catch{return false;}
}

async function requestAccountEmailVerification(env,{email,tokenHash,macKey,now,stored}){
 const db=env.DB;
 const current=await db.prepare('SELECT email FROM account_emails WHERE username_key=?').bind(stored.username_key).first();
 if(current?.email===email)return json({error:'ده الإيميل المرتبط بحسابك بالفعل.'},409);

 const code=String(randomInt(1000000)).padStart(6,'0');
 const previousCode=current?String(randomInt(1000000)).padStart(6,'0'):'';
 const codeHash=await emailCodeHash(macKey,tokenHash,code+previousCode);
 const claimed=await db.prepare(`INSERT INTO account_email_checks (username_key,session_hash,password_hash,email,code_hash,attempts,issued_at,expires)
  SELECT a.username_key,s.token_hash,a.password_hash,?,?,0,?,? FROM account_sessions s JOIN accounts a ON a.username_key=s.username_key
  WHERE s.token_hash=? AND s.expires>? AND a.password_hash=?
  ON CONFLICT(username_key) DO UPDATE SET session_hash=excluded.session_hash,password_hash=excluded.password_hash,email=excluded.email,
  code_hash=excluded.code_hash,attempts=0,issued_at=excluded.issued_at,expires=excluded.expires WHERE account_email_checks.issued_at<=?`)
   .bind(email,codeHash,now,now+emailCodeLife,tokenHash,now,stored.password_hash,now-emailCooldown).run();
 if(!claimed.meta.changes)return json({error:'استنى دقيقة قبل ما تطلب كود جديد.',retryAfter:60},429);
 if(!await sendAccountEmailCode(env,email,code)||(current&&!await sendAccountEmailCode(env,current.email,previousCode,'الموافقة على تغيير الإيميل'))){
   // Leave the cooldown in place so provider outages cannot cause unbounded retries.
   await db.prepare('UPDATE account_email_checks SET expires=? WHERE username_key=? AND code_hash=?').bind(now,stored.username_key,codeHash).run();
   return json({error:'كود التأكيد ما اتبعتش. جرّب تاني بعد دقيقة.'},503);
 }
 return json({sent:true,previousEmailConfirmation:Boolean(current)});
}

async function accountEmailRoute(request,env,body){
 const db=env.DB;
 const token=sessionToken(request);
 if(!token)return json({error:'سجّل دخول الأول.'},401);
 if(!canLinkAccountEmail(env))return json({error:'ربط الإيميل مش متاح دلوقتي. جرّب تاني بعد شوية.'},503);
 const tokenHash=await accountHash(token);
 const macKey=await accountMacKey(env.ACCOUNT_PASSWORD_PEPPER);
 const now=Date.now();
 const stored=await db.prepare('SELECT a.username,a.username_key,a.salt,a.password_hash FROM account_sessions s JOIN accounts a ON a.username_key=s.username_key WHERE s.token_hash=? AND s.expires>?').bind(tokenHash,now).first();
 if(!stored)return json({error:'دخولك انتهى. سجّل دخول تاني.'},401);

 if(body.action==='email-request'){
   const email=normalizedAccountEmail(body.email);
   if(!email)return json({error:'اكتب إيميل صحيح.'},400);
   if(!await accountAttempt(db,request,macKey,now,'email'))return accountRetry(now);
   return requestAccountEmailVerification(env,{email,tokenHash,macKey,now,stored});
 }

 if(typeof body.code!=='string'||!/^\d{6}$/.test(body.code))return json({error:'اكتب كود التأكيد المكوّن من ٦ أرقام.'},400);
 const current=await db.prepare('SELECT email FROM account_emails WHERE username_key=?').bind(stored.username_key).first();
 const previousCode=current?body.previousCode:'';
 if(current&&(typeof previousCode!=='string'||!/^\d{6}$/.test(previousCode)))return json({error:'اكتب كود الموافقة اللي اتبعت لإيميلك الحالي.'},400);
 const codeHash=await emailCodeHash(macKey,tokenHash,body.code+previousCode);
 const pending=await db.prepare(`UPDATE account_email_checks SET attempts=attempts+1
  WHERE username_key=? AND session_hash=? AND password_hash=? AND expires>? AND attempts<5 RETURNING code_hash`)
   .bind(stored.username_key,tokenHash,stored.password_hash,now).first();
 if(!pending)return json({error:'الكود انتهى أو المحاولات خلصت. اطلب كود جديد.'},410);
 if(!timingSafeEqual(Uint8Array.fromHex(codeHash),Uint8Array.fromHex(pending.code_hash)))return json({error:'الكود غلط. راجع الإيميل واكتبه تاني.'},400);
 const [linked]=await db.batch([
   db.prepare(`INSERT INTO account_emails (username_key,email,verified_at)
    SELECT c.username_key,c.email,? FROM account_email_checks c JOIN account_sessions s ON s.token_hash=c.session_hash
    JOIN accounts a ON a.username_key=c.username_key
    WHERE c.username_key=? AND c.session_hash=? AND c.code_hash=? AND c.expires>? AND s.expires>? AND a.password_hash=c.password_hash
    AND NOT EXISTS (SELECT 1 FROM account_emails existing WHERE existing.email=c.email AND existing.username_key<>c.username_key)
    ON CONFLICT(username_key) DO UPDATE SET email=excluded.email,verified_at=excluded.verified_at`)
    .bind(now,stored.username_key,tokenHash,codeHash,now,now),
   db.prepare('DELETE FROM account_email_checks WHERE username_key=? AND session_hash=? AND code_hash=?')
    .bind(stored.username_key,tokenHash,codeHash)
 ]);
 if(!linked.meta.changes)return json({error:'الكود اتقفل أو الإيميل مرتبط بحساب تاني. اطلب كود جديد بإيميل متاح.'},409);
 return json(await accountEmailBody(env,publicAccount(await accountProfile(db,request)),stored.username_key));
}

const recoveryMessage='لو الاسم والإيميل متطابقين مع حساب عليه إيميل متأكد، هيوصلك كود خلال شوية.';
const validRecoveryName=value=>typeof value==='string'&&/^[\p{Script=Arabic}\p{Script=Latin}\p{Nd}_-]{3,22}$/u.test(value);
async function accountPasswordReset(request,env,ctx,body){
 if(!canLinkAccountEmail(env))return json({error:'استرجاع كلمة السر مش متاح مؤقتًا.'},503);
 const email=normalizedAccountEmail(body.email);
 const username=typeof body.username==='string'?body.username.trim().normalize('NFKC').toLowerCase():'';
 if(!email||!validRecoveryName(username))return json({error:'اكتب اسم المستخدم والإيميل المرتبط بحسابك.'},400);
 const db=env.DB,now=Date.now(),key=await accountMacKey(env.ACCOUNT_PASSWORD_PEPPER);
 const requesting=body.action==='password-reset-request';
 if(!await accountAttempt(db,request,key,now,requesting?'recovery-send':'recovery-confirm'))return accountRetry(now);
 const getAccount=()=>db.prepare(`SELECT a.username_key,a.password_hash FROM accounts a
  JOIN account_emails e ON e.username_key=a.username_key LEFT JOIN account_renames n ON n.username_key=a.username_key
  WHERE e.email=? AND COALESCE(n.handle,a.username_key)=?`).bind(email,username).first();
 if(requesting){
   const send=async()=>{
     const account=await getAccount();
     if(!account)return;
     const code=String(randomInt(100000000)).padStart(8,'0');
     const hash=await emailCodeHash(key,'password-reset:'+email,code);
     const claimed=await db.prepare(`INSERT INTO account_password_resets (username_key,email,password_hash,code_hash,attempts,issued_at,expires)
      VALUES (?,?,?,?,0,?,?) ON CONFLICT(username_key) DO UPDATE SET email=excluded.email,password_hash=excluded.password_hash,
      code_hash=excluded.code_hash,attempts=0,issued_at=excluded.issued_at,expires=excluded.expires WHERE account_password_resets.issued_at<=?`)
       .bind(account.username_key,email,account.password_hash,hash,now,now+emailCodeLife,now-emailCooldown).run();
     if(claimed.meta.changes&&!await sendAccountEmailCode(env,email,code,'استرجاع كلمة السر')){
       await db.prepare('UPDATE account_password_resets SET expires=? WHERE username_key=? AND code_hash=?').bind(now,account.username_key,hash).run();
     }
   };
   const delivery=send().catch(()=>{});
   if(ctx?.waitUntil)ctx.waitUntil(delivery);
   else await delivery;
   return json({sent:true,message:recoveryMessage});
 }
 if(typeof body.code!=='string'||!/^\d{8}$/.test(body.code)||!validAccountPassword(body.newPassword))return json({error:'اكتب الكود من ٨ أرقام وكلمة سر من ٥ لـ١٢٨ خانة.'},400);
 const invalid=()=>json({error:'الكود غلط أو انتهت صلاحيته. راجع الإيميل أو اطلب كود جديد.'},400);
 const account=await getAccount();
 if(!account)return invalid();
 const pending=await db.prepare(`UPDATE account_password_resets SET attempts=attempts+1
  WHERE username_key=? AND email=? AND password_hash=? AND expires>? AND attempts<5 RETURNING code_hash`)
   .bind(account.username_key,email,account.password_hash,now).first();
 const hash=await emailCodeHash(key,'password-reset:'+email,body.code);
 if(!pending||!timingSafeEqual(Uint8Array.fromHex(hash),Uint8Array.fromHex(pending.code_hash)))return invalid();
 const salt=hex(16),password=(await passwordHash(body.newPassword,salt,key)).toString('hex');
 const [saved]=await db.batch([
   db.prepare(`UPDATE accounts SET salt=?,password_hash=? WHERE username_key=? AND password_hash=?
     AND EXISTS (SELECT 1 FROM account_password_resets WHERE username_key=? AND code_hash=? AND expires>?)
     AND EXISTS (SELECT 1 FROM account_emails WHERE username_key=? AND email=?)`)
     .bind(salt,password,account.username_key,account.password_hash,account.username_key,hash,Date.now(),account.username_key,email),
   db.prepare('DELETE FROM account_sessions WHERE username_key=? AND EXISTS (SELECT 1 FROM accounts WHERE username_key=? AND password_hash=?)')
     .bind(account.username_key,account.username_key,password),
   db.prepare('DELETE FROM account_password_resets WHERE username_key=? AND code_hash=? AND EXISTS (SELECT 1 FROM accounts WHERE username_key=? AND password_hash=?)')
     .bind(account.username_key,hash,account.username_key,password)
 ]);
 return saved.meta.changes?json({reset:true}):invalid();
}
