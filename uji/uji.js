/* Tanda uji coba, supaya tidak tertukar dengan yang asli. */
(() => {
  if (window.self !== window.top) return;
  const g = document.createElement('style');
  g.textContent = '#ujiTanda{background:#b3261e;color:#fff;font:700 15px/30px system-ui,Arial,sans-serif;text-align:center;height:30px;flex:none;position:relative;z-index:901}body>#layout{height:calc(100dvh - 30px)!important}#appBar~#layout{height:calc(100dvh - 74px - env(safe-area-inset-top))!important}@media print{#ujiTanda{display:none}}';
  document.head.append(g); const d = document.createElement('div'); d.id = 'ujiTanda'; d.textContent = 'UJI COBA, bukan data asli';
  const a = document.getElementById('appBar'), h = location.pathname.endsWith('app.html') && document.querySelector('header'); (a || h) ? (a || h).after(d) : document.body.prepend(d);
})();
