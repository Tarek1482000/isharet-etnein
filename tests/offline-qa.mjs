import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const code=readFileSync(new URL('../pwa/sw.js',import.meta.url),'utf8');
function setup(){
 const handlers={},entries=new Map();let offline=false;
 const cache={addAll:async(paths)=>{for(const path of paths)entries.set(path,new Response('cached '+path));},put:async(path,value)=>entries.set(path,value),match:async(path)=>entries.get(path)?.clone()};
 const caches={open:async()=>cache,keys:async()=>['lamma-arcade-v2','unrelated-user-cache'],delete:async(name)=>{throw Error('Unexpected cache deletion: '+name)}};
 const self={location:{origin:'https://game.test'},addEventListener:(name,fn)=>handlers[name]=fn,clients:{claim:async()=>{}},skipWaiting:async()=>{}};
 vm.runInNewContext(code,{self,caches,URL,Response,fetch:async request=>{if(offline)throw Error('Offline');return new Response('network '+new URL(request.url).pathname)},Map});
 return {handlers,entries,setOffline:()=>offline=true,async request(path,method='GET',mode='navigate'){
   let response;handlers.fetch({request:{url:new URL(path,self.location.origin).href,method,mode},respondWith:value=>response=value});return response?await response:null;
 },async install(){let wait;handlers.install({waitUntil:value=>wait=value});await wait;}};
}
test('Service worker makes public arcade and game module available offline',async()=>{
 const sw=setup();await sw.install();assert.equal(await(await sw.request('/arcade?game=xo')).text(),'network /arcade');
 sw.setOffline();assert.equal(await(await sw.request('/arcade?game=snake')).text(),'network /arcade');assert.equal(await(await sw.request('/arcade.mjs','GET','cors')).text(),'cached /arcade.mjs');
});
test('Service worker never caches gameplay API requests, sessions or room pages',async()=>{
 const sw=setup();await sw.install();assert.equal(await sw.request('/api','POST','cors'),null);assert.equal(await sw.request('/api?room=private','GET','cors'),null);
 await sw.request('/?room=private');assert.deepEqual([...sw.entries.keys()].sort(),['/arcade','/arcade.mjs']);
 sw.setOffline();assert.equal((await sw.request('/?room=private')).status,503);
});
