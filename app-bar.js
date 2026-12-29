/* Dipakai semua halaman. Di browser: ajakan mengunduh aplikasi GPA LD. Di dalam aplikasi: tombol kembali ke Beranda. */
(() => {
  if (window.self !== window.top) return;
  const D = document, dasar = new URL('.', D.currentScript ? D.currentScript.src : location.href).href, ambil = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, simpan = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  // Menyimpan halaman di HP supaya tetap terbuka saat sinyal lemah.
  if ('serviceWorker' in navigator) navigator.serviceWorker.register(dasar + 'sw.js').catch(() => {});
  // Halaman yang belum membawa keterangan aplikasi tetap bisa dipasang.
  if (!D.querySelector('link[rel=manifest]')) [['link', { rel: 'manifest', href: dasar + 'app.webmanifest' }], ['link', { rel: 'apple-touch-icon', href: dasar + 'ikon/gpa-180.png' }], ['meta', { name: 'apple-mobile-web-app-title', content: 'GPA LD' }], ['meta', { name: 'apple-mobile-web-app-capable', content: 'yes' }], ['meta', { name: 'mobile-web-app-capable', content: 'yes' }]].forEach(([t, p]) => { const e = D.createElement(t); for (const k in p) e.setAttribute(k, p[k]); D.head.append(e); });
  const mandiri = navigator.standalone || matchMedia('(display-mode: standalone)').matches, beranda = !!window.APP_LD;
  let app = mandiri; try { app = app || sessionStorage.getItem('gpa_app') === '1'; } catch (e) {}
  const gaya = t => { const g = D.createElement('style'); g.textContent = t; D.head.append(g); return g; };

  /* ---------- memasang ---------- */
  const UA = navigator.userAgent, apel = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), droid = /Android/.test(UA), dalamAplikasi = /FBAN|FBAV|Instagram|Line\/|; wv\)/.test(UA);
  const kotak = '<svg viewBox="0 0 24 24" aria-label="Bagikan" role="img"><path d="M12 15V3M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg>';
  let ajakan = null, jendela = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ajakan = e; simpan('gpa_app_terpasang', null); });
  addEventListener('appinstalled', () => { ajakan = null; simpan('gpa_app_terpasang', '1'); tutupPita(); if (jendela) jendela.close(); });
  const langkah = () => dalamAplikasi ? ['Salin tautan di bawah.', apel ? 'Buka <b>Safari</b>, lalu tempel tautannya.' : 'Buka <b>Chrome</b>, lalu tempel tautannya.', 'Tekan <b>Unduh aplikasi</b> di halaman itu.']
    : apel ? ['Tekan tombol <b>Bagikan</b> ' + kotak + ' di Safari. Kalau tidak terlihat, tekan titik tiga dulu.', 'Geser ke bawah, pilih <b>Tambah ke Layar Utama</b>.', 'Tekan <b>Tambah</b>. Ikon GPA LD muncul di layar utama.']
    : droid ? ['Tekan <b>titik tiga</b> di kanan atas Chrome.', 'Pilih <b>Instal aplikasi</b> atau <b>Tambahkan ke layar utama</b>.', 'Tekan <b>Instal</b>. Ikon GPA LD muncul di layar utama.']
    : ['Buka halaman ini di <b>Chrome</b> atau <b>Edge</b>.', 'Tekan ikon <b>Instal</b> di ujung kanan kolom alamat.', 'Tekan <b>Instal</b>.'];
  async function buka() {
    if (ajakan) { const a = ajakan; ajakan = null; await a.prompt(); try { await a.userChoice; } catch (e) {} return; }
    if (!jendela) {
      gaya('#unduhGPA{border:0;border-radius:22px;padding:0;width:min(420px,calc(100vw - 28px));max-height:calc(100dvh - 28px);overflow:auto;background:#fff;color:#12291e;font:400 17px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;text-align:left}#unduhGPA::backdrop{background:#0b1c14b3}#unduhGPA *{box-sizing:border-box}#unduhGPA>div{padding:22px}#unduhGPA .a{display:flex;align-items:center;gap:14px;margin:0 0 14px}#unduhGPA .a img{width:64px;height:64px;border-radius:15px;flex:none}#unduhGPA h2{font:700 22px/1.2 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#12291e;margin:0;letter-spacing:0}#unduhGPA p{margin:2px 0 0;color:#4a6156;font-size:16px}#unduhGPA ol{margin:0 0 16px;padding:0 0 0 26px}#unduhGPA li{margin:0 0 12px;padding-left:4px}#unduhGPA li svg{width:22px;height:22px;vertical-align:-5px;fill:none;stroke:#1c6b40;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}#unduhGPA button{display:block;width:100%;min-height:50px;border:0;border-radius:14px;background:#17573d;color:#fff;font:700 17px/1 system-ui,Arial,sans-serif;cursor:pointer;margin:10px 0 0}#unduhGPA button.p{background:#e7f1ea;color:#17573d}#unduhGPA button:focus-visible{outline:3px solid #e0a100;outline-offset:2px}');
      jendela = D.createElement('dialog'); jendela.id = 'unduhGPA'; jendela.setAttribute('aria-labelledby', 'unduhJudul');
      jendela.innerHTML = '<div><div class="a"><img src="' + dasar + 'ikon/gpa-192.png" alt=""><div><h2 id="unduhJudul">Pasang GPA LD</h2><p>P2H, timesheet, RKH, dan laporan kerusakan dalam satu ikon.</p></div></div><ol>' + langkah().map(x => '<li>' + x + '</li>').join('') + '</ol>' + (apel ? '<p>Saat pertama dibuka dari ikon, masukkan kode sekali lagi.</p>' : '') + (dalamAplikasi || !(apel || droid) ? '<button type="button" data-s>Salin tautan</button>' : '') + '<button type="button" class="p" data-t>Tutup</button></div>';
      jendela.querySelector('[data-t]').onclick = () => jendela.close();
      const s = jendela.querySelector('[data-s]'); if (s) s.onclick = async () => { const u = dasar + 'app.html'; try { await navigator.clipboard.writeText(u); s.textContent = 'Tautan disalin'; } catch (e) { prompt('Salin tautan ini:', u); } };
      jendela.onclick = e => { if (e.target === jendela) jendela.close(); }; D.body.append(jendela);
    }
    jendela.showModal();
  }
  window.PasangGPA = { buka, mandiri };

  /* ---------- pita di atas halaman ---------- */
  let pita = null, gayaPita = null;
  function tutupPita() { if (pita) pita.remove(); if (gayaPita) gayaPita.remove(); pita = gayaPita = null; }
  if (beranda) return;
  if (app) {
    gaya('#appBar{position:sticky;top:0;z-index:900;height:calc(44px + env(safe-area-inset-top));padding:env(safe-area-inset-top) 6px 0;background:#0c2a1f;box-sizing:border-box;flex:none}#appBar a{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 12px;color:#fff;font:700 16px/1 system-ui,Arial,sans-serif;text-decoration:none}#appBar a:focus-visible{outline:3px solid #ffcb2e;outline-offset:-4px}#appBar svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}#layout{height:calc(100dvh - 44px - env(safe-area-inset-top))!important}@media print{#appBar{display:none}}');
    const b = D.createElement('div'); b.id = 'appBar';
    b.innerHTML = '<a href="' + dasar + 'app.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>Beranda</a>';
    D.body.prepend(b); return;
  }
  // Ditutup: muncul lagi setelah 7 hari. Sudah terpasang: tidak muncul.
  if (ambil('gpa_app_terpasang') === '1' || Date.now() - Number(ambil('gpa_unduh_tutup') || 0) < 6048e5) { addEventListener('beforeinstallprompt', () => { if (!pita && Date.now() - Number(ambil('gpa_unduh_tutup') || 0) >= 6048e5) pasangPita(); }); return; }
  pasangPita();
  function pasangPita() {
    gayaPita = gaya('#unduhPita{position:relative;z-index:900;display:flex;align-items:center;gap:10px;height:60px;padding:0 4px 0 12px;background:#0c2a1f;color:#fff;box-sizing:border-box;flex:none;width:100%;font:400 14px/1.25 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;text-align:left}#unduhPita img{width:40px;height:40px;border-radius:10px;flex:none}#unduhPita span{flex:1;min-width:0;color:#d5e6db}#unduhPita b{display:block;font-size:16px;color:#fff}#unduhPita button{border:0;cursor:pointer;height:44px;border-radius:12px;font:700 16px/1 system-ui,Arial,sans-serif;flex:none;margin:0;box-shadow:none}#unduhPita .u{background:#ffcb2e;color:#12291e;padding:0 18px;width:auto}#unduhPita .x{background:none;color:#fff;width:44px;padding:0;font-size:24px;font-weight:400}#unduhPita button:focus-visible{outline:3px solid #fff;outline-offset:-3px}#layout{height:calc(100dvh - 60px)!important}@media print{#unduhPita{display:none}}');
    pita = D.createElement('div'); pita.id = 'unduhPita'; pita.setAttribute('role', 'region'); pita.setAttribute('aria-label', 'Unduh aplikasi');
    pita.innerHTML = '<img src="' + dasar + 'ikon/gpa-192.png" alt=""><span><b>GPA LD</b>Aplikasi di layar utama</span><button type="button" class="u">Unduh</button><button type="button" class="x" aria-label="Tutup">×</button>';
    pita.querySelector('.u').onclick = buka; pita.querySelector('.x').onclick = () => { simpan('gpa_unduh_tutup', String(Date.now())); tutupPita(); };
    D.body.prepend(pita);
  }
})();
