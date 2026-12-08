// Offline shell for Supplier Reply. AI calls always go to the network.
const V='sr-v11';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=='share-in').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  // "Share to Supplier Reply" from WeChat, gallery etc.
  if(e.request.method==='POST'&&u.origin===location.origin&&u.pathname.endsWith('/share')){
    e.respondWith((async()=>{
      try{const fd=await e.request.formData();const c=await caches.open('share-in');
        const text=[fd.get('title'),fd.get('text'),fd.get('url')].filter(x=>x&&typeof x==='string').join('\n').trim();
        await c.put('text',new Response(text));
        const f=fd.get('image');if(f&&typeof f!=='string'&&f.size)await c.put('file',new Response(f,{headers:{'Content-Type':f.type||'image/jpeg'}}));
      }catch(err){}
      return Response.redirect('./?shared=1',303);
    })());
    return;
  }
  if(e.request.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{const c=r.clone();caches.open(V).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('index.html'))));
});
