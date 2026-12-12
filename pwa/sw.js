// Cache only the public, self-contained arcade. Never cache rooms, requests or accounts.
const ARCADE_CACHE='lamma-arcade-v14';
const arcadePaths=['/arcade','/arcade.mjs'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  try{await (await caches.open(ARCADE_CACHE)).addAll(arcadePaths);}catch{}
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  for(const name of await caches.keys())if(name.startsWith('lamma-arcade-')&&name!==ARCADE_CACHE)await caches.delete(name);
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url);
  if(event.request.method!=='GET'||url.origin!==self.location.origin)return;
  if(arcadePaths.includes(url.pathname)){
    event.respondWith((async()=>{
      const cache=await caches.open(ARCADE_CACHE);
      try{
        const response=await fetch(event.request);
        if(response.ok)try{await cache.put(url.pathname,response.clone());}catch{}
        return response;
      }catch{
        return (await cache.match(url.pathname))??new Response('Offline arcade unavailable until first online visit',{status:503});
      }
    })());return;
  }
  if(event.request.mode!=='navigate')return;
  event.respondWith(fetch(event.request).catch(()=>new Response(
    '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>لمّة لعب</title><body style="background:#15102b;color:#fff6ed;font:18px system-ui;padding:24px"><h1>النت فصل</h1><p>وصل النت عشان ترجعوا للأوضة، أو جرّب الأركيد لو فتحته قبل كده.</p><p><a href="/offline/" style="color:#ffe0a2">🎮 افتح لمّة لعب أوفلاين</a></p><button onclick="location.reload()" style="font:inherit;padding:12px">جرّب تاني</button></body></html>',
    {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'},status:503}
  )));
});

self.addEventListener('push',event=>{
  let data;
  try{data=event.data?.json();}catch{return;}
  if(!data||!/^[a-f0-9]{16}$/.test(data.room)||typeof data.message!=='string')return;
  event.waitUntil(self.registration.showNotification('لمّة لعب',{
    body:data.message,icon:'/icons/192.png',badge:'/icons/192.png',
    tag:'eshara-'+data.room,renotify:true,data:{room:data.room}
  }));
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  const room=event.notification.data?.room;
  if(!/^[a-f0-9]{16}$/.test(room??''))return;
  event.waitUntil((async()=>{
    const url=new URL('/?room='+room,self.location.origin).href;
    const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    for(const client of windows){
      const current=new URL(client.url);
      if(current.origin===self.location.origin&&current.searchParams.get('room')===room&&!current.searchParams.has('join')){
        await client.focus();
        return;
      }
    }
    await self.clients.openWindow(url);
  })());
});
