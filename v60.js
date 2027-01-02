/* Dashboard V60: tema bersama, menu kaca, menu bawah di HP, dan lembar semua modul. Tidak mengambil atau mengubah data. */
(() => {
'use strict';
const D = document, H = D.documentElement, TEMA = { emas: 'Hijau Emas', terang: 'Hijau Terang', hutan: 'Hutan', biru: 'Biru Industrial', krem: 'Krem Lahan', gelap: 'Gelap Malam', kontras: 'Kontras Tinggi' };
const baca = (k, x) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? x : v; } catch (e) { return x; } }, tulis = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const berkas = location.pathname.split('/').pop() || 'index.html', dasbor = berkas === 'dashboard-v2.html', dalam = window.self !== window.top;
// Form lapangan dipakai di bawah matahari, jadi bawaannya tema terang sampai pemakai memilih sendiri.
const bawaan = /^(p2h|timesheet|mandor)\.html$/.test(berkas) ? 'terang' : 'emas';
const pasangTema = () => { const t = baca('gpa-v2-tema', bawaan); H.dataset.t = TEMA[t] ? t : bawaan; };
pasangTema(); H.classList.add('v60');
addEventListener('storage', e => { if (e.key === 'gpa-v2-tema' && !dasbor) pasangTema(); });

const el = (t, p, ...a) => { const e = D.createElement(t); for (const k in p || {}) { const v = p[k]; if (v === false || v == null) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); } e.append(...a.flat().filter(x => x != null && x !== false)); return e; };
const IK = { profil: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', rumah: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', rkh: 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5', kisi: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z', orang: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20a6 6 0 0 1 12 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6 6 0 0 1 3 5.5', lonceng: 'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4', cek: 'M9 4h6v3H9zM15 5h3v16H6V5h3M9 13l2 2 4-4', jam: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2', topi: 'M4 17a8 8 0 0 1 16 0M2 17h20v3H2zM12 5v6', kunci: 'M14.5 6.5a4 4 0 0 0-5.3 5L4 16.7 7.3 20l5.2-5.2a4 4 0 0 0 5-5.3L15 12l-3-3z', grafik: 'M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6', daftar: 'M4 6h16M4 12h16M4 18h10', sasaran: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', buku: 'M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14', tutup: 'M6 6l12 12M18 6L6 18', lipat: 'M15 6l-6 6 6 6', bawah: 'M6 9l6 6 6-6' };
const ikon = k => { const N = 'http://www.w3.org/2000/svg', s = D.createElementNS(N, 'svg'), p = D.createElementNS(N, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', IK[k]); s.append(p); return s; };

/* ---------- pesan singkat ---------- */
let pesanB = null, pesanW = 0;
function kabar(t) { if (!pesanB) { pesanB = el('div', { id: 'p60', role: 'status' }); D.body.append(pesanB); } const d = D.querySelector('dialog[open]') || D.body; if (pesanB.parentNode !== d) d.append(pesanB); pesanB.textContent = t; pesanB.classList.add('ada'); clearTimeout(pesanW); pesanW = setTimeout(() => pesanB.classList.remove('ada'), 2600); }
window.GPAKabar = kabar;

/* ---------- penanda menu bawah: Glow, Slide, Bounce, Morph ---------- */
const MODE = { glow: 'Glow', slide: 'Slide', bounce: 'Bounce', morph: 'Morph' };
const mode = () => { const m = baca('gpa-v60-tab', 'glow'); return MODE[m] ? m : 'glow'; };
// Letak dan lebar penanda dihitung dari tombol yang aktif, lalu dipakai ::after pada menu. Isi menu tidak ditambah apa pun.
function letak(n) {
  const a = n.querySelector('[aria-current]:not([aria-current=false])'); n.classList.toggle('tp60n', !a); if (!a || !n.offsetParent && getComputedStyle(n).position !== 'fixed') return;
  const r = n.getBoundingClientRect(), q = a.getBoundingClientRect(); if (!q.width) return; const penuh = H.dataset.tab === 'morph', w = penuh ? q.width : Math.min(38, q.width * .5);
  n.style.setProperty('--iw', w + 'px'); n.style.setProperty('--il', (q.left - r.left - n.clientLeft + n.scrollLeft + (q.width - w) / 2) + 'px');
}
const letakSemua = () => D.querySelectorAll('.tb60').forEach(letak);
function pasangMode() { H.dataset.tab = mode(); letakSemua(); }
function bilah(n) { if (!n) return; n.classList.add('tb60'); new MutationObserver(() => requestAnimationFrame(() => letak(n))).observe(n, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-current'] }); if (window.ResizeObserver) new ResizeObserver(() => letak(n)).observe(n); letak(n); }
H.dataset.tab = mode(); addEventListener('resize', letakSemua); addEventListener('storage', e => { if (e.key === 'gpa-v60-tab') pasangMode(); });

/* ---------- lembar semua modul ---------- */
const MODUL = [['dashboard-integrated.html', 'Dashboard', 'grafik'], ['./', 'RKH dan Realisasi', 'rkh'], ['operator-monitoring.html', 'Operator Monitoring', 'orang'], ['p2h.html', 'Form P2H', 'cek'], ['timesheet.html', 'Timesheet', 'jam'], ['mandor.html', 'Mandor', 'topi'], ['kelola.html', 'Workshop', 'kunci'], ['app.html#rekap', 'Rekap Askep', 'daftar'], ['panduan.html', 'Panduan Unit', 'buku']];
let lembar = null;
function isiLembar() {
  if (!dasbor) return [el('div', { class: 'u60' }, MODUL.map(([h, n, i]) => el('a', { href: h, 'aria-current': (h === './' ? 'index.html' : h.split('#')[0]) === berkas && 'page' }, ikon(i), el('span', {}, n))))];
  // Di dashboard, isinya selalu sama dengan menu samping supaya tidak ada dua daftar yang bisa berbeda.
  const hasil = []; let kisi = el('div', { class: 'u60' }); hasil.push(kisi);
  D.querySelectorAll('.sisi nav>*').forEach(x => {
    if (x.classList.contains('g60')) { kisi = el('div', { class: 'u60' }); hasil.push(el('h3', {}, x.dataset.n), kisi); return; }
    if (!x.matches('a,button')) return; const c = x.cloneNode(true); c.hidden = false; c.removeAttribute('title'); c.append(el('span', {}, [...c.childNodes].filter(n => n.nodeType === 3).map(n => { n.remove(); return n.textContent; }).join('').trim())); c.addEventListener('click', () => lembar.close()); kisi.append(c);
  });
  return hasil;
}
function bukaLembar() {
  if (!lembar) {
    lembar = el('dialog', { id: 's60', 'aria-label': 'Semua modul' }); D.body.append(lembar);
    lembar.addEventListener('click', e => { if (e.target === lembar) lembar.close(); });
    let y0 = null; lembar.addEventListener('touchstart', e => { y0 = lembar.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true });
    lembar.addEventListener('touchend', e => { if (y0 !== null && e.changedTouches[0].clientY - y0 > 90) lembar.close(); y0 = null; }, { passive: true });
  }
  const tema = el('select', { 'aria-label': 'Tema tampilan', onchange: e => { const p = D.getElementById('temaP'); if (dasbor && p) { p.value = e.target.value; p.dispatchEvent(new Event('change')); } else { tulis('gpa-v2-tema', e.target.value); pasangTema(); } kabar('Tema ' + TEMA[e.target.value] + ' dipakai'); } }, Object.entries(TEMA).map(([k, n]) => el('option', { value: k }, n)));
  tema.value = H.dataset.t;
  const efek = el('div', { class: 'e60', role: 'group', 'aria-label': 'Animasi menu bawah' }, Object.entries(MODE).map(([k, n]) => el('button', { type: 'button', 'aria-pressed': String(k === mode()), onclick: e => { tulis('gpa-v60-tab', k); pasangMode(); efek.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); kabar('Animasi menu: ' + n); } }, n)));
  lembar.replaceChildren(el('div', { class: 't60' }, el('b', {}, 'Semua modul'), el('button', { type: 'button', 'aria-label': 'Tutup', onclick: () => lembar.close() }, ikon('tutup'))), ...isiLembar(), el('label', { class: 'w60' }, 'Tema tampilan', tema), el('div', { class: 'w60 hanyaHp' }, 'Animasi menu bawah', efek));
  lembar.showModal();
}
const tombolModul = () => el('button', { type: 'button', id: 'b60', 'aria-label': 'Semua modul', title: 'Semua modul', onclick: bukaLembar }, ikon('kisi'), el('span', {}, 'Modul'));

/* ---------- dashboard ---------- */
function siapDasbor() {
  const sb = D.getElementById('sb'), nav = sb.querySelector('nav'), app = D.getElementById('app'), kecil = matchMedia('(max-width:980px)');
  // kelompok bisa dilipat
  let g = null; const tutup = new Set(baca('gpa-v60-tutup', []));
  const lipatG = (b, t) => { b.setAttribute('aria-expanded', String(!t)); let x = b.nextElementSibling; while (x && !x.classList.contains('g60')) { x.hidden = t; x = x.nextElementSibling; } };
  nav.querySelectorAll('h3').forEach(h => { const n = h.textContent.trim(), b = el('button', { type: 'button', class: 'g60', 'data-n': n, 'aria-expanded': 'true', onclick: () => { const t = b.getAttribute('aria-expanded') === 'true'; lipatG(b, t); t ? tutup.add(n) : tutup.delete(n); tulis('gpa-v60-tutup', [...tutup]); } }, n, ikon('bawah')); h.replaceWith(b); });
  nav.querySelectorAll('.g60').forEach(b => { if (tutup.has(b.dataset.n)) lipatG(b, true); });
  const isi = [...nav.children].filter(x => !x.classList.contains('g60')); isi.forEach(x => { x.title = x.title || x.textContent.trim(); });
  // cari modul
  const cari = el('input', { type: 'search', id: 'c60', placeholder: 'Cari modul', 'aria-label': 'Cari modul', autocomplete: 'off' });
  cari.addEventListener('input', () => { const q = cari.value.trim().toLowerCase(); nav.classList.toggle('q60', !!q); if (!q) { nav.querySelectorAll('.g60').forEach(b => lipatG(b, tutup.has(b.dataset.n))); isi[0].hidden = false; } else isi.forEach(x => { x.hidden = !x.textContent.toLowerCase().includes(q); }); });
  cari.addEventListener('keydown', e => { if (e.key === 'Enter') { const x = isi.find(i => !i.hidden); if (x) { x.click(); cari.value = ''; cari.dispatchEvent(new Event('input')); } } });
  nav.before(cari);
  D.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !kecil.matches) { e.preventDefault(); rel(false); cari.focus(); } });
  // rel ikon
  const rb = el('button', { type: 'button', id: 'r60', onclick: () => rel(!app.classList.contains('rel')) }, ikon('lipat'));
  const rel = b => { app.classList.toggle('rel', b); rb.setAttribute('aria-label', b ? 'Lebarkan menu' : 'Kecilkan menu'); rb.title = rb.getAttribute('aria-label'); tulis('gpa-v60-rel', b); };
  sb.querySelector('.mk').append(rb); rel(baca('gpa-v60-rel', false));
  // HP: menu bawah
  const ib = (v, n, i, fn) => el('button', { type: 'button', 'data-b': v, onclick: fn || (() => nav.querySelector('[data-v="' + v + '"]').click()) }, ikon(i), el('span', {}, n));
  const mb = el('nav', { id: 'n60', 'aria-label': 'Menu bawah' }, ib('dashboard', 'Beranda', 'rumah'), ib('rkh', 'RKH', 'rkh'), ib('modul', 'Modul', 'kisi', bukaLembar), ib('setuju', 'Persetujuan', 'cek', () => { const b = D.getElementById('stB'); if (!b.hidden) b.click(); else kabar(D.getElementById('stT').textContent.replace('…', '') || 'Memeriksa persetujuan'); }), ib('ntf', 'Profil', 'profil', () => D.getElementById('bl').click()));
  app.append(mb);
  const nb = D.getElementById('nb'), ln = el('i', { hidden: '' }); mb.lastChild.append(ln);
  const sn = D.getElementById('stN'), sb0 = D.getElementById('stB'), ls2 = el('i', { hidden: '' }); mb.children[3].append(ls2); const tandaS = () => { ls2.hidden = sb0.hidden; ls2.textContent = sn.textContent; }; new MutationObserver(tandaS).observe(sb0.parentNode, { attributes: true, childList: true, characterData: true, subtree: true }); tandaS();
  D.getElementById('rl').addEventListener('click', () => kabar('Memuat data terbaru'));
  D.getElementById('temaP').addEventListener('change', e => { if (!lembar || !lembar.open) kabar('Tema ' + TEMA[e.target.value] + ' dipakai'); });
  const tanda = () => { const kk = nav.querySelector('[aria-current]'); if (kk && sb.offsetParent) { const r = kk.getBoundingClientRect(), q = sb.getBoundingClientRect(); if (r.top < q.top || r.bottom > q.bottom) sb.scrollTop += r.top - q.top - q.height / 2; } ln.hidden = nb.hidden; ln.textContent = nb.textContent; const k = nav.querySelector('[aria-current]'); mb.querySelectorAll('button').forEach(b => { if (k && b.dataset.b === k.dataset.v) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); };
  new MutationObserver(tanda).observe(nav, { attributes: true, subtree: true, attributeFilter: ['aria-current'] }); new MutationObserver(tanda).observe(nb, { attributes: true, childList: true }); tanda();
  D.getElementById('hb').addEventListener('click', e => { if (kecil.matches) { e.stopImmediatePropagation(); bukaLembar(); } }, true);
}

/* ---------- workshop: ikon pada menu ---------- */
function siapKelola() {
  const m = D.getElementById('kmenu'), I = { Keputusan: 'cek', Workshop: 'kunci', Servis: 'jam', 'Suku cadang': 'kisi', BAST: 'rkh', Permintaan: 'daftar', Biaya: 'grafik', Riwayat: 'jam', Pengaturan: 'sasaran' };
  const pasang = () => [...m.children].forEach(b => { if (!b.querySelector('svg')) b.prepend(ikon(I[b.firstChild && b.firstChild.textContent] || 'daftar')); });
  new MutationObserver(pasang).observe(m, { childList: true }); pasang();
}

/* ---------- halaman RKH: menu dan ringkasan hari ini ---------- */
function siapRKH() {
  const $ = i => D.getElementById(i), ke = e => e.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  const B = [['rkh', 'RKH', 'rkh', () => { $('t1').click(); ke($('f')); }], ['real', 'Realisasi', 'cek', () => { $('t2').click(); ke($('f')); }], ['rekap', 'Rekap', 'daftar', () => ke($('rek'))], ['rkb', 'RKB RKT', 'sasaran', () => ke($('rk'))]];
  const n = el('nav', { id: 'n60', class: 'tetap', 'aria-label': 'Menu RKH' }, B.map(([k, t, i, fn]) => el('button', { type: 'button', 'data-b': k, onclick: fn }, ikon(i), el('span', {}, t)))); D.body.append(n);
  const k = el('section', { id: 'k60', 'aria-label': 'Ringkasan RKH hari ini', hidden: '' }); D.querySelector('main').prepend(k);
  const tandai = () => { const y = innerHeight * .4, a = e => e.getBoundingClientRect().top, v = a($('rk')) < y ? 'rkb' : a($('rek')) < y ? 'rekap' : $('t2').getAttribute('aria-pressed') === 'true' ? 'real' : 'rkh'; n.querySelectorAll('button').forEach(b => { if (b.dataset.b === v) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); };
  let antre = 0; addEventListener('scroll', () => { if (!antre) antre = requestAnimationFrame(() => { antre = 0; tandai(); }); }, { passive: true }); $('tab').addEventListener('click', () => setTimeout(tandai)); tandai();
  let lama = null; const num = v => parseFloat(String(v == null ? '' : v).replace(',', '.')) || 0, f = v => (Math.round(v * 10) / 10).toLocaleString('id-ID'), isi = v => String(v == null ? '' : v).trim() !== '';
  const hitung = () => {
    if (D.hidden || D.body.classList.contains('locked')) { k.hidden = true; return; } let s = null; try { s = localStorage.getItem('rkh-gpa-cache'); } catch (e) {} if (!s) { k.hidden = true; return; } k.hidden = false; if (s === lama) return; lama = s;
    let d; try { d = JSON.parse(s).data.rkh || []; } catch (e) { k.hidden = true; return; }
    const t = new Date(Date.now() + 324e5).toISOString().slice(0, 10), w = new Date(Date.now() + 324e5 - 6 * 864e5).toISOString().slice(0, 10), R = d.filter(x => x.tgl === t).flatMap(x => x.rows || []), S = R.filter(r => isi(r.rhk)), U = new Set(R.flatMap(r => (r.us || []).map(u => u.u).filter(Boolean))), T = d.filter(x => x.tgl >= w && x.tgl < t).flatMap(x => x.rows || []).filter(r => !isi(r.rhk));
    const hk = R.reduce((a, r) => a + num(r.hk), 0), rh = S.reduce((a, r) => a + num(r.rhk), 0);
    k.replaceChildren(...[['Kegiatan hari ini', f(R.length), new Set(d.filter(x => x.tgl === t).map(x => x.asl)).size + ' asisten mengisi', B[2][3]], ['Sudah realisasi', S.length + ' / ' + R.length, R.length ? Math.round(S.length / R.length * 100) + '% dari kegiatan' : 'Belum ada RKH', B[1][3]], ['HK hari ini', f(rh) + ' / ' + f(hk), 'realisasi dari rencana', B[2][3]], ['Unit di RKH', f(U.size), 'unit dipakai hari ini', B[2][3]], ['Tertunda 6 hari terakhir', f(T.length), T.length ? 'kegiatan belum realisasi' : 'semua sudah diisi', B[1][3], T.length]].map(([a, b, c, fn, aw]) => el('button', { type: 'button', class: aw ? 'aw' : '', onclick: fn }, el('small', {}, a), el('b', {}, b), el('small', {}, c))));
  };
  new MutationObserver(() => { hitung(); tandai(); }).observe(D.body, { attributes: true, attributeFilter: ['class'] }); setInterval(hitung, 4000); hitung();
}

D.addEventListener('DOMContentLoaded', () => {
  if (dalam) { D.body.classList.add('v60d'); if (window.name === 'v60') D.body.classList.add('v60f'); }
  if (dasbor) siapDasbor(); else if (berkas === 'index.html') siapRKH(); else if (berkas === 'kelola.html') siapKelola();
  ['n60', 'nav', 'kmenu'].forEach(i => bilah(D.getElementById(i)));
  if (!dasbor && !dalam) { const w = berkas === 'index.html' ? D.querySelector('header .btns') : D.querySelector('header>div'), b = tombolModul(); const k = D.getElementById('keluar'); k ? w.insertBefore(b, k) : w.append(b); }
});
})();
