// オフラインでも遊べるように保存しつつ、つながる時は最新版を取りにいく
const V='atama-v1';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-180.png','./icon-192.png','./icon-512.png','./icon-mask-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith((async()=>{
    const c=await caches.open(V);
    try{
      const net=await Promise.race([fetch(r),new Promise((_,j)=>setTimeout(()=>j('t'),4000))]);
      if(net&&net.ok)c.put(r.mode==='navigate'?'./index.html':r,net.clone());
      return net;
    }catch(_){
      return (await c.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?await c.match('./index.html'):undefined)||Response.error();
    }
  })());
});
