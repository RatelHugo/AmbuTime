// Réseau d'abord, cache si hors ligne. On ne met en cache que l'app et le SDK Firebase.
const FILES=['./','index.html','auth.js','manifest.json','icon.png',...['app','auth','firestore'].map(n=>`https://www.gstatic.com/firebasejs/12.4.0/firebase-${n}.js`)];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open('v2').then(c=>c.addAll(FILES)))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
 if(e.request.method!='GET'||(u.origin!=location.origin&&u.host!='www.gstatic.com'))return;
 e.respondWith(caches.open('v2').then(async c=>{try{const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}catch(x){return(await c.match(e.request))||Response.error()}}))});
