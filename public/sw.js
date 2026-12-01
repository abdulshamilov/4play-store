const CACHE='fourplay-store-v1';
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.add(new URL('./',self.registration.scope).href)));self.skipWaiting();});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('fourplay-store-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url),scope=new URL(self.registration.scope);
 if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 const isCatalog=url.pathname===scope.pathname+'api/store/catalog';
 if(url.pathname.includes('/api/')&&!isCatalog)return;
 event.respondWith(fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(event.request,copy));}return response;}).catch(async()=>{
  const cache=await caches.open(CACHE);const saved=await cache.match(event.request);
  if(saved&&isCatalog){const headers=new Headers(saved.headers);headers.set('X-4PLAY-Offline','1');return new Response(await saved.arrayBuffer(),{headers});}
  if(saved)return saved;
  if(event.request.mode==='navigate')return await cache.match(scope.href)||Response.error();
  return Response.error();
 }));
});
