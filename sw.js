/* Membuat aplikasi LD GPA tetap terbuka tanpa sinyal. Kalau ada sinyal, selalu ambil yang terbaru. */
const NAMA = 'ld-gpa-15';
const INTI = ['app.html', 'akses-kode.html', 'akses.js?v=3', 'akses.css?v=5', 'akses-bahasa.js?v=3', 'akses-kelola.js?v=1', 'rekap.css?v=1', 'rekap-inti.js?v=1', 'rekap-deck.js?v=1', 'rekap-ekspor.js?v=1', 'rekap-askep.js?v=1', 'ikon/logo-gpa.png', 'app.webmanifest', 'p2h.html', 'timesheet.html', 'mandor.html', 'v60-tema.css?v=1', 'v60.css?v=1', 'v60.js?v=1', 'analitik.js?v=1', 'masuk60.css?v=1', 'masuk60.js?v=1', 'gambar/lahan.webp', 'ikon/gpa-192.png', 'transaksi.js?v=2', 'operator-config.js?v=3', 'app.css?v=1', 'app.js?v=4', 'breakdown.js?v=2', 'kelola.html', 'kelola.css?v=2', 'kelola-inti.js?v=2', 'kelola.js?v=4', 'kelola-config.js?v=3', 'app-bar.js?v=2', 'operator-app.js?v=24', 'operator.css?v=13', 'unduhan.js?v=3'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAMA).then(c => c.addAll(INTI.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('ld-gpa-') && n !== NAMA).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const q = e.request, u = new URL(q.url);
  // Versi uji dan LD Operations punya penyimpanannya sendiri.
  if (/\/(uji|ld-operations)\//.test(u.pathname)) return;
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
