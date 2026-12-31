/* Beranda aplikasi LD GPA: masuk satu pintu, pendaftaran, pintasan, dan pemasangan di HP. */
(() => {
'use strict';
const $ = i => document.getElementById(i), C = window.APP_LD, API = window.OPERATOR_API, isi = $('isi');
const IK = { rkh: 'M6 3h8l5 5v13H6zM14 3v5h5M9 13h7M9 17h5', ok: 'M9 4h6v3H9zM15 5h3v16H6V5h3M9 13l2 2 4-4', bbm: 'M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M8 7h4v4H8zM15 11h2a1.5 1.5 0 0 1 1.5 1.5V16a1.5 1.5 0 0 0 3 0V9l-3-3', das: 'M4 4v16h16M8 16v-4M12 16V8M16 16v-6', his: 'M4 12a8 8 0 1 0 3-6.2M4 4v4h4M12 8v4l3 2', buk: 'M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14', org: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0', trk: 'M7 20a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM18.5 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM11 17h5M7 12V5h6l2 6h5v4', p2h: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.500-1-8-4-8-9V6zM9 12l2 2 4-4', jam: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 3', alat: 'M14.5 6.5a4 4 0 0 0-5.300 5L4 16.700 7.300 20l5.200-5.200a4 4 0 0 0 5-5.300L15 12l-3-3z', awan: 'M7 18a4.500 4.500 0 0 1 .5-9 6 6 0 0 1 11.500 1.500A3.800 3.800 0 0 1 18.500 18z', dus: 'M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9', mata: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', uji: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M8 15h8' };
const M = 'operator-monitoring.html', KEL = false; // disembunyikan sementara sampai sinkronisasi bersama Workshop
const MENU = {
  p2h: ['p2h', 'P2H', 'Periksa unit sebelum jalan', 'p2h.html'], ts: ['jam', 'Timesheet', 'Jam, HM, BBM, dan hasil', 'timesheet.html'], mandor: ['ok', 'Mandor', 'Absensi, tugas, dan timesheet', 'mandor.html'],
  rkh: ['rkh', 'RKH', 'Rencana dan realisasi', './'], setuju: ['ok', 'Persetujuan', 'Yang menunggu Anda', M + '#setuju', 'setuju'], bbm: ['bbm', 'Bon BBM', 'Minta, periksa, dan pantau', M + '#bbm', 'bbm'], tugas: ['trk', 'Tugas', 'Unit dan paddock', M + '#tugas'], keg: ['org', 'Kegiatan', 'Siapa kerja di mana', M + '#monitoring'], his: ['his', 'Histori', 'Pekerjaan sebelumnya', M + '#histori'],
  das: ['das', 'Dashboard', 'Laporan, cuaca, dan unduhan', 'dashboard-integrated.html'], lapor: ['alat', 'Lapor breakdown', 'Jam, kerusakan, dan foto', 'kelola.html#lapor'], ws: ['alat', 'Workshop', 'Pantau perbaikan unit', 'kelola.html#workshop', 'ws'], servis: ['jam', 'Jadwal servis', 'Sisa HM tiap unit', 'kelola.html#servis'], pr: ['dus', 'Permintaan barang', 'Ajukan dan setujui', 'kelola.html#pr'],
  pan: ['buk', 'Cara pengisian', 'Panduan singkat', 'panduan.html'], lihat: ['mata', 'Lihat laporan', 'Rekap dan dashboard', 'tamu.html'], hasil: ['uji', 'Catat hasil uji', 'Berhasil atau ada kekurangan', 'hasil.html']
};
const PERAN = { Operator: ['p2h', 'ts', 'lapor', 'pan'], Mandor: ['mandor', 'lapor', 'ws', 'servis', 'pan'], Asisten: ['rkh', 'setuju', 'bbm', 'das', 'tugas', 'keg', 'his', 'lapor', 'ws', 'servis', 'pr', 'pan'], Kepala: ['setuju', 'bbm', 'das', 'rkh', 'keg', 'his', 'ws', 'servis', 'pr', 'pan'], KTU: ['setuju', 'das', 'bbm', 'pr', 'keg', 'his', 'pan'], Manager: ['setuju', 'das', 'pr', 'keg', 'his', 'pan'], Admin: ['das', 'setuju', 'bbm', 'rkh', 'keg', 'his', 'lapor', 'ws', 'servis', 'pr', 'pan'], Tamu: ['lihat', 'pan'], RKH: ['rkh', 'das', 'pan'] };
const JABATAN = [['Operator', 'Operator'], ['Mandor', 'Mandor'], ['Asisten', 'Staf (asisten lapangan)'], ['Kepala', 'Askep'], ['KTU', 'KTU'], ['Manager', 'Manager']], HP = p => ({ Operator: 'operator', Mandor: 'mandor', Tamu: 'tamu', Rekan: 'rekan' }[p] || 'staf'), NAMAJ = s => s.jenis || { Admin: 'Pengelola', Asisten: 'Staf', Kepala: 'Askep', RKH: 'Staf RKH' }[s.peran] || s.peran;
const simpan = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } }, baca = k => { try { return JSON.parse(simpan(k) || 'null'); } catch (e) { return null; } };
try { sessionStorage.setItem('gpa_app', '1'); } catch (e) {}
const el = (t, p, ...a) => { const e = document.createElement(t); for (const [k, v] of Object.entries(p || {})) v == null || v === false ? 0 : k === 'class' ? e.className = v : k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v === true ? '' : v); e.append(...a.flat(Infinity).filter(x => x != null && x !== false && x !== '')); return e; };
const ikon = k => { const N = 'http://www.w3.org/2000/svg', s = document.createElementNS(N, 'svg'), p = document.createElementNS(N, 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', IK[k]); s.append(p); return s; };
const salam = () => { const j = (new Date().getUTCHours() + 9) % 24; return 'Selamat ' + (j < 11 ? 'pagi' : j < 15 ? 'siang' : j < 18 ? 'sore' : 'malam'); };
const tombol = (t, fn, k) => { const b = el('button', { type: 'button', class: k, onclick: async () => { b.disabled = true; b.textContent = 'Memproses…'; kabar(''); try { await fn(); } catch (e) { kabar(e.message, true); } b.disabled = false; b.textContent = t; } }, t); return b; };
const kabar = (t, m) => { const e = $('kabar'); if (e) { e.textContent = t; e.className = m ? 'm' : ''; } };

/* ---------- akun ---------- */
async function kirim(url, q) { const c = new AbortController(), t = setTimeout(() => c.abort(), 45000); try { return await (await fetch(url, { method: 'POST', body: JSON.stringify(q), signal: c.signal })).json(); } catch (e) { throw Object.assign(new Error('Koneksi terputus. Periksa sinyal, lalu coba lagi.'), { jaringan: true }); } finally { clearTimeout(t); } }
/* Satu kode dicoba ke semua pintu, jadi orangnya tidak perlu tahu halaman mana yang harus dibuka. */
async function periksa(kode) {
  let pesan = '';
  for (const halaman of ['monitoring', 'p2h', 'mandor']) { const r = await kirim(API, { aksi: 'masuk', data: { kode, halaman } }); if (r && r.ok && r.data && r.data.peran) return { s: r.data }; pesan = pesan || r && r.pesan || ''; }
  const j = await kirim(C.rkh, { aksi: 'baca', kode, hash: '' }); if (j && j.ok) return { rkh: true, nama: j.data && j.data.saya && j.data.saya.nama || 'Staf' };
  throw new Error(pesan || j && j.pesan || 'Kode masuk tidak dikenal.');
}
async function masuk(kode) {
  kode = String(kode || '').trim().toUpperCase(); if (!kode) throw new Error('Isi kode masuk dulu.');
  const r = await periksa(kode), lama = baca('gpa_app_akun');
  if (r.rkh) { simpan('rkh-gpa-kode', JSON.stringify(kode)); simpan('gpa_app_akun', JSON.stringify(lama && lama.peran !== 'RKH' ? { ...lama, rkh: true } : { nama: r.nama, peran: 'RKH', rkh: true })); }
  else { const s = r.s, hp = HP(s.peran), a = { nama: s.nama, peran: s.peran, jenis: s.jenis || '', rkh: !!(baca('rkh-gpa-kode')) }; simpan('gpa_kode_' + hp, kode); if (hp === 'staf') { simpan('gpa_peran', s.peran); simpan('gpa_akunku', JSON.stringify([...(baca('gpa_akunku') || []).filter(x => x.kode !== kode), { kode, nama: s.nama, jabatan: NAMAJ(s) }].slice(-4))); } try { sessionStorage.setItem('gpa_sesi_' + hp, JSON.stringify(s)); } catch (e) {} simpan('gpa_app_akun', JSON.stringify(a)); }
  simpan('gpa_app_tunggu', null); simpan('gpa_app_peran', null);
}
function keluar() {
  if ((baca('rkh-gpa-antre') || []).length) return kabar('Belum bisa keluar. Ada RKH di HP ini yang belum terkirim.', true);
  if (!confirm('Keluar dari ' + C.nama + ' di HP ini?')) return;
  ['gpa_app_akun', 'gpa_app_peran', 'gpa_app_tunggu', 'gpa_kode_operator', 'gpa_kode_mandor', 'gpa_kode_staf', 'gpa_kode_kelola', 'gpa_kode_tamu', 'gpa_akunku', 'gpa_peran', 'gpa_sl_sesi', 'rkh-gpa-kode', 'rkh-gpa-cache'].forEach(k => simpan(k, null)); try { ['operator', 'mandor', 'staf', 'tamu', 'kelola'].forEach(k => sessionStorage.removeItem('gpa_sesi_' + k)); } catch (e) {} gambar();
}

/* ---------- pasang di HP ---------- */
const sudah = navigator.standalone || matchMedia('(display-mode: standalone)').matches, apel = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
let ajakan = null, atur = false; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ajakan = e; const p = $('pasang'); if (p) p.replaceWith(pasang()); }); addEventListener('appinstalled', () => { ajakan = null; $('pasang')?.remove(); });
function pasang() {
  if (sudah) return null;
  if (window.PasangGPA) return el('section', { class: 'k', id: 'pasang' }, el('h2', {}, 'Unduh aplikasi'), el('p', {}, 'Pasang ikon ' + C.nama + ' di layar utama. Buka sekali ketuk, juga saat sinyal lemah.' + (apel ? '' : ' Tekan lama ikonnya untuk pintasan.')), el('button', { type: 'button', class: 'u', onclick: () => window.PasangGPA.buka() }, 'Unduh aplikasi ' + C.nama));
  const L = apel ? ['Buka halaman ini di Safari.', 'Tekan tombol Bagikan (kotak dengan panah ke atas).', 'Pilih Tambah ke Layar Utama, lalu Tambah.'] : ['Buka halaman ini di Chrome.', 'Tekan titik tiga di kanan atas.', 'Pilih Instal aplikasi atau Tambahkan ke layar utama.'];
  return el('section', { class: 'k', id: 'pasang' }, el('h2', {}, 'Pasang di HP'), el('p', {}, 'Buka sekali ketuk dari layar utama, juga saat sinyal lemah.' + (apel ? '' : ' Setelah terpasang, tekan lama ikonnya untuk pintasan.')), ajakan ? tombol('Pasang aplikasi ' + C.nama, async () => { const a = ajakan; ajakan = null; await a.prompt(); gambar(); }, 'u') : el('ol', {}, L.map(x => el('li', {}, x))));
}

/* ---------- layar ---------- */
const masukan = (id, label, p) => el('label', {}, label, el('input', { id, ...p }));
let tab = 'masuk';
function layarMasuk(catatan) {
  document.body.className = 'gerbang'; $('sapa').textContent = C.nama; $('siapa').textContent = 'Land Development PT Global Papua Abadi';
  const T = baca('gpa_app_tunggu'); if (T) return layarTunggu(T);
  let isianLD;
  const kotak = el('div', { class: 'k' }, el('h1', {}, tab === 'masuk' ? 'Masuk' : 'Daftar akun'), el('p', {}, tab === 'masuk' ? 'Satu kode untuk semua menu sesuai jabatan Anda.' : 'Akun aktif setelah disetujui pengelola.'),
    el('div', { class: 'seg', role: 'group', 'aria-label': 'Masuk atau daftar' }, [['masuk', 'Masuk'], ['daftar', 'Daftar']].map(([k, t]) => el('button', { type: 'button', 'aria-pressed': String(tab === k), onclick: () => { tab = k; layarMasuk(); } }, t))),
    tab === 'masuk' ? [el('label', {}, 'Kode masuk', el('span', { class: 'lht' }, el('input', { id: 'kode', type: 'password', autocomplete: 'current-password', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'ABCD-1234', onkeydown: e => { if (e.key === 'Enter') $('bmasuk').click(); } }), el('button', { type: 'button', onclick: e => { const i = $('kode'), v = i.type === 'password'; i.type = v ? 'text' : 'password'; e.currentTarget.textContent = v ? 'Sembunyikan' : 'Lihat'; } }, 'Lihat'))), (() => { const b = tombol('Masuk', async () => { await masuk($('kode').value); gambar(); }, 'u'); b.id = 'bmasuk'; return b; })(), el('details', {}, el('summary', {}, 'Lupa kode?'), el('p', {}, 'Daftar lagi dengan nama yang sama, lalu minta pengelola mengaktifkannya. Kode baru menggantikan yang lama.'))]
      : [masukan('nama', 'Nama lengkap atau NIK', { autocomplete: 'name', maxlength: 80 }), el('label', {}, 'Jabatan', el('select', { id: 'jab' }, el('option', { value: '' }, 'Pilih jabatan'), JABATAN.map(j => el('option', { value: j[0] }, j[1])))), tombol('Daftar', async () => { const peran = $('jab').value, akun = isianLD?.(), nama = akun?.nama || $('nama').value.trim(); if (nama.length < 3) throw new Error('Isi nama lengkap atau NIK.'); if (!peran) throw new Error('Pilih jabatan dulu.'); const r = await kirim(API, akun ? {aksi:'daftarUlangLD',data:akun} : {aksi:'daftar',data:{peran,nama}}); if (!r?.ok || !r.data?.kode) throw new Error(r && r.pesan || 'Pendaftaran belum berhasil. Coba lagi.'); simpan('gpa_app_tunggu', JSON.stringify({ kode: r.data.kode, nama: r.data.nama || nama, peran })); layarMasuk(); }, 'u')],
    el('p', { id: 'kabar', role: 'alert', class: catatan ? 'm' : '' }, catatan || ''));
  isi.replaceChildren(...[kotak, el('div', { class: 'lain' }, el('a', { href: 'tamu.html' }, 'Masuk sebagai tamu'), el('a', { href: 'rekan.html' }, 'Rekan data')), pasang()].filter(Boolean));
  if (tab === 'daftar' && !C.uji) isianLD = window.DaftarLD?.pasang({
    nama:$('nama'), peran:$('jab'), muat:async () => (await kirim(API,{aksi:'namaDaftarLD'})).data
  });
}
/* Pendaftar melihat statusnya sendiri. Halaman masuk otomatis begitu akunnya diaktifkan. */
let jamCek;
function layarTunggu(T) {
  const akhir = T.kode.slice(-4), jab = (JABATAN.find(j => j[0] === T.peran) || [, T.peran])[1], cek = async diam => { try { await masuk(T.kode); gambar(); } catch (e) { if (!diam) kabar(e.jaringan ? e.message : 'Belum diaktifkan. Hubungi pengelola.', true); } };
  isi.replaceChildren(...[el('div', { class: 'k' }, el('h1', {}, 'Menunggu persetujuan'), el('p', {}, T.nama + ', ' + jab), el('div', { class: 'kd' }, el('span', {}, 'Kode masuk Anda'), el('b', {}, T.kode), el('span', {}, 'Catat dan jangan dibagikan.')), el('p', {}, 'Sebutkan hanya 4 angka terakhirnya, ', el('b', {}, akhir), ', kepada pengelola supaya akun diaktifkan.'), el('a', { class: 'u', href: 'https://wa.me/?text=' + encodeURIComponent('Mohon aktifkan akun ' + C.nama + ' saya.\nNama: ' + T.nama + '\nJabatan: ' + jab + '\n4 angka terakhir kode: ' + akhir), target: '_blank', rel: 'noopener' }, 'Minta lewat WhatsApp'), tombol('Periksa sekarang', () => cek(), 's'), el('p', { id: 'kabar', role: 'alert' }), el('button', { type: 'button', class: 'polos', onclick: () => { if (confirm('Batalkan dan kembali ke halaman masuk? Pastikan kodenya sudah dicatat.')) { simpan('gpa_app_tunggu', null); layarMasuk(); } } }, 'Kembali ke halaman masuk')), pasang()].filter(Boolean));
  clearInterval(jamCek); jamCek = setInterval(() => { if (!baca('gpa_app_tunggu')) return clearInterval(jamCek); if (!document.hidden && navigator.onLine) cek(true); }, 45000);
}
function menuku(A) { return (PERAN[A.peran] || PERAN.RKH).filter(k => KEL || !['lapor', 'ws', 'servis', 'pr'].includes(k)).concat(C.uji ? ['hasil'] : []); }
const kunciP = A => 'gpa_app_pintas_' + A.peran, pintasan = (A, L) => { const p = baca(kunciP(A)); return (Array.isArray(p) ? p.filter(k => L.includes(k)) : L.slice(0, Math.min(4, L.length - 1))); };
function ubin(k, besar) { const x = MENU[k]; return el('a', { class: besar ? 'pt' : 'kt', href: x[3], 'data-n': x[4] }, el('span', { class: 'ik' }, ikon(x[0])), el('span', {}, el('b', {}, x[1]), el('small', {}, x[2]))); }
function beranda(A) {
  document.body.className = ''; const L = menuku(A), P = pintasan(A, L); $('sapa').textContent = salam(); $('siapa').textContent = A.nama + ', ' + NAMAJ(A);
  const perluRKH = L.includes('rkh') && !baca('rkh-gpa-kode');
  isi.replaceChildren(...[!navigator.onLine && el('p', { class: 'luring', role: 'status' }, 'Tanpa sinyal. Halaman yang pernah dibuka tetap bisa dipakai.'),
    el('div', { class: 'jd' }, el('h1', {}, 'Pintasan'), el('button', { type: 'button', class: 'polos', onclick: () => { atur = !atur; beranda(A); } }, atur ? 'Selesai' : 'Atur')),
    atur ? el('div', { class: 'k' }, el('p', {}, 'Pilih paling banyak 6 menu yang paling sering Anda pakai.'), L.map(k => el('label', { class: 'pl' }, (() => { const c = el('input', { type: 'checkbox', onchange: () => { let q = pintasan(A, L).filter(x => x !== k); if (c.checked) { if (q.length >= 6) { c.checked = false; return kabar('Sudah 6 pintasan. Matikan satu dulu.', true); } q.push(k); } kabar(''); simpan(kunciP(A), JSON.stringify(q)); } }); c.checked = P.includes(k); return c; })(), ikon(MENU[k][0]), MENU[k][1])), el('p', { id: 'kabar', role: 'alert' }))
      : el('div', { class: 'pts' }, P.map(k => ubin(k, true)), !P.length && el('p', {}, 'Belum ada pintasan. Tekan Atur.')),
    perluRKH && el('details', { class: 'k' }, el('summary', {}, 'Sambungkan kode RKH'), el('p', {}, 'Cukup sekali, supaya RKH dan dashboard terbuka tanpa masuk lagi.'), masukan('krkh', 'Kode RKH', { autocapitalize: 'characters', autocomplete: 'off', placeholder: 'ABCD-1234' }), tombol('Sambungkan', async () => { const k = $('krkh').value.trim().toUpperCase(); if (!k) throw new Error('Isi kode RKH dulu.'); const j = await kirim(C.rkh, { aksi: 'baca', kode: k, hash: '' }); if (!j || !j.ok) throw new Error(j && j.pesan || 'Kode RKH tidak dikenal.'); simpan('rkh-gpa-kode', JSON.stringify(k)); beranda(A); }, 'u'), el('p', { id: 'kabar', role: 'alert' })),
    !atur && L.some(k => !P.includes(k)) && [el('h1', {}, 'Menu lain'), el('div', { class: 'kisi' }, L.filter(k => !P.includes(k)).map(k => ubin(k)))],
    pasang(), el('button', { type: 'button', class: 'polos', onclick: keluar }, 'Keluar atau ganti akun'), !$('kabar') && !atur && !perluRKH && el('p', { id: 'kabar', role: 'alert' })].flat().filter(Boolean));
  angka(A); lencana(); window.GPABreakdown && window.GPABreakdown.segar();
}
// Breakdown yang belum ditangani, dikirim oleh breakdown.js.
let bd = 0; const lencana = () => { const e = document.querySelector('[data-n=ws]'), m = e && e.querySelector('em'); if (m) m.remove(); if (e && bd) e.append(el('em', { 'aria-label': bd + ' breakdown belum ditangani' }, String(bd))); }; addEventListener('gpa-breakdown', e => { bd = e.detail.baru; lencana(); });
// Angka yang menunggu, juga di ikon aplikasi kalau HP mendukung.
async function angka(A) {
  if (HP(A.peran) !== 'staf' || A.peran === 'RKH' || !API) return; let s; try { s = JSON.parse(sessionStorage.getItem('gpa_sesi_staf') || 'null'); } catch (e) {}
  if (!s) { const k = simpan('gpa_kode_staf'); if (!k) return; try { const r = await kirim(API, { aksi: 'masuk', data: { kode: k, halaman: 'monitoring' } }); if (!r.ok) return; s = r.data; sessionStorage.setItem('gpa_sesi_staf', JSON.stringify(s)); } catch (e) { return; } }
  const minta = async aksi => { try { const r = await kirim(API, { aksi, data: {}, token: s.token }); return r.ok ? r.data : null; } catch (e) { return null; } }, [t, b] = await Promise.all([minta('tunggu'), minta('cekBBM')]), n = (t && t.jumlah || 0) + (['Kepala', 'Admin'].includes(A.peran) && b && b.jumlah || 0);
  [['setuju', t && t.jumlah], ['bbm', b && b.jumlah]].forEach(([k, v]) => { const e = document.querySelector('[data-n=' + k + ']'); if (e && v > 0 && !e.querySelector('em')) e.append(el('em', { 'aria-label': v + ' menunggu' }, String(v))); });
  try { n ? navigator.setAppBadge?.(n) : navigator.clearAppBadge?.(); } catch (e) {}
}
function gambar() { const A = baca('gpa_app_akun'); A ? beranda(A) : layarMasuk(); }
/* Yang sudah pernah masuk di P2H, Mandor, atau RKH tidak perlu mengisi kode lagi. */
async function mulai() {
  if (!baca('gpa_app_akun') && !baca('gpa_app_tunggu')) { const k = ['staf', 'mandor', 'operator'].map(h => simpan('gpa_kode_' + h)).find(Boolean) || baca('rkh-gpa-kode'); if (k) { document.body.className = 'gerbang'; isi.replaceChildren(el('div', { class: 'k' }, el('p', { role: 'status' }, 'Memuat akun Anda…'))); try { await masuk(k); } catch (e) { if (!e.jaringan) return layarMasuk(e.message); const h = ['staf', 'mandor', 'operator'].find(x => simpan('gpa_kode_' + x)); beranda({ nama: 'Tanpa sinyal', peran: h === 'operator' ? 'Operator' : h === 'mandor' ? 'Mandor' : h ? simpan('gpa_peran') || 'Asisten' : 'RKH', rkh: !!baca('rkh-gpa-kode') }); return; } } }
  gambar(); scrollTo(0, 0);
}
addEventListener('pageshow', e => { if (e.persisted) gambar(); }); ['online', 'offline'].forEach(n => addEventListener(n, () => { if (baca('gpa_app_akun') && !atur) gambar(); }));
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
mulai();
})();
