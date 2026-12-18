import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import vm from 'node:vm';
import {localWorkerFetch,grantTestAdmin} from './local-worker.mjs';
const origin='https://tarek1482000.github.io',api='https://worker.test';
test('Pages artifact is static, uses correct repository base, and excludes server secrets and code',()=>{
 const home=readFileSync(new URL('../dist/pages/index.html',import.meta.url),'utf8');
 const arcade=readFileSync(new URL('../dist/pages/arcade/index.html',import.meta.url),'utf8');
 const sw=readFileSync(new URL('../dist/pages/sw.js',import.meta.url),'utf8');
 const manifest=JSON.parse(readFileSync(new URL('../dist/pages/manifest.webmanifest',import.meta.url),'utf8'));
 assert.match(home,/const pagesApiOrigin="https:\/\/isharet-etnein\.tarekahmed0128\.workers\.dev"/);
 assert.match(home,/href="\/isharet-etnein\/arcade\/"/);
 assert.match(arcade,/from '\/isharet-etnein\/arcade\.mjs'/);
 assert.match(sw,/\/isharet-etnein\/arcade\//);
 assert.equal(manifest.scope,'/isharet-etnein/');
 assert.ok(!readdirSync(new URL('../dist/pages/',import.meta.url)).includes('server'));
 assert.doesNotMatch(home,/SUPABASE_SERVER_KEY|lamma_db_batch|ACCOUNT_PASSWORD_PEPPER/);
});
test('All static D1 statements have a closed Postgres operation mapping',()=>{
 const src=readFileSync(new URL('../supabase-queries.mjs',import.meta.url),'utf8');
 const {supabaseOperation,supabaseQueries}=vm.runInNewContext(src+'\n;({supabaseOperation,supabaseQueries})');
 for(const file of ['accounts.mjs','account-email.mjs','admin.mjs','chat-media.mjs','game.mjs','push.mjs','social.mjs','web-topics.mjs']){
   const code=readFileSync(new URL('../'+file,import.meta.url),'utf8');
   for(const match of code.matchAll(/\.prepare\(\s*([`'\"])([\s\S]*?)\1/g)){
     const sql=match[2];if(sql.endsWith(' IN ('))continue;
     assert.doesNotThrow(()=>supabaseOperation(sql,Array((sql.match(/\?/g)||[]).length).fill(null)),file+': '+sql);
   }
 }
 assert.equal(supabaseQueries.length,90);
 assert.equal(supabaseOperation('SELECT page_id,title,deck FROM web_topics WHERE page_id IN (?,?,?)',[1,2,3]).id,'topics_list');
 assert.throws(()=>supabaseOperation('SELECT * FROM accounts',[]));
});
test('Supabase adapter is opt-in, fails closed, and sends only operation IDs with bound values',async()=>{
 const queries=readFileSync(new URL('../supabase-queries.mjs',import.meta.url),'utf8');
 const adapter=readFileSync(new URL('../supabase-db.mjs',import.meta.url),'utf8');
 let captured;
 const databaseEnv=vm.runInNewContext(queries+'\n'+adapter+'\n;databaseEnv',{URL,AbortSignal,fetch:async(url,options)=>{
   captured={url:String(url),body:JSON.parse(options.body),headers:options.headers};
   return Response.json([{results:[{version:7}],meta:{changes:1}}]);
 }});
 const legacy={DB:{original:true}};assert.equal(databaseEnv(legacy),legacy);
 assert.throws(()=>databaseEnv({DB_PROVIDER:'supabase',DB:legacy.DB}));
 const env=databaseEnv({DB_PROVIDER:'supabase',SUPABASE_URL:'https://testproject.supabase.co',SUPABASE_SERVER_KEY:'sb_secret_test-only'});
 const row=await env.DB.prepare('SELECT data,version FROM rooms WHERE id=? AND expires>=?').bind('qa-room',123).first();
 assert.equal(row.version,7);assert.equal(captured.url,'https://testproject.supabase.co/rest/v1/rpc/lamma_db_batch');
 assert.deepEqual(captured.body,{operations:[{id:'room',args:['qa-room',123]}]});
 assert.equal(captured.headers.apikey,'sb_secret_test-only');
});
test('Pages CORS preflight allows the configured origin only, not cross-origin cookies',async()=>{
 const good=await fetch(api+'/api',{method:'OPTIONS',headers:{Origin:origin}});
 assert.equal(good.status,204);assert.equal(good.headers.get('access-control-allow-origin'),origin);
 assert.equal(good.headers.get('access-control-allow-credentials'),null);
 const bad=await fetch(api+'/api',{method:'OPTIONS',headers:{Origin:'https://other.invalid'}});
 assert.equal(bad.headers.get('access-control-allow-origin'),null);
});
test('Pages login uses an in-memory bearer session and leaves legacy cookie login unchanged',async()=>{
 const username='pages-'+crypto.randomUUID().slice(0,8);
 const req=(body,token)=>fetch(api+'/account',{method:body?'POST':'GET',headers:{Origin:origin,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const payload={action:'register',username,gender:'unsure'};
 const arabic=await req({...payload,username:'طارق',password:'aB123'});
 assert.equal(arabic.status,400);
 assert.match((await arabic.json()).error,/حروف إنجليزي/);
 assert.equal((await req({...payload,password:'aB12'})).status,400);
 const registered=await req({...payload,password:'aB123'});
 assert.equal(registered.status,200);assert.equal(registered.headers.get('set-cookie'),null);
 const result=await registered.json();assert.match(result.sessionToken,/^[a-f0-9]{64}$/);assert.equal(result.profile.username,username);
 assert.equal((await(await req(null,result.sessionToken)).json()).profile.username,username);
 assert.equal((await(await req()).json()).profile,null);
 assert.equal((await req({action:'logout'},result.sessionToken)).status,200);
 assert.equal((await(await req(null,result.sessionToken)).json()).profile,null);
 assert.equal((await req({action:'login',username,password:'aB123'})).status,200);
});
test('Account edits authorize the current profile and password changes revoke the other session',async()=>{
 const username='edit-'+crypto.randomUUID().slice(0,8);
 const req=(body,token)=>fetch(api+'/account',{method:body?'POST':'GET',headers:{Origin:origin,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
 const make=await req({action:'register',username,password:'first5',gender:'unsure'});
 assert.equal(make.status,200);
 const session=(await make.json()).sessionToken;
 const second=(await(await req({action:'login',username,password:'first5'})).json()).sessionToken;
 assert.match(second,/^[a-f0-9]{64}$/);
 const edit={action:'profile-edit',gender:'female'};
 assert.equal((await req(edit)).status,401);
 assert.equal((await req({...edit,username:'some-other-user'},session)).status,400);
 const updated=await req(edit,session);
 assert.equal(updated.status,200);
 assert.deepEqual((await updated.json()).profile,{username,gender:'female'});
 assert.equal((await req({...edit,currentPassword:'wrong5',newPassword:'newer5'},session)).status,403);
 assert.equal((await req({...edit,currentPassword:'first5',newPassword:'newer5'},session)).status,200);
 assert.equal((await(await req(null,second)).json()).profile,null);
 assert.equal((await(await req(null,session)).json()).profile.username,username);
 assert.equal((await req({action:'login',username,password:'first5'})).status,401);
 assert.equal((await req({action:'login',username,password:'newer5'})).status,200);
});

test('Profile avatars and last activity are shown only to the right audiences',async()=>{
 const create=async name=>{
   const username=name+'-'+crypto.randomUUID().slice(0,8);
   const response=await fetch(api+'/account',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},
     body:JSON.stringify({action:'register',username,password:'avatar-qa-only',gender:'unsure'})});
   assert.equal(response.status,200);
   const {sessionToken}=await response.json();
   const authorization={Origin:origin,Authorization:'Bearer '+sessionToken};
   return {username,authorization,action:async(action,extra={})=>{
     const response=await fetch(api+'/api',{method:'POST',headers:{...authorization,'Content-Type':'application/json'},
       body:JSON.stringify({action,...extra})});
     assert.equal(response.status,200);
     return response.json();
   }};
 };
 const alice=await create('photo'), bob=await create('friend');
 const jpeg=new Uint8Array([255,216,255,224,0,2,255,217]);
 const upload=(headers,body=jpeg)=>fetch(api+'/account/avatar',{method:'POST',headers:{...headers,'Content-Type':'image/jpeg'},body});
 assert.equal((await upload({Origin:origin})).status,401);
 assert.equal((await upload({...alice.authorization,Origin:'https://example.invalid'})).status,403);
 assert.equal((await upload(alice.authorization,new Uint8Array(72*1024))).status,413);
 assert.equal((await upload(alice.authorization,new Uint8Array([1,2,3]))).status,400);
 const saved=await upload(alice.authorization);
 assert.equal(saved.status,200);
 const {avatar}=await saved.json();
 assert.match(avatar,/^[a-f0-9]{32}$/);
 const url=api+'/account/avatar?id='+avatar;
 const image=await fetch(url);
 assert.equal(image.headers.get('Content-Type'),'image/jpeg');
 assert.deepEqual(new Uint8Array(await image.arrayBuffer()),jpeg);
 const profile=await fetch(api+'/account',{headers:alice.authorization});
 assert.equal((await profile.json()).profile.avatar,avatar);
 await alice.action('social-list');
 await alice.action('friend-request',{username:bob.username});
 const [pending]=(await bob.action('social-list')).contacts;
 assert.equal(pending.avatar,undefined);
 assert.equal(pending.lastSeenMs,undefined);
 await bob.action('friend-accept',{username:alice.username});
 const [online]=(await bob.action('social-list')).contacts;
 assert.equal(online.presence,'online');
 assert.equal(online.avatar,avatar);
 assert.equal(online.seen,undefined);
 const room=await alice.action('create',{mode:'code',name:'unused'});
 const guest=await fetch(api+'/api',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({action:'join',id:room.id,code:room.state.inviteCode,name:alice.username})});
 const guestState=(await guest.json()).state;
 assert.deepEqual(guestState.playerAvatars,[avatar,null]);
 assert.deepEqual(guestState.playerRegistered,[true,false],'A guest using the same display name does not represent the account');
 const actualNow=Date.now;
 try{
   Date.now=()=>actualNow()+95000;
   const [offline]=(await bob.action('social-list')).contacts;
   assert.equal(offline.presence,'offline');
   assert.ok(offline.lastSeenMs>=95000);
 }finally{Date.now=actualNow;}
 assert.equal((await fetch(api+'/account/avatar',{method:'DELETE',headers:alice.authorization})).status,200);
 assert.equal((await fetch(url)).status,404);
 const state=await alice.action('state',{id:room.id,token:room.token});
 assert.deepEqual(state.state.playerAvatars,[null,null]);
});

test('Legacy username changes reserve the new login and keep friendships and sessions',async()=>{
 const {seedLegacyAccount}=await import('./local-worker.mjs');
 const fixture='seed-'+crypto.randomUUID().slice(0,8);
 const legacy='لاعب'+crypto.getRandomValues(new Uint16Array(1))[0];
 const next='Player_'+crypto.randomUUID().slice(0,8);
 const password='rename-qa-only';
 async function send(path,data,token,status=200){
   const headers={Origin:origin,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.91',...(token?{Authorization:'Bearer '+token}:{})};
   const response=await fetch(api+path,{method:data?'POST':'GET',headers,body:data?JSON.stringify(data):undefined});
   const result=await response.json();
   assert.equal(response.status,status,JSON.stringify(result));
   return result;
 }
 const contact=await send('/account',{action:'register',username:fixture,password,gender:'unsure'});
 seedLegacyAccount(legacy,fixture);
 const {sessionToken:oldSession}=await send('/account',{action:'login',username:legacy,password});
 await send('/api',{action:'create',mode:'code'},oldSession,409);
 await send('/api',{action:'friend-request',username:fixture},oldSession);
 await send('/api',{action:'friend-accept',username:legacy},contact.sessionToken);
 assert.equal((await send('/account',{action:'profile-rename',username:fixture},oldSession,409)).code,'username-taken');
 await send('/account',{action:'profile-rename',username:next},'f'.repeat(64),401);
 const changed=await send('/account',{action:'profile-rename',username:next},oldSession);
 assert.equal(changed.profile.username,next);
 assert.equal(changed.profile.username_key,undefined);
 assert.equal((await send('/account',null,oldSession)).profile.username,next);
 await send('/account',{action:'login',username:legacy,password},null,401);
 await send('/account',{action:'register',username:next.toLowerCase(),password,gender:'unsure'},null,409);
 const fresh=await send('/account',{action:'login',username:next.toUpperCase(),password});
 assert.equal(fresh.profile.username,next);
 assert.equal((await send('/api',{action:'social-list'},contact.sessionToken)).contacts[0].username,next);
 const room=await send('/api',{action:'create',mode:'code'},fresh.sessionToken);
 const stranger='stranger_'+crypto.randomUUID().slice(0,7);
 await send('/account',{action:'register',username:stranger,password,gender:'unsure'});
 const inviteStranger={action:'room-invite',username:stranger,id:room.id,token:room.token};
 assert.equal((await send('/api',inviteStranger,fresh.sessionToken,409)).code,'room-invite-friend-required');
 await send('/api',{action:'friend-request',username:stranger},fresh.sessionToken);
 assert.equal((await send('/api',inviteStranger,fresh.sessionToken,409)).code,'room-invite-friend-pending');
 const inviteBody={action:'room-invite',username:fixture,id:room.id,token:room.token};
 await send('/api',inviteBody,fresh.sessionToken);
 const duplicate=await send('/api',inviteBody,fresh.sessionToken,409);
 assert.equal(duplicate.code,'room-invite-duplicate');
 assert.match(duplicate.error,/مستنية موافقته/);
 assert.equal((await send('/api',{action:'social-list'},contact.sessionToken)).invites[0].username,next);
 const joined=await send('/api',{action:'join',id:room.id,direct:true},contact.sessionToken);
 assert.deepEqual(joined.state.names,[next,fixture]);
 assert.deepEqual(joined.state.playerRegistered,[true,true]);
 const updated='Player_'+crypto.randomUUID().slice(0,8);
 const renamedAgain=await send('/account',{action:'profile-rename',username:updated,currentPassword:password},fresh.sessionToken);
 assert.equal(renamedAgain.profile.username,updated);
 await send('/account',{action:'login',username:next,password},null,401);
 assert.equal((await send('/account',{action:'login',username:updated,password})).profile.username,updated);
 assert.equal((await send('/api',{action:'social-list'},contact.sessionToken)).contacts[0].username,updated);
 const currentRoom=await send('/api',{action:'state',id:room.id,token:joined.token},contact.sessionToken);
 assert.deepEqual(currentRoom.state.names,[updated,fixture]);
 const existingOwner=await send('/account',{action:'profile-rename',username:'Updated_'+crypto.randomUUID().slice(0,8),currentPassword:password},contact.sessionToken);
 assert.match(existingOwner.profile.username,/^Updated_/);
});

test('Email linking requires an active session and confirms both mailboxes before replacement',async()=>{
 const bindings={BREVO_API_KEY:'test-mail-credential',ACCOUNT_EMAIL_FROM:'sender@example.test'};
 const realFetch=globalThis.fetch;
 const realNow=Date.now;
 let now=realNow(),deliveries=[],serviceReply=201;
 Date.now=()=>now;
 globalThis.fetch=async(url,options)=>{
   if(String(url)!=='https://api.brevo.com/v3/smtp/email')return realFetch(url,options);
   assert.equal(options.headers['api-key'],bindings.BREVO_API_KEY);
   const message=JSON.parse(options.body);
   assert.equal(message.sender.email,bindings.ACCOUNT_EMAIL_FROM);
   deliveries.push({email:message.to[0].email,code:message.textContent.match(/\b\d{6}\b/)[0]});
   return new Response(null,{status:serviceReply});
 };
 const req=(body,token,configured=true)=>localWorkerFetch(api+'/account',{
   method:body?'POST':'GET',headers:{Origin:origin,'CF-Connecting-IP':'192.0.2.51',
   'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
   ...(body?{body:JSON.stringify(body)}:{})
 },configured?bindings:{});
 const password='email-test-5';
 const setup=async username=>{
   const response=await req({action:'register',username,password,gender:'unsure'},null,false);
   assert.equal(response.status,200);
   return (await response.json()).sessionToken;
 };
 const requestCode=(token,email)=>req({action:'email-request',email},token);
 const confirmCode=(token,code,previousCode)=>req({action:'email-confirm',code,previousCode},token);
 try{
   const owner=await setup('email-owner');
   const other=await setup('email-other');
   assert.deepEqual(await (await req(null,null,false)).json(),{profile:null,emailLinkAvailable:false});
   assert.equal((await req({action:'email-request',email:'owner@example.test',currentPassword:password},owner,false)).status,503);
   assert.equal((await requestCode(null,'owner@example.test')).status,401);
   assert.equal((await requestCode(owner,'owner@bad_domain')).status,400);
   assert.equal(deliveries.length,0);

   const sent=await requestCode(owner,' Owner@EXAMPLE.test ');
   assert.equal(sent.status,200);
   assert.deepEqual(await sent.json(),{sent:true,previousEmailConfirmation:false});
   assert.equal(deliveries.at(-1).email,'owner@example.test');
   const code=deliveries.at(-1).code;
   assert.equal((await requestCode(owner,'another@example.test')).status,429);
   const anonymous=await (await req()).json();
   assert.equal(anonymous.profile,null);
   assert.equal((await (await req(null,owner)).json()).profile.email,undefined);
   assert.equal((await confirmCode(other,code)).status,410);
   assert.equal((await confirmCode(owner,code==='000000'?'000001':'000000')).status,400);
   assert.equal((await (await confirmCode(owner,code)).json()).profile.email,'owner@example.test');
   assert.equal((await confirmCode(owner,code,'123456')).status,410);
   assert.equal((await (await req({action:'profile-edit',gender:'male'},owner)).json()).profile.email,'owner@example.test');

   assert.equal((await requestCode(other,'owner@example.test')).status,200);
   assert.equal((await confirmCode(other,deliveries.at(-1).code)).status,409);
   assert.equal((await (await req(null,other)).json()).profile.email,undefined);

   serviceReply=429;
   assert.equal((await requestCode(owner,'next@example.test')).status,503);
   assert.equal((await confirmCode(owner,deliveries.at(-1).code,'123456')).status,410);
   assert.equal((await (await req(null,owner)).json()).profile.email,'owner@example.test');

   serviceReply=201;
   now+=16*60*1000;
   assert.equal((await requestCode(owner,'next@example.test')).status,200);
   const newCode=deliveries.at(-2).code, previousCode=deliveries.at(-1).code;
   assert.equal(deliveries.at(-1).email,'owner@example.test');
   assert.equal((await confirmCode(owner,newCode)).status,400);
   assert.equal((await (await req(null,owner)).json()).profile.email,'owner@example.test');
   assert.equal((await (await confirmCode(owner,newCode,previousCode)).json()).profile.email,'next@example.test');
   assert.equal((await (await req(null,owner)).json()).profile.email,'next@example.test');
   assert.equal((await requestCode(other,'proof@example.test')).status,200);
   const challenge=deliveries.at(-1).code;
   for(let attempt=0;attempt<5;attempt++){
     assert.equal((await confirmCode(other,challenge==='000000'?'000001':'000000')).status,400);
   }
   assert.equal((await confirmCode(other,challenge)).status,410);
   now+=16*60*1000;
   assert.equal((await requestCode(other,'proof@example.test')).status,200);
   const expired=deliveries.at(-1).code;
   now+=16*60*1000;
   assert.equal((await confirmCode(other,expired)).status,410);
   assert.equal((await (await req(null,other)).json()).profile.email,undefined);
 }finally{
   Date.now=realNow;
   globalThis.fetch=realFetch;
 }
});

test('Password recovery sends only to the linked mailbox, consumes the code, and revokes existing sessions',async()=>{
 const bindings={BREVO_API_KEY:'test-credential',ACCOUNT_EMAIL_FROM:'sender@example.test'};
 const fetchBefore=globalThis.fetch;
 let out=[];
 globalThis.fetch=async(url,init)=>{
   assert.equal(String(url),'https://api.brevo.com/v3/smtp/email');
   out.push(JSON.parse(init.body));
   return new Response(null,{status:201});
 };
 const req=(body,token)=>localWorkerFetch(api+'/account',{
   method:body?'POST':'GET',headers:{Origin:origin,'CF-Connecting-IP':'192.0.2.52','Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
   ...(body?{body:JSON.stringify(body)}:{})
 },bindings);
 const username='recover-test',email='recovery@example.test',password='known-from-registration',newPassword='chosen-after-recovery';
 try{
   const registered=await req({action:'register',username,password,gender:'unsure',email});
   const {sessionToken}=await registered.json();
   const request={action:'password-reset-request',username,email};
   const invisible=await req(request);
   assert.equal(invisible.status,200);
   const reply=await invisible.json();
   assert.equal(out.length,1);
   assert.equal((await req({action:'email-confirm',code:out[0].textContent.match(/\b\d{6}\b/)[0]},sessionToken)).status,200);
   assert.deepEqual(await (await req({...request,email:'different@example.test'})).json(),reply);
   assert.equal(out.length,1);
   assert.deepEqual(await (await req(request)).json(),reply);
   assert.deepEqual(await (await req(request)).json(),reply);
   assert.equal(out.length,2);
   const code=out[1].textContent.match(/\b\d{8}\b/)[0];
   const confirm={action:'password-reset-confirm',username,email,code,newPassword};
   assert.equal((await req({...confirm,code:code==='00000000'?'00000001':'00000000'})).status,400);
   assert.equal((await req(confirm)).status,200);
   assert.equal((await req(confirm)).status,400);
   assert.equal((await (await req(null,sessionToken)).json()).profile,null);
   assert.equal((await req({action:'login',username,password})).status,401);
   assert.equal((await req({action:'login',username,password:newPassword})).status,200);
 }finally{globalThis.fetch=fetchBefore;}
});

test('Login rate limit expires at the next minute and reports the remaining seconds',async()=>{
 const originalNow=Date.now;
 let now=Math.floor(originalNow()/60000)*60000+3500;
 Date.now=()=>now;
 const attempt=()=>localWorkerFetch(api+'/account',{
   method:'POST',headers:{Origin:origin,'CF-Connecting-IP':'192.0.2.53','Content-Type':'application/json'},
   body:JSON.stringify({action:'login',username:'not-registered',password:'bad-guess'})
 });
 try{
   for(let i=0;i<15;i++)assert.equal((await attempt()).status,401);
   const limited=await attempt();
   assert.equal(limited.status,429);
   assert.equal(limited.headers.get('Retry-After'),'57');
   assert.equal((await limited.json()).retryAfter,57);
   now+=57000;
   assert.equal((await attempt()).status,401);
 }finally{Date.now=originalNow;}
});

test('Online super admin requires a verified fresh owner session and audits management',async()=>{
 const home='https://worker.test';
 const password='admin-fixture-secret';
 const req=(path,body,{cookie,authorization,source}={})=>localWorkerFetch(home+path,{
   method:body?'POST':'GET',headers:{...(cookie?{Cookie:cookie}:{}),...(authorization?{Authorization:authorization}:{}),
     ...(body?{'Content-Type':'application/json',Origin:source??home}:{})},
   ...(body?{body:JSON.stringify(body)}:{})
 });
 const register=async username=>{
   const response=await req('/account',{action:'register',username,password,gender:'unsure'});
   assert.equal(response.status,200);
   return response.headers.get('Set-Cookie').split(';')[0];
 };
 const old=await register('online-admin-test');
 const player=await register('online-player-test');
 grantTestAdmin('online-admin-test','admin-panel@example.test',Date.now());
 assert.equal((await req('/admin')).status,303);
 assert.equal((await req('/admin/state',null,{cookie:old})).status,403);
 assert.equal((await req('/admin/state',null,{cookie:player})).status,403);
 assert.equal((await req('/admin/state',null,{authorization:'Bearer '+ '0'.repeat(64)})).status,403);
 await new Promise(resolve=>setTimeout(resolve,3));
 const login=await req('/account',{action:'login',username:'online-admin-test',password});
 assert.equal(login.status,200);
 const cookie=login.headers.get('Set-Cookie').split(';')[0];
 const page=await req('/admin',null,{cookie});
 assert.equal(page.status,200);
 assert.match(await page.text(),/حسابات وأوض الموقع الأونلاين/);
 const state=await req('/admin/state?q=online-player-test',null,{cookie});
 assert.equal(state.status,200);
 const details=(await state.json()).accounts[0];
 assert.equal(details.name,'online-player-test');
 assert.equal(details.password_hash,undefined);
 assert.equal(details.email,undefined);
 assert.equal((await req('/admin/action',{action:'revoke',id:'online-player-test'},{cookie,source:'https://wrong.test'})).status,403);
 assert.equal((await req('/admin/action',{action:'revoke',id:'online-player-test'},{cookie:player})).status,403);
 assert.equal((await req('/admin/action',{action:'gender',id:'online-player-test',gender:'female'},{cookie})).status,200);
 assert.equal((await req('/admin/action',{action:'revoke',id:'online-player-test'},{cookie})).status,200);
 const audit=await (await req('/admin/state?q=online-player-test',null,{cookie})).json();
 assert.equal(audit.accounts[0].gender,'female');
 assert.equal(Boolean(audit.accounts[0].active),false);
 assert.equal(audit.audit[0].actor,'online-admin-test');
 assert.equal(audit.audit[0].action,'revoke');
});

test('Signed-in players must confirm an email before playing when email delivery is configured',async()=>{
 const bindings={BREVO_API_KEY:'fixture-mailer',ACCOUNT_EMAIL_FROM:'sender@example.test'};
 const req=(path,body,token,env=bindings)=>localWorkerFetch(api+path,{method:'POST',headers:{Origin:origin,'CF-Connecting-IP':'192.0.2.61',
  'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)},env);
 const account=await req('/account',{action:'register',username:'email-gate-test',password:'safe-fixture',gender:'unsure'},null,{});
 const {sessionToken}=await account.json();
 const create={action:'create',name:'Guest name',mode:'xo',rounds:3};
 const refused=await req('/api',create,sessionToken);
 assert.equal(refused.status,403);
 assert.equal((await refused.json()).emailRequired,true);
 assert.equal((await req('/api',create)).status,200);
 grantTestAdmin('email-gate-test','test-verified@example.test',Date.now());
 assert.equal((await req('/api',create,sessionToken)).status,200);
});

test('Online signup requires an email, sends one code automatically, and keeps it unverified until confirmed',async()=>{
 const bindings={BREVO_API_KEY:'fixture-mailer',ACCOUNT_EMAIL_FROM:'sender@example.test'};
 const normalFetch=globalThis.fetch;
 const deliveries=[];
 let providerStatus=201;
 globalThis.fetch=async(url,options)=>{
   assert.equal(String(url),'https://api.brevo.com/v3/smtp/email');
   const data=JSON.parse(options.body);
   deliveries.push({email:data.to[0].email,code:data.textContent.match(/\b\d{6}\b/)[0]});
   return new Response(null,{status:providerStatus});
 };
 const call=(path,body,token)=>localWorkerFetch(api+path,{
   method:'POST',headers:{Origin:origin,'CF-Connecting-IP':'192.0.2.62','Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
   body:JSON.stringify(body)
 },bindings);
 const signup={action:'register',username:'signup-email-required',password:'signup-test-password',gender:'unsure'};
 try{
   for(const email of [undefined,'invalid']){
     const response=await call('/account',{...signup,email});
     assert.equal(response.status,400);
     assert.equal((await response.json()).code,'signup-email-invalid');
   }
   assert.equal(deliveries.length,0);
   const response=await call('/account',{...signup,email:' New@EXAMPLE.test '});
   assert.equal(response.status,200);
   const account=await response.json();
   assert.deepEqual(account.signupEmailVerification,{email:'new@example.test',sent:true});
   assert.equal(account.profile.email,undefined);
   assert.equal(deliveries[0].email,'new@example.test');
   assert.equal((await call('/api',{action:'create',mode:'xo',rounds:3},account.sessionToken)).status,403);
   const confirmed=await call('/account',{action:'email-confirm',code:deliveries[0].code},account.sessionToken);
   assert.equal(confirmed.status,200);
   assert.equal((await confirmed.json()).profile.email,'new@example.test');
   assert.equal((await call('/api',{action:'create',mode:'xo',rounds:3},account.sessionToken)).status,200);

   providerStatus=500;
   const failed=await call('/account',{...signup,username:'signup-retry-email',email:'retry@example.test'});
   assert.equal(failed.status,200,'A provider outage must not hide the created account');
   const retry=await failed.json();
   assert.deepEqual(retry.signupEmailVerification,{email:'retry@example.test',sent:false});
   assert.ok(retry.sessionToken);
   assert.equal(retry.profile.email,undefined);
 }finally{globalThis.fetch=normalFetch;}
});

test('Account deletion requires fresh consent and password, then erases social identity and room contributions',async()=>{
 const req=(path,body,token)=>localWorkerFetch(api+path,{
   method:body?'POST':'GET',headers:{Origin:origin,'CF-Connecting-IP':'192.0.2.63','Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},
   ...(body?{body:JSON.stringify(body)}:{})
 });
 const password='deletion-fixture-123',left='delete-fixture',right='delete-observer';
 const create=async username=>{
   const response=await req('/account',{action:'register',username,password,gender:'unsure'});
   assert.equal(response.status,200);
   return (await response.json()).sessionToken;
 };
 const deleted=await create(left),other=await create(right);
 const old=await (await req('/account',{action:'login',username:left,password})).json();
 assert.ok(old.sessionToken);
 assert.equal((await req('/api',{action:'friend-request',username:right},deleted)).status,200);
 assert.equal((await req('/api',{action:'friend-accept',username:left},other)).status,200);
 const host=await (await req('/api',{action:'create',mode:'xo',rounds:3},other)).json();
 const guest=await (await req('/api',{action:'join',id:host.id,code:host.state.inviteCode},deleted)).json();
 assert.ok(guest.token);
 assert.equal((await req('/api',{action:'say',id:host.id,token:guest.token,text:'رسالة لازم تختفي'},deleted)).status,200);
 const roomState=async()=> (await req('/api',{action:'state',id:host.id,token:host.token},other)).json();
 assert.deepEqual((await roomState()).state.names,[right,left]);
 const action={action:'account-delete',confirm:true,currentPassword:password};
 assert.equal((await req('/account',{...action,confirm:false},deleted)).status,400);
 assert.equal((await req('/account',{...action,currentPassword:'wrong-fixture'},deleted)).status,403);
 assert.equal((await req('/account',action)).status,401);
 assert.equal((await req('/account',null,deleted).then(r=>r.json())).profile.username,left);
 const result=await req('/account',action,deleted);
 assert.equal(result.status,200);
 assert.deepEqual(await result.json(),{profile:null,deleted:true});
 for(const session of [deleted,old.sessionToken])assert.equal((await req('/account',null,session).then(r=>r.json())).profile,null);
 assert.equal((await req('/account',{action:'login',username:left,password})).status,401);
 assert.equal((await req('/api',{action:'social-list'},other).then(r=>r.json())).contacts.length,0);
 assert.equal((await req('/api',{action:'state',id:host.id,token:guest.token})).status,403);
 const after=(await roomState()).state;
 assert.deepEqual(after.names,[right,'حساب محذوف']);
 assert.equal(after.chat.length,0);
 const replacement=await create(left);
 assert.ok(replacement);
 assert.deepEqual((await roomState()).state.names,[right,'حساب محذوف']);
 assert.equal((await req('/api',{action:'social-list'},other).then(r=>r.json())).contacts.length,0);
});
