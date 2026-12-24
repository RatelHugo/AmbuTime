// Réseau d'abord (tes modifications apparaissent), cache si hors ligne
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;e.respondWith(caches.open('v1').then(async c=>{try{const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}catch(x){return(await c.match(e.request))||Response.error()}}))});
self.addEventListener('install',e=>e.waitUntil(caches.open('v1').then(c=>c.addAll(['./','index.html','manifest.json','icon.png']))));
