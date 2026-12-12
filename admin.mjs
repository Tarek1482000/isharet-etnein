const adminHeaders={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'same-origin'};
const adminReply=(data,status=200)=>Response.json(data,{status,headers:adminHeaders});
const adminError=(error,status)=>adminReply({error},status);

async function onlineAdmin(request,db){
 const url=new URL(request.url);
 const now=Date.now(),token=sessionToken(request);
 // Only a fresh Worker-origin sign-in after the grant can exercise the elevated role.
 const owner=token?await db.prepare(`SELECT a.username_key FROM account_sessions s JOIN account_admins a ON a.username_key=s.username_key
  JOIN account_emails e ON e.username_key=a.username_key
  WHERE s.token_hash=? AND s.expires>? AND s.expires>a.granted_at+? AND s.expires>?`)
  .bind(await accountHash(token),now,sessionAge*1000,now+sessionAge*1000-12*3600000).first():null;
 if(!owner){
  if(url.pathname==='/admin'&&request.method==='GET')return new Response(null,{status:303,headers:{...adminHeaders,Location:'/?admin=1'}});
  return adminError('لوحة الإدارة محتاجة تسجيل دخول بحساب المدير من نفس الموقع.',403);
 }
 if(url.pathname==='/admin'&&request.method==='GET')return new Response(ADMIN_HTML,{headers:{...adminHeaders,
  'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'"
 }});
 if(url.pathname==='/admin/state'&&request.method==='GET'){
  const q=(url.searchParams.get('q')??'').trim().slice(0,60);
  const page=Math.min(10000,Math.max(1,parseInt(url.searchParams.get('page'),10)||1));
  const limit=25,offset=(page-1)*limit;
  const [users,rooms,accountsCount,roomsCount,sessionsCount,audit]=await db.batch([
   db.prepare(`SELECT a.username_key AS id,COALESCE(n.name,a.username) AS name,a.gender,
    EXISTS(SELECT 1 FROM account_sessions s WHERE s.username_key=a.username_key AND s.expires>?) AS active,
    EXISTS(SELECT 1 FROM account_emails e WHERE e.username_key=a.username_key) AS verified
    FROM accounts a LEFT JOIN account_renames n ON n.username_key=a.username_key
    WHERE instr(lower(COALESCE(n.name,a.username)),lower(?))>0 OR ?=''
    ORDER BY lower(COALESCE(n.name,a.username)),a.username_key LIMIT ? OFFSET ?`).bind(now,q,q,limit+1,offset),
   db.prepare(`SELECT id,expires,json_extract(data,'$.mode') AS mode,json_extract(data,'$.phase') AS phase,
    COALESCE(json_array_length(data,'$.names'),0) AS players FROM rooms
    WHERE expires>? AND (instr(lower(id),lower(?))>0 OR ?='') ORDER BY expires DESC,id LIMIT ? OFFSET ?`).bind(now,q,q,limit+1,offset),
   db.prepare('SELECT count(*) AS count FROM accounts'),
   db.prepare('SELECT count(*) AS count FROM rooms WHERE expires>?').bind(now),
   db.prepare('SELECT count(*) AS count FROM account_sessions WHERE expires>?').bind(now),
   db.prepare('SELECT at,actor,action,target FROM admin_audit ORDER BY id DESC LIMIT 20'),
  ]);
  return adminReply({
   counts:{accounts:accountsCount.results[0].count,rooms:roomsCount.results[0].count,sessions:sessionsCount.results[0].count},
   accounts:users.results.slice(0,limit),rooms:rooms.results.slice(0,limit),
   more:users.results.length>limit||rooms.results.length>limit,audit:audit.results,
  });
 }
 if(url.pathname!=='/admin/action'||request.method!=='POST')return adminError('الصفحة مش موجودة.',404);
 const origin=request.headers.get('Origin'),referer=request.headers.get('Referer');
 if(origin!==url.origin&&!(origin===null&&request.headers.get('Sec-Fetch-Site')==='same-origin'&&referer?.startsWith(url.origin+'/')))return adminError('افتح لوحة الإدارة وحاول تاني.',403);
 const input=await request.text();
 if(input.length>1024)return adminError('الطلب طويل.',413);
 let body;
 try{body=JSON.parse(input);}catch{return adminError('الطلب مش سليم.',400);}
 const {action,id,gender}=body??{};
 if(typeof id!=='string'||!id||id.length>64)return adminError('اختار عنصر صالح.',400);
 let command;
 if(action==='gender'&&accountGenderValues.includes(gender)){
  command=db.prepare('UPDATE accounts SET gender=? WHERE username_key=?').bind(gender,id);
 }else if(action==='revoke'){
  if(id===owner.username_key)return adminError('سجّل خروج من حسابك عشان تقفل جلستك الحالية.',400);
  command=db.prepare('DELETE FROM account_sessions WHERE username_key=?').bind(id);
 }else if(action==='close-room'){
  command=db.prepare('UPDATE rooms SET expires=0 WHERE id=? AND expires>?').bind(id,now);
 }else return adminError('الإجراء مش متاح.',400);
 const [result]=await db.batch([command,db.prepare('INSERT INTO admin_audit (actor,at,action,target) VALUES (?,?,?,?)').bind(owner.username_key,now,action,id)]);
 return result.meta.changes?adminReply({message:'اتحفظ التعديل.'}):adminError('مفيش تغيير. حدّث القائمة وجرب تاني.',409);
}
