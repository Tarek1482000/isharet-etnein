self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  if(event.request.mode!=='navigate'||new URL(event.request.url).origin!==self.location.origin) return;
  event.respondWith(fetch(event.request).catch(()=>new Response(
    '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>إشارة بين اتنين</title><body style="background:#15102b;color:#fff6ed;font:18px system-ui;padding:24px"><h1>النت فصل</h1><p>وصل النت عشان ترجعوا للأوضة.</p><button onclick="location.reload()" style="font:inherit;padding:12px">جرّب تاني</button></body></html>',
    {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'},status:503}
  )));
});
