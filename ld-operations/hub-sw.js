const CACHE='gpa-ld-hub-shell-v4';
const FILES=['hub.html','hub.css','hub.js','hub-modules.js','hub-store.js','hub.webmanifest','hub-cover.webp','hub-icon-192.png','hub-icon-512.png','config.js','agri.html','agri.css','agri.js','agri-data.js','weather.js','bmkg-snapshot.json'];
const urls=new Set(FILES.map(x=>new URL(x,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('gpa-ld-hub-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);u.hash='';if(!urls.has(u.href))return;
 e.respondWith(caches.open(CACHE).then(async c=>{const cached=await c.match(u.href);if(cached)return cached;const net=await fetch(e.request);if(net.ok)await c.put(u.href,net.clone());return net;}));});
