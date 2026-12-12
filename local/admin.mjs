import {readFile,mkdir} from 'node:fs/promises';
import {join} from 'node:path';
import {backup} from 'node:sqlite';

const page=await readFile(new URL('./admin.html',import.meta.url));
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'same-origin','X-Frame-Options':'DENY'};
const json=(data,status=200)=>Response.json(data,{status,headers});
const error=(message,status=400)=>json({error:message},status);

export async function admin(request,db,dataDir){
 const url=new URL(request.url);
 const now=Date.now();
 if(request.method==='GET'&&url.pathname==='/admin'){
  return new Response(page,{headers:{...headers,'Content-Type':'text/html; charset=utf-8',
   'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'"}
  });
 }
 if(request.method==='GET'&&url.pathname==='/admin/state'){
  const query=(url.searchParams.get('q')??'').trim().slice(0,60);
  const pageNumber=Math.min(10000,Math.max(1,parseInt(url.searchParams.get('page'),10)||1));
  const limit=25,offset=(pageNumber-1)*limit;
  const accounts=db.prepare(`SELECT a.username_key AS id,COALESCE(n.name,a.username) AS name,a.gender,
   EXISTS(SELECT 1 FROM account_sessions s WHERE s.username_key=a.username_key AND s.expires>?) AS active
   FROM accounts a LEFT JOIN account_renames n USING(username_key)
   WHERE instr(lower(COALESCE(n.name,a.username)),lower(?))>0 OR ?=''
   ORDER BY lower(COALESCE(n.name,a.username)),a.username_key LIMIT ? OFFSET ?`).all(now,query,query,limit+1,offset);
  const rooms=db.prepare(`SELECT id,expires,json_extract(data,'$.mode') AS mode,
   json_extract(data,'$.phase') AS phase,COALESCE(json_array_length(data,'$.names'),0) AS players
   FROM rooms WHERE expires>? AND (instr(lower(id),lower(?))>0 OR ?='')
   ORDER BY expires DESC,id LIMIT ? OFFSET ?`).all(now,query,query,limit+1,offset);
  return json({counts:{
   accounts:db.prepare('SELECT count(*) AS count FROM accounts').get().count,
   rooms:db.prepare('SELECT count(*) AS count FROM rooms WHERE expires>?').get(now).count,
   sessions:db.prepare('SELECT count(*) AS count FROM account_sessions WHERE expires>?').get(now).count
  },accounts:accounts.slice(0,limit),rooms:rooms.slice(0,limit),more:accounts.length>limit||rooms.length>limit,
  audit:db.prepare('SELECT at,action,target FROM local_admin_audit ORDER BY id DESC LIMIT 20').all()});
 }
 if(request.method!=='POST'||url.pathname!=='/admin/action')return error('الصفحة مش موجودة.',404);
 if(request.headers.get('Origin')!==url.origin)return error('الطلب لازم يبدأ من لوحة الإدارة.',403);
 let body;
 try{body=await request.json();}catch{return error('بيانات الطلب مش سليمة.');}
 if(!body||typeof body!=='object')return error('بيانات الطلب مش سليمة.');
 const audit=db.prepare('INSERT INTO local_admin_audit(at,action,target) VALUES (?,?,?)');
 const {action,id}=body;
 if(action==='backup'){
  const target=join(dataDir,'backups');
  await mkdir(target,{recursive:true,mode:0o700});
  const name='lamma-'+new Date(now).toISOString().replaceAll(':','-')+'-'+crypto.randomUUID().slice(0,8)+'.sqlite';
  await backup(db,join(target,name));
  audit.run(now,action,name);
  return json({message:'النسخة الاحتياطية محفوظة في مجلد backups باسم '+name});
 }
 if(typeof id!=='string'||!id||id.length>64)return error('اختار عنصر صالح.');
 let statement,parameters;
 if(action==='gender'&&['male','female','unsure'].includes(body.gender)){
  statement='UPDATE accounts SET gender=? WHERE username_key=?';parameters=[body.gender,id];
 }else if(action==='revoke'){
  statement='DELETE FROM account_sessions WHERE username_key=?';parameters=[id];
 }else if(action==='close-room'){
  statement='UPDATE rooms SET expires=0 WHERE id=? AND expires>?';parameters=[id,now];
 }else return error('الإجراء مش متاح.');
 db.exec('BEGIN');
 try{
  const {changes}=db.prepare(statement).run(...parameters);
  if(changes)audit.run(now,action,id);
  db.exec('COMMIT');
  return changes?json({message:'اتحفظ التعديل.'}):error('مفيش تغيير. حدّث القائمة وجرب تاني.',409);
 }catch(err){db.exec('ROLLBACK');throw err;}
}
