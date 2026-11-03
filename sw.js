// Bump CACHE name (v2, v3...) whenever you publish a new version of the app.
const CACHE='interview-guide-v2';
const CORE=['./','./index.html'];
const EXTRA=['./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil((async()=>{
  const c=await caches.open(CACHE);
  await c.addAll(CORE);                                   // must succeed
  await Promise.all(EXTRA.map(u=>c.add(u).catch(()=>{}))); // nice to have
  await self.skipWaiting();
})())});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})())});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    try{
      const res=await fetch(r);
      if(res.ok){const c=await caches.open(CACHE);c.put(r,res.clone())}
      return res;
    }catch(_){
      return (await caches.match(r,{ignoreSearch:true}))||(await caches.match('./index.html'))||Response.error();
    }
  })());
});
