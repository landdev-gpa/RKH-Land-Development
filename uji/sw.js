/* Membuat halaman operator uji coba tetap terbuka tanpa sinyal. Kalau ada sinyal, selalu ambil yang terbaru. */
const NAMA = 'ld-uji-3';
const INTI = ['app.html', 'app.webmanifest', 'p2h.html', 'timesheet.html', 'mandor.html', 'gambar/lahan.webp', 'ikon/ld-uji-192.png', 'operator-config.js?v=2', 'uji.js?v=1', 'antrean.js?v=1', 'app-bar.js?v=1u', 'operator-app.js?v=20u', 'operator.css?v=14', 'unduhan.js?v=3'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAMA).then(c => c.addAll(INTI.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('ld-uji-') && n !== NAMA).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  if (q.method !== 'GET' || !(u.origin === location.origin || u.hostname === 'cdnjs.cloudflare.com')) return;
  e.respondWith((async () => {
    const c = await caches.open(NAMA), lama = () => c.match(q).then(r => r || (q.mode === 'navigate' ? c.match(u.origin + u.pathname) : undefined));
    const baru = fetch(q).then(r => { if (r.ok) e.waitUntil(c.put(q.mode === 'navigate' ? u.origin + u.pathname : q, r.clone()).catch(() => {})); return r; });
    baru.catch(() => {});
    const ada = await lama();
    if (!ada) return baru;
    // Sinyal lemah: jangan menunggu lebih dari 4 detik kalau salinannya sudah ada.
    return Promise.race([baru.catch(() => ada), new Promise(r => setTimeout(() => r(ada), 4000))]);
  })());
});
