// Only this app's private scope and cache are used.
const scope=new URL(self.registration.scope);
const prefix='lamma-offline-app:'+scope.pathname+':';
const cacheName=prefix+'__OFFLINE_VERSION__';
const files=['./','./manifest.webmanifest','./icons/192.png','./icons/512.png','./icons/maskable.png','./icons/apple.png'];
const urls=files.map(file=>new URL(file,scope).href);
const shell=urls[0];

self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{
 if(event.data?.type!=='offline-cache-check'||!event.ports[0])return;
 event.waitUntil((async()=>{
   const cache=await caches.open(cacheName);
   const filesReady=(await Promise.all(urls.map(url=>cache.match(url)))).every(Boolean);
   event.ports[0].postMessage({cached:filesReady});
 })());
});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url);
 if(url.origin!==scope.origin)return;
 const launch=event.request.mode==='navigate'&&(url.pathname===scope.pathname||url.pathname===scope.pathname+'index.html');
 const asset=new URL(url.pathname,url.origin).href;
 if(!launch&&!urls.includes(asset))return;
 event.respondWith((async()=>{
   const cache=await caches.open(cacheName);
   return (await cache.match(launch?shell:asset))??fetch(event.request);
 })());
});
