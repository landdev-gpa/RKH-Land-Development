/* Tombol kembali ke Beranda. Hanya tampil kalau halaman dibuka dari aplikasi LD GPA. */
(() => {
  if (window.self !== window.top) return;
  // Menyimpan halaman di HP supaya tetap terbuka saat sinyal lemah.
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  let app = false; try { app = sessionStorage.getItem('gpa_app') === '1'; } catch (e) {}
  if (!app && !navigator.standalone && !matchMedia('(display-mode: standalone)').matches) return;
  const g = document.createElement('style');
  g.textContent = '#appBar{position:sticky;top:0;z-index:900;height:calc(44px + env(safe-area-inset-top));padding:env(safe-area-inset-top) 6px 0;background:#0c2a1f;box-sizing:border-box;flex:none}#appBar a{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 12px;color:#fff;font:700 16px/1 system-ui,Arial,sans-serif;text-decoration:none}#appBar a:focus-visible{outline:3px solid #ffcb2e;outline-offset:-4px}#appBar svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}#layout{height:calc(100dvh - 44px - env(safe-area-inset-top))!important}@media print{#appBar{display:none}}';
  document.head.append(g);
  const b = document.createElement('div'); b.id = 'appBar';
  b.innerHTML = '<a href="app.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Beranda</a>';
  document.body.prepend(b);
})();
