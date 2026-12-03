self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  if(event.request.mode!=='navigate'||new URL(event.request.url).origin!==self.location.origin) return;
  event.respondWith(fetch(event.request).catch(()=>new Response(
    '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>إشارة بين اتنين</title><body style="background:#15102b;color:#fff6ed;font:18px system-ui;padding:24px"><h1>النت فصل</h1><p>وصل النت عشان ترجعوا للأوضة.</p><button onclick="location.reload()" style="font:inherit;padding:12px">جرّب تاني</button></body></html>',
    {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'},status:503}
  )));
});

self.addEventListener('push',event=>{
  let data;
  try{data=event.data?.json();}catch{return;}
  if(!data||!/^[a-f0-9]{16}$/.test(data.room)||typeof data.message!=='string')return;
  event.waitUntil(self.registration.showNotification('إشارة بين اتنين',{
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
