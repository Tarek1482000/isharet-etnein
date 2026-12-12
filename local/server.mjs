import {createServer} from 'node:http';
import {spawn} from 'node:child_process';
import {networkInterfaces,homedir} from 'node:os';
import {resolve,join} from 'node:path';
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises';
import {createHash,randomBytes,timingSafeEqual} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {parseArgs} from 'node:util';
import {Readable} from 'node:stream';
import worker from './worker.mjs';
import {admin} from './admin.mjs';

Uint8Array.prototype.toHex??=function(){return Buffer.from(this).toString('hex');};
Uint8Array.fromHex??=value=>new Uint8Array(Buffer.from(value,'hex'));

const {values}=parseArgs({options:{
 port:{type:'string',default:'8765'},lan:{type:'boolean',default:false},open:{type:'boolean',default:false},data:{type:'string'}
}});
const port=Number(values.port);
if(!Number.isInteger(port)||port<1||port>65535)throw new Error('Use a port from 1 to 65535.');
const loopback='127.0.0.1';
const localHost=loopback+':'+port;
const data=resolve(values.data??join(process.env.LOCALAPPDATA??join(homedir(),'.local','share'),'LammaLaab'));
await mkdir(data,{recursive:true,mode:0o700});
const keysFile=join(data,'owner.json');
try{
 await writeFile(keysFile,JSON.stringify({admin:randomBytes(24).toString('base64url'),pepper:randomBytes(32).toString('base64url')}),{flag:'wx',mode:0o600});
}catch(error){if(error.code!=='EEXIST')throw error;}
const keys=JSON.parse(await readFile(keysFile,'utf8'));
if(!/^[\w-]{32}$/.test(keys.admin??'')||!/^[\w-]{43}$/.test(keys.pepper??''))throw new Error('The local owner settings file is invalid.');
const sqlite=new DatabaseSync(join(data,'lamma.sqlite'));
sqlite.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=4000; CREATE TABLE IF NOT EXISTS local_migrations (name TEXT PRIMARY KEY);');
const migrations=new URL('./migrations/',import.meta.url);
for(const name of (await readdir(migrations)).filter(name=>name.endsWith('.sql')).sort()){
 if(sqlite.prepare('SELECT 1 FROM local_migrations WHERE name=?').get(name))continue;
 const sql=await readFile(new URL(name,migrations),'utf8');
 sqlite.exec('BEGIN');
 try{
  sqlite.exec(sql);
  sqlite.prepare('INSERT INTO local_migrations VALUES (?)').run(name);
  sqlite.exec('COMMIT');
 }catch(error){sqlite.exec('ROLLBACK');throw error;}
}
sqlite.exec('CREATE TABLE IF NOT EXISTS local_admin_audit (id INTEGER PRIMARY KEY, at INTEGER NOT NULL, action TEXT NOT NULL, target TEXT NOT NULL)');
function prepare(sql,args=[]){
 const statement=sqlite.prepare(sql);
 const run=()=>({meta:statement.run(...args)});
 return {bind:(...values)=>prepare(sql,values),first:async()=>statement.get(...args)??null,all:async()=>({results:statement.all(...args)}),run,execute:run};
}
const DB={prepare,batch:async statements=>{
 sqlite.exec('BEGIN');
 try{
  const result=statements.map(statement=>statement.execute());
  sqlite.exec('COMMIT');
  return result;
 }catch(error){sqlite.exec('ROLLBACK');throw error;}
}};
const runtime={DB,ACCOUNT_PASSWORD_PEPPER:keys.pepper,LOCAL_OFFLINE:true};
const task={waitUntil:promise=>Promise.resolve(promise).catch(error=>console.error(error.message))};
const cleanup=setInterval(()=>worker.scheduled({cron:'15 * * * *'},runtime,task),15*60*1000);
cleanup.unref();
function privateAddress(address){
 return /^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(address);
}
let interfaces=[];
if(values.lan){
 try{interfaces=Object.values(networkInterfaces()).flat().filter(info=>info?.family==='IPv4'&&privateAddress(info.address));}
 catch(error){console.warn('Could not read network addresses: '+error.message);}
 if(!interfaces.length)console.warn('No private IPv4 address found. Use this device or connect it to a private Wi-Fi network and restart.');
}
const hosts=new Set([localHost,...interfaces.map(info=>info.address+':'+port)]);
const secretHash=createHash('sha256').update('admin:'+keys.admin).digest();
function authorized(request){
 const auth=request.headers.get('authorization');
 if(!auth?.startsWith('Basic ')||auth.length>160)return false;
 const proposed=Buffer.from(auth.slice(6),'base64');
 return timingSafeEqual(secretHash,createHash('sha256').update(proposed).digest());
}
function failure(error,status){return Response.json({error},{status,headers:{'Cache-Control':'no-store'}});}
async function respond(req){
 const host=req.headers.host;
 const remote=req.socket.remoteAddress?.replace(/^::ffff:/,'')??'';
 if(!hosts.has(host)||!(remote===loopback||(values.lan&&privateAddress(remote))))return failure('العنوان مش متاح.',403);
 const url=new URL(req.url,'http://'+host);
 if(url.host!==host)return failure('الطلب غير صالح.',400);
 const origin='http://'+host;
 const writes=!['GET','HEAD'].includes(req.method);
 const headers=new Headers(req.headers);
 if(writes&&headers.get('Origin')!==origin){
  const referrer=headers.get('Referer');
  const sameOriginFetch=!headers.has('Origin')&&headers.get('Sec-Fetch-Site')==='same-origin'&&referrer?.startsWith(origin+'/');
  if(!sameOriginFetch)return failure('افتح النسخة اللوكال وحاول تاني.',403);
  headers.set('Origin',origin);
 }
 const onHost=host===localHost&&remote===loopback;
 headers.set('CF-Connecting-IP',remote);
 const chunks=[];
 let size=0;
 for await(const chunk of req.iterator({destroyOnReturn:false})){
  size+=chunk.length;
  if(size>180000)return failure('الطلب حجمه كبير.',413);
  chunks.push(chunk);
 }
 const request=new Request(url,{method:req.method,headers,body:['GET','HEAD'].includes(req.method)?undefined:Buffer.concat(chunks)});
 if(url.pathname==='/admin'||url.pathname.startsWith('/admin/')){
  if(!onHost)return failure('الصفحة مش موجودة.',404);
  if(!authorized(request))return new Response('دخول مدير النسخة اللوكال مطلوب.',{status:401,headers:{
   'WWW-Authenticate':'Basic realm="Lamma Local Manager", charset="UTF-8"','Cache-Control':'no-store'
  }});
  return admin(request,sqlite,data);
 }
 if(!onHost&&url.pathname==='/account')return request.method==='GET'
  ?Response.json({profile:null,emailLinkAvailable:false})
  :failure('الحسابات المحلية متاحة على الجهاز المضيف. تقدر تلعب كضيف من هنا.',403);
 const response=await worker.fetch(request,runtime,task);
 if(req.method==='GET'&&url.pathname==='/'){
  const replyHeaders=new Headers(response.headers);
  replyHeaders.set('Referrer-Policy','same-origin');
  const html=await response.text();
  return new Response(onHost?html:html.replace('<html ','<html data-lan-guest '),{status:response.status,headers:replyHeaders});
 }
 return response;
}
const server=createServer(async(req,res)=>{
 try{
  const response=await respond(req);
  res.writeHead(response.status,Object.fromEntries(response.headers));
  if(response.body)Readable.fromWeb(response.body).pipe(res);
  else res.end();
 }catch(error){
  console.error(error.message);
  if(!res.headersSent)res.writeHead(500,{'Content-Type':'application/json; charset=utf-8'});
  res.end(JSON.stringify({error:'حصلت مشكلة في النسخة اللوكال. جرّب تاني.'}));
 }
});
server.requestTimeout=15000;
server.listen(port,interfaces.length?'0.0.0.0':loopback,()=>{
 console.log('Join on this device: http://'+localHost+'/');
 for(const host of [...hosts].slice(1))console.log('Join over Wi-Fi: http://'+host+'/');
 console.log('Admin: http://'+localHost+'/admin');
 console.log('Admin username: admin');
 console.log('Admin password: '+keys.admin);
 if(values.open&&process.platform==='win32'){
  const browser=spawn('rundll32.exe',['url.dll,FileProtocolHandler','http://'+localHost+'/'],{stdio:'ignore',detached:true});
  browser.on('error',()=>{});browser.unref();
 }
});
