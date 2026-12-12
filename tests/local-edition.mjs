import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,readFile,readdir,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir,networkInterfaces} from 'node:os';
import {createServer} from 'node:net';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {setTimeout as pause} from 'node:timers/promises';

test('Standalone arcade embeds the engine and marks online actions as unavailable',async()=>{
 const source=await readFile(new URL('../dist/local/lamma-offline.html',import.meta.url),'utf8');
 const engine=await readFile(new URL('../arcade.mjs',import.meta.url),'base64');
 assert.ok(source.includes("from 'data:text/javascript;base64,"+engine+"'"));
 assert.match(source,/<html data-offline /);
 assert.match(source,/data-online-only/);
});

test('Local server plays on a private network, protects admin, backs up and preserves SQLite on restart',{timeout:25000},async()=>{
 const data=await mkdtemp(join(tmpdir(),'lamma-test-'));
 const socket=createServer();
 await new Promise(resolve=>socket.listen(0,'127.0.0.1',resolve));
 const {port}=socket.address();
 await new Promise(resolve=>socket.close(resolve));
 const origin='http://127.0.0.1:'+port;
 let lan;
 try{lan=Object.values(networkInterfaces()).flat().find(a=>a?.family==='IPv4'&&/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address));}
 catch(error){if(error.code!=='ERR_SYSTEM_ERROR')throw error;}
 const lanOrigin=lan?'http://'+lan.address+':'+port:null;
 let child,diagnostics='';
 async function stop(){
  if(child&&child.exitCode===null&&child.signalCode===null){
   const stopped=once(child,'exit');child.kill();await stopped;
  }
 }
 async function start(){
  child=spawn(process.execPath,['dist/local/server.mjs','--lan','--port',String(port),'--data',data],{stdio:['ignore','ignore','pipe']});
  child.stderr.on('data',chunk=>{diagnostics+=chunk;});
  for(let i=0;i<100;i++){
   if(child.exitCode!==null)assert.fail('Server exited before it started, code '+child.exitCode);
   try{if((await fetch(origin+'/')).ok)return;}catch{}
   await pause(50);
  }
  assert.fail('Local server did not start.');
 }
 const ask=async(path,body,options={})=>{
  const base=options.base??origin;
  return fetch(base+path,{method:body?'POST':'GET',headers:{
   ...(body?{'Content-Type':'application/json',Origin:options.source??base}:{}),
   ...(options.auth?{Authorization:options.auth}:{})
  },...(body?{body:JSON.stringify(body)}:{})});
 };
 const act=async(path,body,options)=>{
  const response=await ask(path,body,options),result=await response.json();
  assert.equal(response.status,200,JSON.stringify(result)+diagnostics);
  return result;
 };
 try{
  await start();
  assert.match(await (await ask('/')).text(),/data-local-offline/);
  assert.equal((await ask('/admin')).status,401);
  const {admin}=JSON.parse(await readFile(join(data,'owner.json'),'utf8'));
  const auth='Basic '+Buffer.from('admin:'+admin).toString('base64');
  assert.equal((await ask('/admin',undefined,{auth})).status,200);
  assert.equal((await ask('/admin/state',undefined,{auth:'Basic '+Buffer.from('admin:wrong').toString('base64')})).status,401);
  if(lanOrigin){
   const client={base:lanOrigin};
   assert.match(await (await ask('/',undefined,client)).text(),/data-lan-guest/);
   assert.equal((await ask('/admin',undefined,{...client,auth})).status,404);
   assert.equal((await ask('/account',{action:'login',username:'nobody',password:'an-unused-password'},client)).status,403);
  }
  const joinedOn=lanOrigin?{base:lanOrigin}:{};
  const host=await act('/api',{action:'create',rounds:3,mode:'xo',name:'المضيف'},joinedOn);
  const guest=await act('/api',{action:'join',id:host.id,code:host.state.inviteCode,name:'الضيف'},joinedOn);
  assert.ok(guest.token);
  const match=await act('/api',{action:'start',id:host.id,token:host.token},joinedOn);
  assert.equal(match.state.phase,'play');
  assert.deepEqual(match.state.names,['المضيف','الضيف']);
  assert.equal((await ask('/api',{action:'topic-search',query:'قاهرة'})).status,503);
  await act('/account',{action:'register',username:'offline_tester',password:'local-test-123',gender:'unsure'});
  const snapshot=await act('/admin/state?q=offline_tester',undefined,{auth});
  assert.equal(snapshot.counts.rooms,1);
  assert.deepEqual(snapshot.accounts,[{id:'offline_tester',name:'offline_tester',gender:'unsure',active:1}]);
  assert.equal((await ask('/admin/action',{action:'revoke',id:'offline_tester'},{auth,source:'https://untrusted.example'})).status,403);
  assert.equal((await ask('/admin/action',{action:'arbitrary-sql',id:'offline_tester'},{auth})).status,400);
  await act('/admin/action',{action:'gender',id:'offline_tester',gender:'male'},{auth});
  await act('/admin/action',{action:'revoke',id:'offline_tester'},{auth});
  await act('/admin/action',{action:'close-room',id:host.id},{auth});
  await act('/admin/action',{action:'backup'},{auth});
  assert.equal((await readdir(join(data,'backups'))).length,1);
  await stop();
  await start();
  const after=await act('/admin/state',undefined,{auth});
  assert.equal(after.accounts[0].gender,'male');
  assert.equal(after.accounts[0].active,0);
  assert.equal(after.rooms.length,0);
  assert.deepEqual(after.audit.map(item=>item.action),['backup','close-room','revoke','gender']);
 }finally{await stop();await rm(data,{recursive:true,force:true});}
});
