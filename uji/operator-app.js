/* Operator Monitoring LD. Dipakai bersama oleh p2h.html, timesheet.html, mandor.html, dan operator-monitoring.html */
(() => {
'use strict';
const $ = i => document.getElementById(i), isi = $('isi'), dlg = $('dlg');
// Semua teks dari database dipasang sebagai teks, bukan HTML.
const el = (t, p, ...anak) => {
  const e = document.createElement(t);
  for (const [k, v] of Object.entries(p || {})) {
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v;
    else if (k === 'value') e.value = v;
    else if (v === true) e.setAttribute(k, '');
    else if (v !== false && v != null) e.setAttribute(k, v);
  }
  e.append(...anak.flat(Infinity).filter(x => x != null && x !== false && x !== ''));
  return e;
};
const IKON = { bbm: 'M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M8 7h4v4H8zM15 11h2a1.5 1.5 0 0 1 1.5 1.5V16a1.500 1.500 0 0 0 3 0V9l-3-3', tugas: 'M9 4h6v3H9zM15 5h3v16H6V5h3M9 13l2 2 4-4', riwayat: 'M4 12a8 8 0 1 0 3-6.2M4 4v4h4M12 8v4l3 2', orang: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-3.5 2.500-6 6-6s6 2.500 6 6M16 5a3 3 0 0 1 0 6M18 14c2 .8 3 3 3 6', traktor: 'M7 20a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM18.500 20a2.500 2.500 0 1 0 0-5 2.500 2.500 0 0 0 0 5zM11 17h5M7 12V5h6l2 6h5v4', p2h: 'M12 3l8 3v6c0 5-3.500 8-8 9-4.500-1-8-4-8-9V6zM9 12l2 2 4-4', jam: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 3', grafik: 'M4 20V10M10 20V4M16 20v-7M21 20H3', surat: 'M6 3h9l4 4v14H6zM9 12h7M9 16h5', kunci: 'M6 11h12v10H6zM8 11V8a4 4 0 0 1 8 0v3', kamera: 'M4 8h4l1.500-3h5L16 8h4v11H4zM12 16.500a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7z', buku: 'M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14' };
const ikon = n => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'), p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true'); p.setAttribute('d', IKON[n]); s.append(p); return s; };
const pilih = (id, label, opsi, nilai, kosong) => {
  const s = el('select', { id }, kosong != null && el('option', { value: '' }, kosong), opsi.map(o => Array.isArray(o) ? el('option', { value: o[0] }, o[1]) : el('option', { value: o }, o)));
  s.value = nilai || '';
  if (kosong == null && !nilai && opsi.length) s.selectedIndex = 0;
  return el('label', {}, label, s);
};
const input = (id, label, p) => el('label', {}, label, el('input', { id, ...p }));
const cap = (t, k) => el('span', { class: 'cap ' + (k || '') }, t);
const memori = {};
const simpan = { baca(k) { try { return memori[k] || localStorage.getItem(k) || ''; } catch (e) { return memori[k] || ''; } }, tulis(k, v) { memori[k] = v; try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }, hapus(k) { delete memori[k]; try { localStorage.removeItem(k); } catch (e) {} } };
const draf = k => { try { return JSON.parse(simpan.baca(k) || 'null'); } catch (e) { return null; } };
const jamAja = s => String(s || '').slice(11, 16).replace(':', '.'), menitJam = s => /^\d\d:\d\d$/.test(s) ? +s.slice(0, 2) * 60 + +s.slice(3) : null;
const lamaMenit = (a, b) => a && b ? Math.max(0, Math.round((Date.parse(b.replace(' ', 'T')) - Date.parse(a.replace(' ', 'T'))) / 60000)) : '';
const barisJam = (label, isi, otomatis) => el('div', { class: 'jam' }, el('span', {}, label, otomatis && el('small', {}, 'otomatis')), el('b', {}, isi));
const tgl = s => s.split('-').reverse().join('/');
const angka = n => typeof n === 'number' ? n.toLocaleString('id-ID') : n;
let sesi = null, jamPesan;
/* Tiap link punya halaman sendiri: p2h, timesheet, mandor, monitoring. Semuanya memakai satu database. */
let HAL_INI = window.HALAMAN || 'monitoring';
const HALAMAN_ = { p2h: { judul: 'Form P2H', peran: ['Operator'], hp: 'operator' }, timesheet: { judul: 'Timesheet', peran: ['Operator'], hp: 'operator' }, mandor: { judul: 'Mandor', peran: ['Mandor'], hp: 'mandor' }, monitoring: { judul: 'Operator Monitoring', peran: ['Asisten', 'Kepala', 'KTU', 'Manager', 'Staf', 'HR', 'Admin'], hp: 'staf' }, tamu: { judul: 'Tamu', peran: ['Tamu'], hp: 'tamu' }, rekan: { judul: 'Sambungan Data', peran: ['Rekan'], hp: 'rekan' } };
const laman = () => HALAMAN_[HAL_INI];

function pesan(t, buruk) {
  clearTimeout(jamPesan);
  $('pesan').replaceChildren(t ? el('div', { class: buruk ? 'm' : '' }, t) : '');
  if (t) jamPesan = setTimeout(() => pesan(''), buruk ? 7000 : 3500);
}
const aman = p => p.catch(e => pesan(e.message, true));
const kirimJaringan = async q => {
  if (!window.OPERATOR_API) throw new Error('Sistem ini belum diaktifkan. Hubungi admin Land Development.');
  const { batas, ...isiQ } = q, c = new AbortController(), t = setTimeout(() => c.abort(), batas || (/Panduan$/.test(q.aksi) ? 240000 : 60000));
  try { return await (await fetch(window.OPERATOR_API, { method: 'POST', body: JSON.stringify(isiQ), signal: c.signal })).json(); } catch (e) { throw Object.assign(new Error('Koneksi terputus. Data belum terkirim, coba lagi.'), { jaringan: true }); } finally { clearTimeout(t); }
};
/* Supaya sekali ketuk langsung terbuka: jawaban terakhir ditampilkan dulu, lalu yang baru diambil di belakang layar. */
const BACA = new Set(['tugasSaya', 'manualSaya', 'dataMandor', 'daftarP2H', 'daftarSetuju', 'daftarHasil', 'monitoring', 'histori', 'bandingRKH', 'tugasStaf', 'laporanMandoran', 'rekapSah', 'daftarKomentar', 'daftarSambungan', 'sambunganSaya', 'dataInduk', 'warisan', 'daftarAkses', 'daftarSakit', 'daftarPanduan', 'daftarBBM', 'pilihanBBM']), PASIF = new Set(['cekBBM', 'statusBBM', 'tunggu', 'foto', 'ambilPanduan', 'formP2H', 'masuk', 'keluar', 'laporanSah', 'lihatMasuk', 'ambilSambungan', 'catatWaktu']);
const SIMPANAN = new Map(), kunciQ = (a, d) => a + '|' + JSON.stringify(d || {}), taruh = (a, d, isiD, segar) => SIMPANAN.set(kunciQ(a, d), { t: JSON.stringify(isiD), pada: Date.now(), segar: !!segar });
let layarKe = 0, tampilKe = 0, tersentuh = false, basi = null;
const minta0 = async (aksi, data, lalu, ulang) => {
  const batas = batasLuring(aksi, data); let r;
  try { r = await (window.GPA_KIRIM || kirimJaringan)({ aksi, data: data || {}, token: sesi && sesi.token, ...(lalu ? { lalu } : {}), ...(batas ? { batas } : {}) }); }
  catch (e) { const S = e.jaringan && salinan(aksi, data); if (S) { luring = S.pada; return S.d; } throw e; }
  if (r && r.ok) { if (OPERATOR()) luring = ''; salinHP(aksi, data, r.data); }
  // Sesi operator habis selama tanpa sinyal: masuk lagi diam-diam dengan kode yang diingat HP.
  if (r && r.habis && !ulang && OPERATOR() && sesi && simpan.baca(kunciKode())) {
    const m = await kirimJaringan({ aksi: 'masuk', data: { kode: simpan.baca(kunciKode()), halaman: HAL_INI } });
    if (m && m.ok) { sesi = m.data; sesiTab.tulis(sesi); ingatSesi(sesi); return minta0(aksi, data, lalu, true); }
  }
  if (r && r.ok) { if (!BACA.has(aksi) && !PASIF.has(aksi)) SIMPANAN.clear(); if (BACA.has(aksi)) taruh(aksi, data, r.data); if (lalu && r.lalu !== undefined) taruh(lalu[0], lalu[1], r.lalu, true); return r.data; }
  if (r && r.habis) { sesi = null; SIMPANAN.clear(); sesiTab.tulis(null); mulai(); }
  throw new Error(r && r.pesan || 'Server tidak menjawab.');
};
/* ===== Tanpa sinyal: hanya halaman P2H dan Timesheet ===== */
const A = window.GPAAntre, OPERATOR = () => !!A && ['p2h', 'timesheet'].includes(HAL_INI);
let luring = '';
const jamHP = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 16).replace('T', ' ');
const kunciSalin = (aksi, data) => aksi === 'tugasSaya' ? 'gpa_sl_tugas_' + simpan.baca(kunciKode()) : aksi === 'formP2H' ? 'gpa_sl_form_' + data.id : '';
const salinan = (aksi, data) => OPERATOR() && kunciSalin(aksi, data) ? draf(kunciSalin(aksi, data)) : null;
const batasLuring = (aksi, data) => !OPERATOR() ? 0 : salinan(aksi, data) || (aksi === 'masuk' && draf('gpa_sl_sesi')) ? 10000 : aksi === 'kegiatan' ? 25000 : 0;
const salinHP = (aksi, data, d) => {
  if (!OPERATOR() || !kunciSalin(aksi, data)) return;
  // Salinan form P2H yang tugasnya sudah selesai atau lewat dibuang supaya memori HP tidak penuh.
  if (aksi === 'tugasSaya') try { Object.keys(localStorage).map(k => k.replace(/^uji_/, '')).filter(k => /^gpa_sl_form_/.test(k) && !d.tugas.some(t => !t.p2h && k === 'gpa_sl_form_' + t.id)).forEach(k => simpan.hapus(k)); } catch (e) {}
  simpan.tulis(kunciSalin(aksi, data), JSON.stringify({ pada: jamHP(), d }));
};
const ingatSesi = s => { if (OPERATOR() && s.peran === 'Operator') simpan.tulis('gpa_sl_sesi', JSON.stringify({ kode: simpan.baca(kunciKode()), s })); };
const milikku = () => A ? A.daftar.filter(x => x.kode === simpan.baca(kunciKode())) : [];
// Laporan yang masih di HP langsung terlihat sudah diisi, supaya operator bisa lanjut ke timesheet.
const lapisi = d => {
  if (!OPERATOR()) return d;
  d.tugas.forEach(t => {
    const L = milikku().filter(x => x.tugas === t.id), p = !t.p2h && L.find(x => x.jenis === 'p2h'), w = (!t.timesheet || t.lama) && L.find(x => x.jenis === 'ts'), off = draf('gpa_off_' + t.id);
    if (p) { const D = p.data; t.p2h = true; t.boleh = /^Layak/.test(D.keputusan) && (!D.keputusanImp || /^Layak/.test(D.keputusanImp)); t.hmAwal = nomor(D.hm); t.antre = 'P2H'; }
    if (w) { t.timesheet = true; t.lama = null; t.persetujuan = 'Menunggu mandor'; t.antre = t.antre ? 'P2H dan timesheet' : 'Timesheet'; }
    t.tolak = L.some(x => x.galat);
    if (off && !t.timesheet) t.waktu = off;
  });
  return d;
};
const masukAntre = async (jenis, t, data, tambah) => {
  await A.simpan({ id: jenis + '|' + t.id, jenis, tugas: t.id, unit: t.unit, tanggal: t.tanggal, kode: simpan.baca(kunciKode()), nama: sesi.nama, pada: Date.now(), galat: '', data, ...tambah });
  SIMPANAN.clear(); tampilAntre();
};
const NAMAJ = { p2h: 'P2H', ts: 'Timesheet' };
async function kirimAntre(manual) {
  if (!A || !OPERATOR()) return; await A.siap; if (!A.daftar.length) return tampilAntre();
  let sukses = 0, putus = false;
  await A.sendiri(async () => {
    await A.segar(); const TOKEN = {};
    const mentah = async (x, aksi, data) => {
      const pakai = () => sesi && sesi.token && x.kode === simpan.baca(kunciKode()) && !TOKEN[x.kode] ? sesi.token : TOKEN[x.kode];
      const login = async () => { const m = await kirimJaringan({ aksi: 'masuk', data: { kode: x.kode, halaman: 'p2h' } }); if (!m || !m.ok) throw new Error(m && m.pesan || 'Kode operator ditolak.'); TOKEN[x.kode] = m.data.token; };
      if (!pakai()) await login();
      let r = await kirimJaringan({ aksi, data, token: pakai() }); if (r && r.habis) { await login(); r = await kirimJaringan({ aksi, data, token: pakai() }); }
      if (!r || !r.ok) throw new Error(r && r.pesan || 'Server tidak menjawab.'); luring = ''; return r.data;
    };
    // Kiriman lama mungkin sudah sampai walau jawabannya terputus, jadi periksa dulu di server.
    const sampai = async x => { const t = (await mentah(x, 'tugasSaya', {})).tugas.find(y => y.id === x.tugas); return !!t && (x.jenis === 'p2h' ? !!t.p2h : !!t.timesheet && !t.lama); };
    for (const x of [...A.daftar].sort((a, b) => a.pada - b.pada)) {
      if (x.galat && !manual) continue;
      if (x.jenis === 'ts' && A.daftar.some(y => y.jenis === 'p2h' && y.tugas === x.tugas)) continue;
      try {
        if (!await sampai(x)) {
          if (x.jenis === 'p2h') { const foto = {}; for (const k of x.fotoK) { if (!x.kirim[k]) { x.kirim[k] = await mentah(x, 'unggahFoto', { id: x.tugas, k, foto: x.draf.foto[k] }); await A.simpan(x); } foto[k] = x.kirim[k]; } await mentah(x, 'simpanP2H', { ...x.data, foto }); }
          else await mentah(x, 'simpanTimesheet', x.data);
        }
        await A.hapus(x.id); sukses++;
        (x.jenis === 'p2h' ? ['gpa_p2h2_'] : ['gpa_off_', 'gpa_akhir_', 'gpa_ts_']).forEach(k => simpan.hapus(k + x.tugas));
      } catch (e) { if (e.jaringan) { putus = true; break; } x.galat = e.message; await A.simpan(x); }
    }
  }).catch(e => { if (manual) pesan(e.message, true); });
  tampilAntre();
  if (sukses || A.daftar.some(x => x.galat)) { SIMPANAN.clear(); if (sesi && document.querySelector('[data-daftar]')) await operator(); }
  if (sukses) { pesan(sukses + ' laporan terkirim ke mandor.'); }
  else if (manual && putus) pesan('Belum ada sinyal. Laporan tetap tersimpan di HP.', true);
}
// Baris di bawah judul: berapa laporan yang masih di HP.
function tampilAntre() {
  if (!OPERATOR()) return; $('antreBar')?.remove(); const L = A.daftar, g = L.filter(x => x.galat); if (!L.length) return;
  $('pesan').before(el('div', { id: 'antreBar', class: g.length ? 'm' : '', role: 'status' }, el('span', {}, g.length ? g.length + ' laporan ditolak server' : L.length + ' laporan menunggu sinyal'), el('button', { type: 'button', onclick: lihatAntre }, g.length ? 'Perbaiki' : 'Lihat')));
}
function lihatAntre() {
  const K = simpan.baca(kunciKode());
  dlg.replaceChildren(el('div', { class: 'lembar' }, el('div', { class: 'baris', style: 'padding:0 0 10px' }, el('h2', { style: 'margin:0' }, 'Laporan di HP ini'), el('button', { type: 'button', onclick: () => dlg.close() }, 'Tutup')),
    el('p', { class: 'redup' }, 'Terkirim sendiri saat ada sinyal dan halaman P2H atau Timesheet terbuka. Jangan hapus data browser sebelum terkirim.'),
    A.daftar.map(x => el('div', { class: 'item' }, el('b', {}, NAMAJ[x.jenis] + ' ' + x.unit), el('div', { class: 'redup' }, x.nama + ' · ' + tgl(x.tanggal) + (x.jenis === 'p2h' && x.fotoK.length ? ' · ' + x.fotoK.length + ' foto' : '')),
      x.galat && [el('div', { class: 'info m', style: 'margin:8px 0' }, 'Ditolak: ' + x.galat), x.kode === K && sesi ? tombol('Perbaiki isian', () => perbaikiAntre(x), 'penuh') : el('p', { class: 'redup' }, 'Masuk sebagai ' + x.nama + ' untuk memperbaikinya.')])),
    tombol('Kirim sekarang', async () => { dlg.close(); await kirimAntre(true); }, 'utama penuh')));
  if (!dlg.open) dlg.showModal();
}
// Isian dikembalikan ke formulirnya, tidak ada yang diketik ulang.
async function perbaikiAntre(x) {
  if (x.jenis === 'p2h') simpan.tulis('gpa_p2h2_' + x.tugas, JSON.stringify({ ...x.draf, kirim: x.kirim, tahap: 'kirim' }));
  else simpan.tulis('gpa_ts_' + x.tugas + (x.versi ? '_' + x.versi : ''), JSON.stringify({ ...x.data, baris: x.data.baris.map(b => ({ ...b, koreksi: !!b.alasan })) }));
  await A.hapus(x.id); SIMPANAN.clear(); tampilAntre(); dlg.close();
  const h = x.jenis === 'p2h' ? 'p2h' : 'timesheet'; if (HAL_INI !== h) { location.href = h + '.html'; return; }
  const d = lapisi(await panggil('tugasSaya')), t = d.tugas.find(y => y.id === x.tugas); if (!t) throw new Error('Tugas ini sudah tidak ada. Hubungi mandor.');
  return h === 'p2h' ? formP2H(t) : formTS(t, d);
}
const infoLuring = () => luring && el('div', { class: 'info' }, el('b', {}, 'Tanpa sinyal. '), 'Tugas yang tampil adalah data ' + tgl(luring.slice(0, 10)) + ' pukul ' + jamAja(luring) + '.');
const panggil = async (aksi, data, lalu) => {
  if (!BACA.has(aksi)) return minta0(aksi, data, lalu);
  const k = kunciQ(aksi, data), s = SIMPANAN.get(k), umur = s ? Date.now() - s.pada : Infinity;
  if (s && s.segar && umur < 8000) { s.segar = false; return JSON.parse(s.t); }
  if (basi && umur < 1800000) { basi.push([aksi, data, s.t]); return JSON.parse(s.t); }
  const ke = layarKe, d = await minta0(aksi, data);
  return ke === layarKe ? d : new Promise(() => {}); // layar lain sudah dibuka, jawaban ini tidak menimpanya
};
document.addEventListener('pointerdown', e => { if (isi.contains(e.target)) tersentuh = true; }, true); document.addEventListener('input', () => { tersentuh = true; }, true);
async function buka(fn, senyap) {
  const ke = ++layarKe, B = basi = []; let p, timerMuat; pesan('');
  try { p = fn(); } finally { basi = null; }
  if (!B.length && !senyap) { const t = tampilKe; timerMuat = setTimeout(() => { if (ke === layarKe && t === tampilKe) isi.replaceChildren(el('div', { class: 'kartu', role: 'status' }, el('p', {}, 'Sedang mengambil data. Mohon tunggu…'), el('div', { class: 'muat', 'aria-label': 'Memuat' }, el('i'), el('i'), el('i')))); }, 60); }
  try { await p; } catch (e) { if (ke !== layarKe) return; if (sesi) isi.replaceChildren(el('div', { class: 'kartu' }, el('p', {}, e.message), el('button', { type: 'button', class: 'utama', onclick: () => buka(fn) }, 'Coba lagi'))); else pesan(e.message, true); return; } finally { clearTimeout(timerMuat); }
  if (!B.length || ke !== layarKe) return;
  const t = tampilKe; tersentuh = false; let beda = false;
  try { for (const [a, d, lama] of B) { const b = await minta0(a, d); taruh(a, d, b, true); if (JSON.stringify(b) !== lama) beda = true; } } catch (e) { return; }
  if (!beda || ke !== layarKe || t !== tampilKe) return;
  if (!tersentuh) { const y = scrollY; await fn(); scrollTo(0, y); return; }
  isi.prepend(el('button', { type: 'button', class: 'baru', onclick: () => buka(fn) }, 'Ada data baru. Tampilkan'));
}
// Sesudah layar pertama tampil, menu lain disiapkan satu per satu.
async function siapkan() {
  const t = sesi && sesi.token, L = { Mandor: [['daftarP2H'], ['daftarSetuju']], Asisten: [['laporanMandoran', { dari: '' }], ['tugasStaf', {}]], Kepala: [['laporanMandoran', { dari: '' }], ['monitoring', {}]], KTU: [['laporanMandoran', { dari: '' }], ['monitoring', {}]], Manager: [['laporanMandoran', { dari: '' }], ['monitoring', {}]], Admin: [['rekapSah', { tanggal: '' }], ['monitoring', {}], ['daftarAkses']], Tamu: [['laporanMandoran', { dari: '' }], ['monitoring', {}]] }[sesi && sesi.peran] || [];
  for (const [a, d] of L) { await new Promise(r => setTimeout(r, 400)); if (!sesi || sesi.token !== t) return; if (!SIMPANAN.has(kunciQ(a, d))) try { await minta0(a, d); } catch (e) { return; } }
}
// Tombol dikunci selama proses supaya data tidak terkirim dua kali.
const tombol = (teks, fn, kelas) => {
  const b = el('button', { type: 'button', class: kelas || '', onclick: async () => {
    b.disabled = true; b.textContent = 'Memproses…';
    try { await fn(); } catch (e) { pesan(e.message, true); }
    b.disabled = false; b.textContent = teks;
  } }, teks);
  return b;
};
const tampil = (...x) => { tampilKe++; document.querySelectorAll('.bar').forEach(b => b.remove()); isi.replaceChildren(...x.flat(Infinity).filter(Boolean)); scrollTo(0, 0); };

/* Pemilih dengan pencarian: ketik sebagian kode atau nama */
function cari(id, label, opsi, nilai, ubah, kosong = 'Pilih') {
  const D = opsi.map(o => Array.isArray(o) ? o : [o, o]), nama = v => (D.find(o => o[0] === v) || [, v])[1];
  const b = el('button', { type: 'button', id, class: 'pilih' });
  const pasang = v => { b.value = v || ''; b.textContent = v ? nama(v) : kosong; b.classList.toggle('k', !v); b.setAttribute('aria-label', label + ': ' + b.textContent); };
  pasang(nilai);
  b.onclick = () => {
    const kotak = el('input', { type: 'search', placeholder: 'Ketik untuk mencari', 'aria-label': 'Cari ' + label.toLowerCase() }), ul = el('ul', { tabindex: '-1', autofocus: true });
    const isiUl = () => {
      const q = kotak.value.toLowerCase().split(/\s+/).filter(Boolean), r = D.filter(o => q.every(k => o[1].toLowerCase().includes(k)));
      ul.replaceChildren(...(kosong !== 'Pilih' ? [['', kosong], ...r] : r).slice(0, 200).map(o => el('li', {}, el('button', { type: 'button', 'data-v': o[0], class: o[0] === b.value ? 'dipilih' : false, onclick: () => { pasang(o[0]); dlg.close(); ubah && ubah(o[0]); } }, o[1]))), r.length ? '' : el('li', {}, el('p', { style: 'padding:14px 0' }, 'Tidak ditemukan.')));
    };
    kotak.oninput = isiUl; isiUl();
    dlg.replaceChildren(el('div', { class: 'lembar' }, el('div', { class: 'baris', style: 'padding:0 0 10px' }, el('h2', { style: 'margin:0' }, label), el('button', { type: 'button', onclick: () => dlg.close() }, 'Tutup')), kotak, ul));
    dlg.showModal(); ul.focus({ preventScroll: true }); ul.querySelector('.dipilih')?.scrollIntoView({ block: 'center' });
  };
  return el('label', {}, label, b);
}
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });

function menu(daftar, kini) {
  if (daftar.length < 2) return $('nav').replaceChildren();
  $('nav').replaceChildren(...daftar.map(([k, n, i, fn]) => el('button', { type: 'button', 'aria-current': k === kini ? 'page' : false, onclick: e => { [...$('nav').children].forEach(b => b.removeAttribute('aria-current')); e.currentTarget.setAttribute('aria-current', 'page'); buka(fn); } }, ikon(i), n)));
}

/* Login: satu kode seperti di RKH. Kode diingat di HP sampai menekan Keluar. */
// Di dalam dashboard, laporan diunduh dari satu tempat: menu Unduh & Cetak.
const diDasbor = window.self !== window.top && !window.DEMO;
const kunciKode = () => 'gpa_kode_' + laman().hp;
async function mulai() {
  $('keluar').hidden = true; $('nav').replaceChildren(); $('siapa').textContent = 'Land Development · waktu WIT';
  document.querySelector('header .j').firstChild.textContent = laman().judul;
  const lama = !window.DEMO && !sesi && sesiTab.baca(); if (lama && laman().peran.includes(lama.peran)) { sesiTab.tulis(null); try { return await masukkan(lama); } catch (e) { sesi = null; } }
  if (HAL_INI === 'tamu' || HAL_INI === 'rekan') return gerbangTamu();
  let k = simpan.baca(kunciKode());
  // Pengelola yang sudah masuk di dashboard RKH tidak perlu masuk dua kali.
  if (!k && HAL_INI === 'monitoring' && !mulai.coba) { try { k = JSON.parse(localStorage.getItem('rkh-gpa-kode') || '""'); } catch (e) {} }
  if (k && !mulai.coba) { mulai.coba = true; tampil(el('p', {}, 'Memuat…')); try { return await masukKode(k); } catch (e) { formMasuk(k, e.message); return; } }
  formMasuk(k);
}
async function masukKode(k) {
  k = String(k || '').trim().toUpperCase(); if (!k) throw new Error('Isi kode masuk dulu.');
  const awal = { p2h: ['tugasSaya', {}], timesheet: ['tugasSaya', {}], mandor: ['dataMandor', {}], rekan: ['sambunganSaya', {}] }[HAL_INI] || { Asisten: ['daftarSetuju', {}], Admin: ['laporanMandoran', { dari: '' }] }[simpan.baca('gpa_peran')] || (HAL_INI === 'monitoring' && simpan.baca('gpa_peran') ? ['rekapSah', { tanggal: '' }] : undefined);
  let s; try { s = await panggil('masuk', { kode: k, halaman: HAL_INI }, awal); } catch (e) { const L = e.jaringan && OPERATOR() && draf('gpa_sl_sesi'); if (!L || L.kode !== k) throw e; s = L.s; }
  if (!laman().peran.includes(s.peran)) throw new Error('Kode ini untuk ' + s.peran.toLowerCase() + '. Buka link ' + (s.peran === 'Operator' ? 'P2H atau Timesheet' : s.peran === 'Mandor' ? 'Mandor' : s.peran === 'Tamu' ? 'Tamu' : s.peran === 'Rekan' ? 'Rekan' : 'Operator Monitoring') + '.');
  simpan.tulis(kunciKode(), k); ingatSesi(s); if (HAL_INI === 'monitoring') { simpan.tulis('gpa_peran', s.peran); ingatAkun(k, s); } return masukkan(s);
}
/* Satu orang bisa punya dua akun, misalnya staf sekaligus pengelola. HP mengingat keduanya dan bisa berpindah sekali ketuk. */
const AKUNKU = () => draf('gpa_akunku') || [], ingatAkun = (kode, s) => simpan.tulis('gpa_akunku', JSON.stringify([...AKUNKU().filter(x => x.kode !== kode && !(x.nama === s.nama && x.jabatan === jabatanKu(s))), { kode, nama: s.nama, jabatan: jabatanKu(s) }].slice(-4)));
const jabatanKu = s => s.jenis || ({ Admin: 'Pengelola', Asisten: 'Staf' }[s.peran] || s.peran);
function gantiAkun() {
  $('gantiAkun')?.remove(); const L = AKUNKU(); if (HAL_INI !== 'monitoring' || !sesi || L.length < 2) return;
  const kini = simpan.baca(kunciKode());
  document.querySelector('header').append(el('div', { id: 'gantiAkun', role: 'group', 'aria-label': 'Ganti akun' }, L.map(x => el('button', { type: 'button', 'aria-pressed': String(x.kode === kini), onclick: async e => { if (x.kode === kini) return; const b = e.currentTarget; b.textContent = 'Memuat…'; sesi = null; SIMPANAN.clear(); tungguKini = null; tungguPada = 0; try { await masukKode(x.kode); } catch (g) { simpan.tulis('gpa_akunku', JSON.stringify(AKUNKU().filter(y => y.kode !== x.kode))); pesan(g.message, true); mulai.coba = false; mulai(); } } }, x.jabatan))));
}
function formMasuk(k, catatan, baik) {
  const kabar = el('p', { id: 'kabar', role: 'status', class: 'info' + (baik ? '' : ' m'), hidden: !catatan }, catatan || ''), kata = (t, ok) => { kabar.textContent = t; kabar.className = 'info' + (ok ? '' : ' m'); kabar.hidden = !t; };
  const masuk = tombol('Masuk', async () => { kata(''); try { await masukKode($('kode').value); } catch (e) { kata(e.message); } }, 'utama penuh');
  const kotak = input('kode', 'Kode masuk', { autocomplete: 'off', autocapitalize: 'characters', spellcheck: 'false', placeholder: 'ABCD-1234', value: k || '', onkeydown: e => { if (e.key === 'Enter') masuk.click(); } });
  const satu = laman().peran[0];
  const rincian = el('details', { class: 'kartu' }, el('summary', {}, HAL_INI === 'monitoring' ? 'Staf, KTU, Manager belum punya kode? Daftar' : 'Belum punya kode? Daftar'),
    HAL_INI === 'monitoring' ? pilih('peran', 'Jabatan', [['Asisten', 'Staf (asisten lapangan)'], ['Kepala', 'Kepala (askep)'], ['KTU', 'KTU'], ['Manager', 'Manager'], ['Pengelola', 'Pengelola sistem'], ['Warisan', 'Pemegang akun warisan']], satu) : el('input', { id: 'peran', type: 'hidden', value: satu }),
    input('nama', 'Nama lengkap atau NIK', { autocomplete: 'name' }),
    tombol('Daftar', async () => {
      try { const r = await panggil('daftar', { peran: $('peran').value, nama: $('nama').value }); formMasuk(r.kode, 'Kode ' + r.nama + ': ' + r.kode + '. Catat dan jangan dibagikan. Minta pengelola mengaktifkan akun, lalu tekan Masuk.', true); simpan.tulis(kunciKode(), r.kode); } catch (e) { kata(e.message); }
    }, 'penuh'));
  tampil(el('div', { class: 'sempit' }, el('h1', {}, 'Masuk'), HAL_INI === 'monitoring' && el('p', { class: 'redup' }, 'Pengelola bisa memakai kode RKH yang sama.'), kabar, el('div', { class: 'kartu' }, kotak, masuk), rincian));
}
// Sesi disimpan selama tab terbuka, jadi pindah dari P2H ke Timesheet tidak perlu masuk lagi.
const sesiTab = { k: () => 'gpa_sesi_' + laman().hp, baca() { try { return JSON.parse(sessionStorage.getItem(this.k()) || 'null'); } catch (e) { return null; } }, tulis(s) { try { s ? sessionStorage.setItem(this.k(), JSON.stringify(s)) : sessionStorage.removeItem(this.k()); } catch (e) {} } };
function masukkan(s) {
  sesi = s; if (!window.DEMO) sesiTab.tulis(s); setTimeout(cekBBM, 700); $('keluar').hidden = false; $('siapa').textContent = s.nama + ' · ' + jabatanKu(s); gantiAkun(); if (HAL_INI !== 'monitoring') setTimeout(siapkan, 1500);
  if (location.hash === '#bbm' && PERANBBM.includes(s.peran)) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} return bbm(); }
  // Dibuka dari aplikasi LD GPA: langsung ke menunya.
  const tuju = { '#histori': () => histori(), '#monitoring': () => mandoran(), '#setuju': () => s.peran === 'Asisten' ? setuju() : sah(), '#tugas': s.peran === 'Asisten' && (() => tugasStaf()) }[location.hash];
  if (tuju && ['Asisten', 'Kepala', 'KTU', 'Manager', 'Admin'].includes(s.peran)) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {} return tuju(); }
  return ({ Operator: operator, Mandor: () => mandor('absensi'), Asisten: setuju, Kepala: () => sah(), KTU: () => sah(), Manager: () => sah(), Tamu: () => location.hash === '#komentar' ? komentar() : sah(), Rekan: rekan, Admin: () => mandoran() }[s.peran] || monitoring)();
}
$('keluar').onclick = async () => { const nunggu = OPERATOR() ? milikku().length : 0; if (nunggu && !confirm(nunggu + ' laporan Anda belum terkirim. Laporan tetap tersimpan di HP ini dan dikirim atas nama Anda saat ada sinyal. Keluar sekarang?')) return; if (OPERATOR()) { simpan.hapus('gpa_sl_sesi'); simpan.hapus(kunciSalin('tugasSaya')); luring = ''; } const t = sesi && sesi.token, kk = simpan.baca(kunciKode()); if (HAL_INI === 'monitoring') simpan.tulis('gpa_akunku', JSON.stringify(AKUNKU().filter(x => x.kode !== kk))); sesi = null; SIMPANAN.clear(); tungguKini = null; tungguPada = 0; layarKe++; $('gantiAkun')?.remove(); simpan.hapus(kunciKode()); sesiTab.tulis(null); mulai.coba = true; try { await panggil('keluar', { token: t }); } catch (e) {} mulai(); };
const salam = () => { const j = (new Date().getUTCHours() + 9) % 24; return 'Selamat ' + (j < 11 ? 'pagi' : j < 15 ? 'siang' : j < 18 ? 'sore' : 'malam'); };

/* ===== Operator ===== */
const alur = (n, tahap, gagal) => el('div', { class: 'alur' }, n.map((x, i) => el('span', { class: i < tahap ? 'ok' : i === tahap ? 'kini' + (gagal ? ' m' : '') : '' }, x)));
const tahapTugas = t => !t.p2h ? 1 : !t.timesheet || t.lama ? 2 : t.persetujuan === 'Menunggu mandor' ? 3 : t.persetujuan === 'Menunggu asisten' ? 4 : 5;
const MENUOP = k => menu([['tugas', HAL_INI === 'p2h' ? 'Isi P2H' : 'Isi timesheet', HAL_INI === 'p2h' ? 'p2h' : 'jam', operator], ['riwayat', 'Riwayat', 'riwayat', riwayat], ['panduan', 'Panduan', 'buku', panduan]], k);
const pindah = (hal, teks) => window.DEMO ? tombol(teks, () => window.GPA.buka(hal), 'utama penuh') : el('a', { class: 'tautan utama penuh', href: hal + '.html' }, teks);
let JENIS = '';
const segmen = (label, isi, kini, klik) => el('div', { class: 'opsi segmen', role: 'group', 'aria-label': label }, isi.map(([k, n]) => el('button', { type: 'button', 'aria-pressed': String(k === kini), onclick: e => { [...e.currentTarget.parentNode.children].forEach(b => b.setAttribute('aria-pressed', String(b === e.currentTarget))); klik(k); } }, n)));
const pilihJenis = kini => el('div', {}, el('b', {}, 'Pekerjaan hari ini'), segmen('Jenis pekerjaan', [['mekanis', 'Mekanis'], ['manual', 'Manual']], kini, k => { JENIS = k; buka(operator); }));
async function operator() {
  if (JENIS === 'manual') return manual();
  const d = lapisi(await panggil('tugasSaya'));
  if (!JENIS && d.manual.some(x => x.status === 'Berjalan')) { JENIS = 'manual'; return manual(); }
  JENIS = 'mekanis'; const batas = t => t.bisaIsi || t.lama || (t.timesheet && tahapTugas(t) < 5);
  MENUOP('tugas');
  const P = HAL_INI === 'p2h', siap = t => P ? !t.p2h : t.p2h && (!t.timesheet || !!t.lama);
  const T = d.tugas.filter(batas).sort((a, b) => siap(b) - siap(a)), perlu = T.filter(siap).length;
  tampil(el('div', { class: 'sempit', 'data-daftar': '1' }, el('h1', {}, salam()), infoLuring(), pilihJenis('mekanis'), d.manual.length > 0 && el('div', { class: 'info' }, d.manual.some(x => x.status === 'Berjalan') ? 'Pekerjaan manual masih berjalan. Buka pilihan Manual.' : 'Ada tugas manual dari mandor. Buka pilihan Manual.'), el('p', {}, T.length ? perlu ? perlu + (P ? ' P2H' : ' timesheet') + ' perlu diisi' : P ? 'Semua P2H sudah diisi' : 'Tidak ada timesheet yang perlu diisi' : 'Belum ada penugasan'), T.map(t => el('div', { class: 'kartu' },
    el('h2', { style: 'margin:0 0 4px;font-size:22px' }, t.unit), t.implement && el('p', { style: 'margin:0 0 4px;font-weight:600' }, 'dengan implement ' + t.implement), el('p', { style: 'margin:0' }, t.pekerjaan, el('br'), t.paddock.join(', ')),
    el('p', { class: 'redup', style: 'margin:4px 0 0' }, (t.tanggal === d.hariIni ? 'Hari ini' : tgl(t.tanggal)) + ' · ' + t.shift), alur(['Tugas', 'P2H', 'Timesheet', 'Mandor', 'Staf'], tahapTugas(t), t.lama),
    t.antre && el('div', { class: 'info' }, el('b', {}, t.antre + (t.tolak ? ' belum diterima server. ' : ' menunggu sinyal. ')), t.tolak && 'Tekan Perbaiki di atas. ', 'Mandor belum melihatnya.' + (/P2H/.test(t.antre) ? ' Kalau ada kerusakan, beri tahu mandor langsung.' : '')),
    t.p2h && !t.boleh && el('div', { class: 'info m' }, el('b', {}, 'Unit ditahan. '), 'Jangan dioperasikan. Lapor mandor atau workshop.' + (t.catatanPemeriksa ? ' Catatan mandor: ' + t.catatanPemeriksa : '')),
    t.lama && el('div', { class: 'info' }, el('b', {}, 'Dikembalikan. '), t.alasan),
    P && !t.p2h && t.panduan.map(p => tombolBuku('Pelajari ' + p.tipe, p)),
    P ? !t.p2h ? tombol(simpan.baca('gpa_p2h2_' + t.id) ? 'Lanjutkan P2H' : 'Mulai P2H', () => formP2H(t), 'utama penuh') : (!t.timesheet || t.lama) && pindah('timesheet', 'Buka Timesheet')
      : !t.p2h ? [el('div', { class: 'info' }, 'Isi P2H dulu sebelum timesheet.'), pindah('p2h', 'Buka Form P2H')] : t.lama ? tombol('Perbaiki timesheet', () => formTS(t, d), 'utama penuh') : !t.timesheet && tombol(t.waktu.length ? t.waktu.at(-1)[0] === 'mulai' ? 'Buka timesheet yang berjalan' : 'Lanjutkan timesheet' : 'Isi timesheet', () => formTS(t, d), 'utama penuh'))),
    !T.length && el('div', { class: 'kartu' }, el('b', {}, 'Belum ada tugas mekanis'), el('p', { style: 'margin:4px 0 0' }, 'P2H dan timesheet baru bisa diisi setelah mandor memberi tugas unit. Kalau hari ini bekerja tanpa unit, pilih Manual.')), tombol('Muat ulang', async () => { SIMPANAN.clear(); await operator(); })));
}
async function riwayat() {
  const d = lapisi(await panggil('tugasSaya')); MENUOP('riwayat');
  tampil(el('div', { class: 'sempit' }, el('h1', {}, 'Riwayat'), el('p', { class: 'redup' }, 'Tugas 30 hari terakhir'), el('div', { class: 'kartu' }, d.tugas.length ? d.tugas.map(t => el('div', { class: 'baris' }, el('div', {}, el('b', {}, tgl(t.tanggal) + ' · ' + t.unit), el('div', { class: 'redup' }, t.pekerjaan + ' · ' + t.lokasi),
    t.jamP2H[1] && el('div', { class: 'redup' }, 'P2H ' + (t.jamP2H[0] ? jamAja(t.jamP2H[0]) + ' sampai ' : 'dikirim ') + jamAja(t.jamP2H[1])), t.ts && el('div', { class: 'redup' }, t.ts.dok + ' · ' + t.meter + ' ' + t.ts.total + ' · OP ' + t.ts.op + ' jam'), t.temuan && el('details', {}, el('summary', { style: 'padding:8px 0' }, 'Temuan P2H'), t.temuan.split('; ').map(y => el('div', {}, y)))),
    el('div', {}, cap(t.p2h ? 'P2H sudah' : 'P2H tidak diisi', t.p2h ? '' : 'm'), t.antre && cap(t.antre + ' menunggu sinyal', 'k'), cap(t.timesheet ? t.persetujuan : 'Timesheet tidak diisi', t.persetujuan === 'Disetujui' ? '' : t.timesheet ? 'k' : 'm')))) : 'Belum ada riwayat.')));
}

/* Peta traktor: rute satu putaran searah jarum jam */
const TITIK = { A: [30, 92], B: [75, 22], C: [120, 92], D: [75, 236], E: [30, 176], F: [75, 146], G: [120, 176] };
function peta(huruf, status, klik) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 150 260'); s.setAttribute('role', 'group'); s.setAttribute('aria-label', 'Peta unit dari atas. Ketuk huruf untuk membuka bagian.');
  s.innerHTML = '<g fill="var(--muda)" stroke="var(--redup)" stroke-width="2"><rect x="60" y="40" width="30" height="78" rx="8"/><path d="M50 112h50l6 74H44z"/><rect x="66" y="186" width="18" height="24"/></g><g fill="var(--redup)"><rect x="32" y="50" width="16" height="40" rx="6"/><rect x="102" y="50" width="16" height="40" rx="6"/><rect x="18" y="128" width="24" height="68" rx="8"/><rect x="108" y="128" width="24" height="68" rx="8"/></g><path d="M30 92L48 40 75 22 102 40 120 92 134 160 116 214 75 236 36 212 30 176 75 146" fill="none" stroke="var(--hijau)" stroke-width="2.500" stroke-dasharray="5 5"/>';
  const gambar = () => {
    s.querySelectorAll('.z').forEach(z => z.remove());
    huruf.filter(h => TITIK[h]).forEach(h => {
      const g = document.createElementNS(s.namespaceURI, 'g'), c = document.createElementNS(s.namespaceURI, 'circle'), t = document.createElementNS(s.namespaceURI, 'text'), [x, y] = TITIK[h], st = status(h);
      c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 17); c.setAttribute('fill', st === 'kini' ? '#ffcf33' : st === 'ok' ? 'var(--hijau)' : 'var(--kartu)'); c.setAttribute('stroke', 'var(--hijau)'); c.setAttribute('stroke-width', 2);
      t.setAttribute('x', x); t.setAttribute('y', y + 6); t.setAttribute('text-anchor', 'middle'); t.setAttribute('font-size', 17); t.setAttribute('font-weight', 700); t.setAttribute('fill', st === 'kini' ? '#12291e' : st === 'ok' ? 'var(--diatas)' : 'var(--ink)'); t.textContent = h;
      g.setAttribute('class', 'z'); g.setAttribute('role', 'button'); g.setAttribute('tabindex', '0'); g.setAttribute('aria-label', 'Bagian ' + h); g.append(c, t); g.onclick = () => klik(h); g.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); klik(h); } }; s.append(g);
    });
  };
  gambar(); s.segar = gambar; return s;
}
async function kecilkan(f) {
  const u = URL.createObjectURL(f);
  try {
    const g = new Image(); g.src = u; await g.decode();
    const k = Math.min(1, 1000 / Math.max(g.naturalWidth, g.naturalHeight)), c = el('canvas'); c.width = Math.round(g.naturalWidth * k); c.height = Math.round(g.naturalHeight * k);
    c.getContext('2d').drawImage(g, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .6);
  } catch (e) { throw new Error('Foto tidak dapat dibaca. Coba ambil ulang.'); } finally { URL.revokeObjectURL(u); }
}

/* P2H: persiapan, unit, implement, greasing, kirim. Isian tersimpan sebagai draf di HP. */
async function formP2H(t) {
  const f = await panggil('formP2H', { id: t.id }), K = 'gpa_p2h2_' + t.id, LAYAK = f.keputusan[0];
  const S = Object.assign({ tahap: 'siap', bag: {}, aman: false, unit: {}, imp: {}, g: { status: '', konfig: {}, jawab: {}, catatan: '' }, foto: {}, hm: '', kep: '', kepImp: '', cat: '', nyata: false, kirim: {} }, draf(K));
  const TAHAP = [['siap', 'Persiapan'], ['unit', 'Unit'], ...(f.imp.length ? [['imp', 'Implement']] : []), ...(f.titik.length ? [['grease', 'Greasing']] : []), ['kirim', 'Kirim']];
  const DATA = { unit: f.item, imp: f.imp }, BAG = { unit: [...new Set(f.item.map(x => x.bagian))], imp: [...new Set(f.imp.map(x => x.bagian))] };
  const TEMUAN = f.kondisi.filter(x => x !== 'Baik' && x !== 'Tidak ada'), bersih = ['Baik', 'Tidak ada', 'Belum diuji'];
  const ada = (j, x) => S[j][x.no] || {}, masalah = v => !!v.s && !bersih.includes(v.s);
  const lengkap = (j, x) => { const v = ada(j, x); return !!v.s && v.s !== 'Temuan' && (!masalah(v) || (!!(v.c || '').trim() && fotoOk((j === 'unit' ? 'u' : 'i') + x.no, v.s, v))); };
  // Setiap kerusakan perlu dua foto: kerusakannya dan letaknya. Yang ditunda karena tidak aman tidak perlu difoto.
  const perluFoto = s => s === 'Hilang' ? ['L'] : ['Bocor', 'Aus', 'Retak', 'Rusak', 'Tidak normal'].includes(s) ? ['', 'L'] : [];
  const fotoOk = (kf, s, o) => perluFoto(s).every(a => S.foto[kf + a]) || (o.tf || '').trim().length > 2;
  const tanpa = o => (o.tf || '').trim().length > 2 ? 'tanpa foto: ' + o.tf.trim() : '';
  const kotakFoto = (kf, s, nama, o) => {
    const w = el('div'), g = () => { const p = perluFoto(s()); w.replaceChildren(...(!p.length ? [] : [el('b', { style: 'font-size:14px' }, 'Foto wajib'), el('div', { class: 'dua foto2' }, p.map(a => {
      const k = kf + a, judul = a ? 'Letak kerusakan' : 'Jenis kerusakan', ambil = el('input', { id: 'f' + k, type: 'file', accept: 'image/*', 'aria-label': judul + ' ' + nama, onchange: e => aman((async () => { const b = e.target.files[0]; if (!b) return; if (!S.foto[k] && Object.keys(S.foto).length >= 30) throw new Error('Foto paling banyak 30.'); S.foto[k] = await kecilkan(b); delete S.kirim[k]; catat(); g(); segarkan(); })()) });
      return el('div', { class: 'petakfoto' + (S.foto[k] ? ' ada' : '') }, el('label', {}, S.foto[k] ? el('img', { src: S.foto[k], alt: judul + ' ' + nama }) : ikon('kamera'), el('b', {}, judul), el('span', {}, S.foto[k] ? 'Ketuk untuk ganti' : a ? 'Dari jauh, posisinya terlihat' : 'Dari dekat, jelas'), ambil));
    })), !p.every(a => S.foto[kf + a]) && el('details', { open: !!o.tf }, el('summary', {}, 'Tidak bisa difoto?'), teks('t' + kf, 'Alasan', o, 'tf', { maxlength: 100, placeholder: 'Contoh: hanya terdengar suara' }))].filter(Boolean))); };
    g(); w.segar = g; return w;
  };
  const hitung = (j, b) => { const r = DATA[j].filter(x => !b || x.bagian === b); return [r.filter(x => lengkap(j, x)).length, r.length]; };
  const penuh = (j, b) => { const [a, z] = hitung(j, b); return a === z; };
  const kritis = j => DATA[j].filter(x => { const v = ada(j, x); return /^Ditunda/.test(v.s) || (x.kritis && v.s && v.s !== 'Baik' && !(v.s === 'Tidak ada' && /jika ada/i.test(x.item))); });
  const daftarTemuan = () => ['unit', 'imp'].flatMap(j => DATA[j].filter(x => masalah(ada(j, x))).map(x => ({ x, v: ada(j, x), j })));
  const berlaku = s => { if (!s) return true; const p = s.split('='); return p.length === 2 && p[1].split('|').includes(S.g.konfig[p[0]]); };
  const wajibG = () => f.titik.filter(x => x.syarat !== 'Opsional' && berlaku(x.syarat)), konfigOk = () => Object.keys(f.konfig).every(k => S.g.konfig[k]);
  const catatG = () => S.g.status === 'Belum jadwal' || f.titik.some(x => /belum/.test(S.g.jawab[x.no] || ''));
  const nippleRusak = x => /^Rusak/.test(S.g.jawab[x.no] || ''), rusakG = () => S.g.status === 'Dilakukan' ? f.titik.filter(x => nippleRusak(x) && (x.syarat === 'Opsional' || berlaku(x.syarat))) : [];
  S.g.foto = S.g.foto || {}; S.kirim = S.kirim || {};
  const kurangG = () => !S.g.status ? 'Pilih status greasing hari ini.' : !konfigOk() ? 'Pilih tipe unit untuk greasing.' : S.g.status === 'Dilakukan' && wajibG().some(x => !S.g.jawab[x.no]) ? 'Masih ada titik greasing yang belum diisi.' : catatG() && !S.g.catatan.trim() ? 'Tulis alasan titik yang belum di-grease.' : rusakG().some(x => !fotoOk('g' + x.no, 'Hilang', S.g.foto[x.no] || {})) ? 'Lengkapi foto letak nipple yang rusak.' : '';
  let infoDraf, segarkan = () => {};
  const catat = () => { const ok = simpan.tulis(K, JSON.stringify(S)); if (infoDraf) infoDraf.textContent = ok ? 'Draf tersimpan di HP' : 'Memori HP penuh. Jangan tutup halaman sebelum P2H terkirim.'; };
  const teks = (id, label, o, k, p) => el('label', {}, label, el('input', { id, value: o[k] || '', maxlength: 300, oninput: e => { o[k] = e.target.value; catat(); segarkan(); }, ...p }));
  const grup = (opsi, kini, fn, buruk = () => false, kelas = '') => { const b = el('div', { class: 'opsi' + kelas }, opsi.map(o => el('button', { type: 'button', class: buruk(o) ? 'k' : '', 'aria-pressed': String(kini === o), onclick: e => { [...b.children].forEach(x => x.setAttribute('aria-pressed', 'false')); e.currentTarget.setAttribute('aria-pressed', 'true'); fn(o); catat(); segarkan(); } }, o))); return b; };
  const satu = (j, x) => {
    const v = S[j][x.no] = S[j][x.no] || { s: '', c: '' }, bawah = el('div'), kf = (j === 'unit' ? 'u' : 'i') + x.no;
    const temu = () => {
      if (!masalah(v)) { delete S.foto[kf]; delete S.foto[kf + 'L']; delete v.tf; v.c = ''; return bawah.replaceChildren(); }
      const jenis = pilih('j' + kf, 'Jenis temuan', TEMUAN, v.s === 'Temuan' ? '' : v.s, 'Pilih jenis'); jenis.querySelector('select').onchange = e => { v.s = e.target.value || 'Temuan'; catat(); foto.segar(); segarkan(); };
      const foto = kotakFoto(kf, () => v.s, x.item, v);
      bawah.replaceChildren(el('div', { class: 'temu' }, !x.uji && jenis, teks('c' + kf, 'Catatan temuan', v, 'c', { placeholder: x.contoh ? 'Contoh: ' + x.contoh : 'Jenis dan letak kerusakan' }), foto));
    };
    temu();
    return el('div', { class: 'item', id: 'it' + kf }, el('h3', {}, el('span', {}, x.no), el('span', {}, x.item, x.kritis && ' ', x.kritis && cap('kritis', 'k'))), x.cara && el('div', { class: 'redup' }, x.cara),
      x.uji ? grup(f.uji, v.s, o => { v.s = o; temu(); }, o => o === 'Rusak') : grup(['Baik', 'Temuan', 'Tidak ada'], masalah(v) ? 'Temuan' : v.s, o => { v.s = o; temu(); }, o => o === 'Temuan'), bawah);
  };
  const ke = (tahap, bag) => { S.tahap = tahap; if (bag) S.bag[tahap] = bag; catat(); gambar(); };
  // Bagian kabin baru terbuka setelah semua pemeriksaan luar selesai.
  const terkunci = b => { const luar = BAG.unit.filter(x => /^[A-E]\./.test(x)); return /^[FG]\./.test(b) && !luar.every(x => penuh('unit', x)); };
  const buka = b => { if (terkunci(b)) return pesan('Selesaikan pemeriksaan luar A sampai E dulu, sebelum masuk kabin dan start.', true); ke('unit', b); };
  const maju = () => {
    const i = TAHAP.findIndex(x => x[0] === S.tahap), lanjut = TAHAP[i + 1];
    if (S.tahap === 'siap' && !S.aman) throw new Error('Pastikan unit sudah aman, lalu centang.');
    if (DATA[S.tahap]) {
      const j = S.tahap, b = S.bag[j], x = DATA[j].find(y => y.bagian === b && !lengkap(j, y));
      if (x) { const e = $('it' + (j === 'unit' ? 'u' : 'i') + x.no); if (e) e.scrollIntoView({ block: 'center' }); throw new Error(x.no + '. ' + x.item + (ada(j, x).s ? ': lengkapi jenis, catatan, dan foto kerusakan.' : ' belum diperiksa.')); }
      const sisa = BAG[j].find(y => !penuh(j, y)); if (sisa) return ke(j, sisa);
    }
    if (S.tahap === 'grease' && kurangG()) throw new Error(kurangG());
    ke(lanjut[0]);
  };
  const mundur = () => {
    const j = S.tahap, n = DATA[j] ? BAG[j].indexOf(S.bag[j]) : 0; if (n > 0) return ke(j, BAG[j][n - 1]);
    const i = TAHAP.findIndex(x => x[0] === j); return i ? ke(TAHAP[i - 1][0]) : operator();
  };
  const bukuUnit = t.panduan.find(p => p.jenis === 'Unit'), bukuImp = t.panduan.find(p => p.jenis === 'Implement');
  const HAL = {
    siap: () => [t.panduan.map(p => tombolBuku('Pelajari ' + p.tipe, p)), el('div', { class: 'kartu' }, barisJam('Tanggal', tgl(f.mulai.slice(0, 10))), barisJam('Mulai diperiksa', jamAja(f.mulai), true)), el('div', { class: 'kartu' }, el('dl', { class: 'data' }, [['Operator', f.info.nama], ['NIK', f.info.nik], ['Jabatan', f.info.jabatan], ['Mandor', f.info.mandor], ['Unit', t.unit + ' · ' + f.info.model], ['Jenis', f.info.jenis + ' · ' + f.info.brand], ['Implement', t.implement ? t.implement + ' · ' + f.info.implement : 'Tanpa implement'], ['Lokasi', t.lokasi], ['Tanggal', tgl(t.tanggal)], ['Shift', t.shift]].map(([a, b]) => el('div', {}, el('dt', {}, a), el('dd', {}, b))))),
      el('div', { class: 'info' }, 'Parkir rata, implement turun, rem parkir aktif, mesin mati, cabut kunci.'),
      el('div', { class: 'kartu' }, el('p', {}, el('b', {}, f.item.length + ' item unit'), f.imp.length ? ', ' + f.imp.length + ' item implement' : '', f.titik.length ? ', dan greasing' : '', '.', ['7M230', '8R310'].includes(f.form) ? '' : ' Form unit ini masih sementara.', f.imp.length ? ' Form implement masih sementara.' : ''),
        el('label', { class: 'cek' }, (() => { const c = el('input', { id: 'aman', type: 'checkbox', onchange: () => { S.aman = c.checked; catat(); } }); c.checked = S.aman; return c; })(), 'Unit sudah aman untuk diperiksa'))],
    cek: j => {
      const B = BAG[j]; if (!B.includes(S.bag[j]) || (j === 'unit' && terkunci(S.bag[j]))) S.bag[j] = B[0];
      const b = S.bag[j], h = x => x[0], chip = el('div', { class: 'chip' }), ringkas = el('p', { class: 'redup', 'aria-live': 'polite' });
      const p = j === 'unit' && peta(B.map(h), k => { const y = B.find(z => h(z) === k); return y === b ? 'kini' : penuh(j, y) ? 'ok' : ''; }, k => buka(B.find(z => h(z) === k)));
      segarkan = () => {
        chip.replaceChildren(...B.map(y => { const [a, z] = hitung(j, y); return el('button', { type: 'button', class: a === z ? 'ok' : '', 'aria-pressed': String(y === b), onclick: () => j === 'unit' ? buka(y) : ke(j, y) }, h(y) + ' ' + a + '/' + z); }));
        const [a, z] = hitung(j), n = DATA[j].filter(x => masalah(ada(j, x))).length; ringkas.textContent = a + ' dari ' + z + ' item selesai' + (n ? ' · ' + n + ' temuan' : ''); if (p) p.segar();
      };
      segarkan(); setTimeout(() => { const y = chip.querySelector('[aria-pressed=true]'); if (y) chip.scrollLeft = y.offsetLeft - chip.offsetLeft - 60; });
      return [el('div', { class: 'kartu' + (p ? ' peta' : '') }, p || '', el('div', {}, el('h2', { style: 'margin-top:0' }, b), ringkas, el('div', { class: 'info', style: 'margin:0' }, j === 'imp' ? 'Implement di tanah dan mesin mati. Jangan berada di bawah implement terangkat.' : /^[FG]\./.test(b) ? 'Sebelum start: netral atau PARK, PTO OFF, area aman.' : 'Mesin mati selama pemeriksaan luar.'),
        j === 'imp' ? bukuImp && tombolBuku('Lihat panduan implement', bukuImp) : bukuUnit && tombolBuku('Lihat gambar bagian ' + h(b), bukuUnit, h(b)))), chip, el('div', { class: 'kartu' }, DATA[j].filter(x => x.bagian === b).map(x => satu(j, x)))];
    },
    unit: () => HAL.cek('unit'), imp: () => HAL.cek('imp'),
    grease: () => {
      const G = S.g, bawah = el('div'), ttk = x => { const l = pilih('g' + x.no, x.no + '. ' + x.titik, f.nipple, G.jawab[x.no], 'Belum dipilih'); const o = G.foto[x.no] = G.foto[x.no] || {}, kf2 = kotakFoto('g' + x.no, () => nippleRusak(x) ? 'Hilang' : '', 'nipple ' + x.no, o); l.querySelector('select').onchange = e => { G.jawab[x.no] = e.target.value; if (!nippleRusak(x)) { delete S.foto['g' + x.no + 'L']; delete o.tf; } catat(); hitungG(); kf2.segar(); }; return el('div', {}, l, kf2); };
      const info = el('p', { 'aria-live': 'polite' }), hitungG = () => { const w = wajibG(); info.textContent = G.status === 'Dilakukan' ? w.filter(x => G.jawab[x.no]).length + ' dari ' + w.length + ' titik diisi' : w.length + ' titik belum jadwal'; };
      const g2 = () => {
        if (!G.status || !konfigOk()) return bawah.replaceChildren();
        const w = wajibG(), o = f.titik.filter(x => x.syarat === 'Opsional');
        bawah.replaceChildren(el('div', { class: 'kartu' }, info, G.status === 'Dilakukan' && [tombol('Semua ' + w.length + ' titik baik dan sudah di-grease', () => { w.forEach(x => { G.jawab[x.no] = 'Baik, sudah grease'; }); catat(); g2(); }, 'penuh'), [...new Set(w.map(x => x.bagian))].map(b => [el('h2', {}, b), w.filter(x => x.bagian === b).map(ttk)]), o.length && el('details', {}, el('summary', { style: 'padding:12px 0' }, 'Titik opsional (' + o.length + ')'), o.map(ttk))],
          teks('gcat', G.status === 'Belum jadwal' ? 'Alasan belum di-grease (wajib)' : 'Catatan (wajib jika ada titik yang belum)', G, 'catatan'))); hitungG();
      };
      g2();
      return [bukuUnit && tombolBuku('Lihat gambar titik greasing', bukuUnit, 'greasing'), el('div', { class: 'info' }, 'Mesin mati. Bersihkan nipple sebelum dan sesudah grease. Jangan paksa nipple tersumbat.'), el('div', { class: 'kartu' }, el('b', {}, 'Greasing hari ini'), grup(['Dilakukan', 'Belum jadwal'], G.status, o => { G.status = o; g2(); }), el('div', { class: 'dua', style: 'margin-top:14px' }, Object.entries(f.konfig).map(([k, v]) => { const l = pilih('k_' + k, 'Tipe ' + k.toLowerCase(), v, G.konfig[k], 'Pilih tipe'); l.querySelector('select').onchange = e => { G.konfig[k] = e.target.value; catat(); g2(); }; return l; }))), bawah];
    },
    kirim: () => {
      const a = hitung('unit'), b = hitung('imp'), T = daftarTemuan(), ku = kritis('unit').length, ki = kritis('imp').length, wg = f.titik.length ? wajibG() : [], sdh = S.g.status === 'Dilakukan' ? wg.filter(x => /sudah/.test(S.g.jawab[x.no] || '')).length : 0;
      if (ku && S.kep === LAYAK) S.kep = ''; if (ki && S.kepImp === LAYAK) S.kepImp = '';
      const kep = (judul, k, n) => el('div', { style: 'margin-bottom:18px' }, el('b', {}, judul), n > 0 && el('div', { class: 'info m', style: 'margin:8px 0 0' }, n + ' bagian kritis tidak baik atau ditunda, jadi tidak bisa dinyatakan layak.'), grup(f.keputusan.filter((o, i) => i || !n), S[k], o => { S[k] = o; }, o => o !== LAYAK, ' satu'));
      const awas = el('p', { class: 'redup', 'aria-live': 'polite' }); segarkan = () => { const n = Number(String(S.hm).replace(',', '.')); awas.textContent = f.meterLalu === '' ? '' : 'Terakhir tercatat ' + angka(f.meterLalu) + (S.hm && n < f.meterLalu ? '. Angka ini lebih kecil, periksa lagi.' : ''); }; segarkan();
      return [el('div', { class: 'angka' }, el('div', {}, el('b', {}, (a[0] + b[0]) + '/' + (a[1] + b[1])), 'Diperiksa'), el('div', { class: T.length ? 'k' : '' }, el('b', {}, String(T.length)), 'Temuan'), el('div', {}, el('b', {}, f.titik.length ? sdh + '/' + wg.length : '-'), 'Greasing')),
        T.length > 0 && el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, 'Temuan'), T.map(({ x, v, j }) => el('div', { class: 'baris' }, el('div', {}, el('b', {}, (j === 'imp' ? 'Implement ' : '') + x.no + '. ' + x.item), el('div', {}, v.s + ': ' + v.c)), el('button', { type: 'button', onclick: () => ke(j, x.bagian) }, 'Ubah')))),
        el('div', { class: 'kartu' }, barisJam('Mulai diperiksa', jamAja(f.mulai), true), el('div', { class: 'jam' }, el('span', {}, 'Jam kirim'), el('span', { class: 'redup' }, 'tercatat saat dikirim'))), el('div', { class: 'kartu' }, teks('hm', f.meter + ' awal', S, 'hm', { inputmode: 'decimal' }), awas, kep('Keputusan unit ' + t.unit, 'kep', ku), f.imp.length > 0 && kep('Keputusan implement ' + t.implement, 'kepImp', ki), teks('cat', 'Catatan tambahan', S, 'cat'),
          el('label', { class: 'cek' }, (() => { const c = el('input', { id: 'nyata', type: 'checkbox', onchange: () => { S.nyata = c.checked; catat(); } }); c.checked = S.nyata; return c; })(), 'Saya, ' + sesi.nama + ', memeriksa sendiri dan mengisi sesuai kondisi sebenarnya.'))];
    }
  };
  const kirim = async () => {
    if (!S.aman) { ke('siap'); throw new Error('Pastikan unit sudah aman, lalu centang.'); }
    for (const j of ['unit', 'imp']) { const b = BAG[j].find(y => !penuh(j, y)); if (b) { ke(j, b); throw new Error('Bagian ' + b + ' belum lengkap.'); } }
    if (f.titik.length && kurangG()) { const k = kurangG(); ke('grease'); throw new Error(k); }
    const foto = {}, isi = [...daftarTemuan().map(({ x, v, j }) => [(j === 'unit' ? 'u' : 'i') + x.no, v.s]), ...rusakG().map(x => ['g' + x.no, 'Hilang'])].flatMap(([k, s]) => perluFoto(s).map(a => k + a)).filter(k => S.foto[k]);
    const jawab = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { s: v.s, c: [v.c, masalah(v) && perluFoto(v.s).some(a => !S.foto[(o === S.unit ? 'u' : 'i') + k + a]) && tanpa(v)].filter(Boolean).join('; ').replace('; tanpa foto', ', tanpa foto') }]));
    const tg = rusakG().filter(x => !S.foto['g' + x.no + 'L']).map(x => 'nipple ' + x.no + ' ' + tanpa(S.g.foto[x.no])).join(', ');
    const data = { id: t.id, hm: S.hm, keputusan: S.kep, keputusanImp: S.kepImp, catatan: S.cat, jawab: jawab(S.unit), jawabImp: jawab(S.imp), greasing: { status: S.g.status, konfig: S.g.konfig, jawab: S.g.jawab, catatan: [S.g.catatan, tg].filter(Boolean).join(', ') }, pernyataan: S.nyata };
    try {
      // Foto dikirim satu per satu. Kalau sinyal putus, yang sudah terkirim tidak diulang.
      for (const [i, k] of isi.entries()) { if (!S.kirim[k]) { pesan('Mengirim foto ' + (i + 1) + ' dari ' + isi.length + '…'); S.kirim[k] = await panggil('unggahFoto', { id: t.id, k, foto: S.foto[k] }); catat(); } foto[k] = S.kirim[k]; }
      await panggil('simpanP2H', { ...data, foto });
    } catch (e) {
      if (!e.jaringan || !A) throw e;
      if (!(nomor(S.hm) > 0)) throw new Error('Isi ' + f.meter + ' awal.'); if (!S.kep || (f.imp.length && !S.kepImp)) throw new Error('Pilih keputusan dulu.'); if (!S.nyata) throw new Error('Centang pernyataan dulu.');
      const tanda = 'Diisi tanpa sinyal, selesai ' + jamHP().slice(11).replace(':', '.') + ' (jam HP)', layak = S.kep === LAYAK && (!f.imp.length || S.kepImp === LAYAK);
      await masukAntre('p2h', t, { ...data, catatan: [S.cat.slice(0, 295 - tanda.length), tanda].filter(Boolean).join('. ') }, { fotoK: isi, kirim: { ...S.kirim }, draf: JSON.parse(JSON.stringify(S)) });
      await operator(); return pesan('P2H tersimpan di HP dan terkirim sendiri saat ada sinyal.' + (layak ? '' : ' Unit jangan dioperasikan, beri tahu mandor langsung.'));
    }
    simpan.hapus(K); pesan('P2H terkirim ke mandor.'); await operator();
  };
  const gambar = () => {
    segarkan = () => {}; if (!TAHAP.some(x => x[0] === S.tahap)) S.tahap = 'siap';
    const i = TAHAP.findIndex(x => x[0] === S.tahap), h = HAL[S.tahap](); $('nav').replaceChildren(); pesan('');
    tampil(el('div', { class: 'sempit', style: 'padding-bottom:30px' }, el('div', { class: 'baris', style: 'border:0;padding:0 0 4px;flex-wrap:nowrap' }, el('h1', { style: 'margin:0' }, 'P2H ' + t.unit), el('button', { type: 'button', onclick: () => aman(operator()) }, 'Tutup')), alur(TAHAP.map(x => x[1]), i), h));
    infoDraf = el('small', {}, S.aman ? 'Draf tersimpan di HP' : 'Isian disimpan otomatis di HP');
    document.body.append(el('div', { class: 'bar' }, el('div', {}, infoDraf, el('div', { class: 'g' }, tombol('Kembali', async () => mundur()), S.tahap === 'kirim' ? tombol('Kirim P2H', kirim, 'utama') : tombol('Lanjut', async () => maju(), 'utama')))));
  };
  gambar();
}

/* Timesheet hari berjalan: Mulai, Ganti kegiatan, Selesai kerja, lalu lengkapi hasil. Jam dan HM tersimpan di server. */
const STATUS_N = { OP: 'Bekerja', ST: 'Menunggu', BD: 'Rusak', PM: 'Perawatan' };
const barisWaktu = t => { const b = []; let hm = t.hmAwal; t.waktu.forEach(([j, w, x]) => { x = x || {}; if (j === 'mulai') b.push({ hp: !!x.hp, status: x.status || (t.boleh ? 'OP' : 'BD'), mulai: w, selesai: '', awal: hm, akhir: '', lokasi: x.lokasi || t.lokasi, ket: x.ket || '' }); else if (b.length && !b.at(-1).selesai) { b.at(-1).selesai = w; if (x.hp) b.at(-1).hp = true; if (x.hm !== undefined) hm = x.hm; b.at(-1).akhir = x.hm !== undefined ? x.hm : ''; } }); return b; };
const bulat2 = n => Math.round(n * 100) / 100, nomor = v => Number(String(v).replace(',', '.')) || 0, lamaJam = b => { const a = menitJam(b.mulai), z = menitJam(b.selesai); return a === null || z === null ? 0 : ((z - a + 1440) % 1440) / 60; };
const ALASANHP = 'Tanpa sinyal, jam dari HP';
// Mengembalikan kalimat kalau timesheet masuk antrean, atau kosong kalau sudah terkirim.
const kirimTS = async (t, data) => {
  const antre = async () => { if (!String(data.bbmIsi).trim()) throw new Error('Isi BBM, tulis 0 jika tidak isi.'); if (!String(data.catatan).trim()) throw new Error('Isi keterangan kerja.'); await masukAntre('ts', t, data, { versi: t.lama ? t.lama.h.Versi : '' }); return 'Timesheet tersimpan di HP dan terkirim sendiri saat ada sinyal.'; };
  if (t.antre) { const x = await antre(); setTimeout(kirimAntre, 500); return x; }
  try { await panggil('simpanTimesheet', data); return ''; } catch (e) { if (!e.jaringan || !A) throw e; return antre(); }
};
function formTS(t, d) {
  const KE = 'gpa_ts_' + t.id + (t.lama ? '_' + t.lama.h.Versi : '');
  if (t.lama || draf(KE)) return koreksiTS(t, d);
  const K = 'gpa_akhir_' + t.id, S = draf(K) || { bbmIsi: '', bbmAwal: '', bbmAkhir: '', catatan: '', wo: t.wo || '', hasil: {} }, W = { status: t.boleh ? 'OP' : 'BD', lokasi: t.paddock[0], ket: '', hm: '' };
  let ganti = false;
  const catat = () => simpan.tulis(K, JSON.stringify(S)), des = { inputmode: 'decimal' };
  const isian = (o, k, id, label, p) => el('label', {}, label, el('input', { id, value: o[k] || '', oninput: e => { o[k] = e.target.value; if (o !== W) { catat(); total(); } }, ...p }));
  const status = ['OP', 'ST', 'BD', 'PM'].filter(k => t.boleh || k !== 'OP'), kotak = el('div', { class: 'angka', 'aria-live': 'polite' });
  // Tanpa sinyal, jam diambil dari HP. Sejak itu seluruh kegiatan tugas ini dicatat di HP sampai timesheet dikirim.
  const KO = 'gpa_off_' + t.id, catatHP = jenis => {
    const w = jamHP().slice(11), B = barisWaktu(t), akhir = B.at(-1);
    if (jenis !== 'mulai') { if (!String(W.hm).trim()) throw new Error('Isi ' + t.meter + ' sekarang.'); if (nomor(W.hm) < nomor(akhir.awal)) throw new Error(t.meter + ' tidak boleh lebih kecil dari ' + angka(nomor(akhir.awal)) + '.'); }
    if (jenis !== 'selesai' && W.status !== 'OP' && W.ket.trim().length < 3) throw new Error('Isi keterangan.');
    const N = [...t.waktu]; if (jenis !== 'mulai') N.push(['selesai', w, { hm: nomor(W.hm), hp: true }]); if (jenis !== 'selesai') N.push(['mulai', w, { status: W.status, lokasi: W.status === 'OP' ? W.lokasi : '', ket: W.ket, hp: true }]);
    if (!simpan.tulis(KO, JSON.stringify(N))) throw new Error('Memori HP penuh. Jam belum tersimpan.'); return N;
  };
  const kirim = async jenis => { let hp = !!draf(KO); if (hp) t.waktu = catatHP(jenis); else try { t.waktu = await panggil('kegiatan', { id: t.id, jenis, ...W }); } catch (e) { if (!A || !(e.jaringan || t.antre)) throw e; t.waktu = catatHP(jenis); hp = true; } W.hm = ''; W.ket = ''; ganti = false; gambar(); pesan(jenis === 'mulai' ? 'Jam masuk tercatat.' : jenis === 'ganti' ? 'Kegiatan berganti. Jam tercatat.' : 'Jam selesai tercatat. Lengkapi hasil kerja.'); if (hp) pesan('Tersimpan di HP dengan jam HP, karena tanpa sinyal.'); };
  const total = () => { const B = barisWaktu(t), jam = B.reduce((a, b) => a + lamaJam(b), 0), z = B.filter(b => b.akhir !== '').at(-1), ha = B.reduce((a, b, i) => a + (b.status === 'OP' ? nomor((S.hasil[i] || {}).output) : 0), 0); kotak.replaceChildren(...[[Math.round(jam * 10) / 10, 'Jam'], [z ? bulat2(nomor(z.akhir) - nomor(t.hmAwal)) : 0, t.meter], [bulat2(ha), 'Hasil']].map(([a, n]) => el('div', {}, el('b', {}, angka(a)), n))); };
  const pilihan = () => [el('b', {}, 'Kegiatan'), el('div', { class: 'opsi', style: 'margin:8px 0 14px;grid-template-columns:repeat(2,1fr)' }, status.map(k => el('button', { type: 'button', 'aria-pressed': String(W.status === k), class: k === 'OP' ? '' : 'k', onclick: () => { W.status = k; gambar(); } }, STATUS_N[k]))),
    W.status === 'OP' ? [el('b', {}, 'Paddock'), el('div', { class: 'opsi satu', style: 'margin:8px 0 6px' }, t.paddock.map((l, i) => el('button', { type: 'button', 'aria-pressed': String(W.lokasi === l), onclick: () => { W.lokasi = l; gambar(); } }, l + (i ? ' · tambahan ' + (t.tambahan[i - 1] || {}).o : '')))), el('p', { class: 'redup' }, 'Paddock lain harus ditambahkan mandor atau staf.')] : isian(W, 'ket', 'wk', 'Keterangan (wajib)', { maxlength: 200, placeholder: 'Contoh: selang hidrolik bocor' })];
  const kartuBaris = (b, i, akhir) => el('div', { class: 'item' }, el('div', { class: 'baris', style: 'border:0;padding:0' }, el('b', {}, b.mulai.replace(':', '.') + ' sampai ' + (b.selesai ? b.selesai.replace(':', '.') : 'sekarang')), cap(b.selesai ? STATUS_N[b.status] : STATUS_N[b.status] + ', berjalan', b.status === 'OP' ? '' : 'k')),
    el('div', { class: 'redup' }, [b.status === 'OP' && b.lokasi, b.ket, b.akhir !== '' && t.meter + ' ' + angka(nomor(b.awal)) + ' ke ' + angka(nomor(b.akhir))].filter(Boolean).join(' · ')),
    akhir && b.status === 'OP' && (S.hasil[i] = S.hasil[i] || { output: '', satuan: t.meter === 'KM' ? 'rit' : 'ha' }) && el('div', { class: 'dua', style: 'margin-top:10px' }, isian(S.hasil[i], 'output', 'o' + i, 'Hasil di paddock ini', des), isian(S.hasil[i], 'satuan', 'u' + i, 'Satuan', { maxlength: 20, placeholder: 'ha, rit, ton' })));
  const simpanAkhir = async () => {
    const B = barisWaktu(t), k = B.findIndex((b, i) => b.status === 'OP' && !String((S.hasil[i] || {}).output).trim());
    if (k >= 0) throw new Error('Isi hasil untuk ' + B[k].lokasi + '.');
    if (!S.catatan.trim()) throw new Error('Isi keterangan kerja.');
    if (B.some(b => b.akhir === '')) throw new Error('Ada ' + t.meter + ' yang belum tercatat. Tekan Koreksi jam atau ' + t.meter + '.');
    const luringTS = await kirimTS(t, { id: t.id, hm: B.at(-1).akhir, bbmIsi: S.bbmIsi, bbmAwal: S.bbmAwal, bbmAkhir: S.bbmAkhir, catatan: S.catatan, baris: B.map((b, i) => ({ ...b, wo: b.status === 'OP' ? S.wo : '', pekerjaan: t.pekerjaan, output: b.status === 'OP' ? S.hasil[i].output : '', satuan: b.status === 'OP' ? S.hasil[i].satuan : '', alasan: b.hp ? ALASANHP : '', ...(b.hp ? { koreksi: true } : {}) })) });
    if (!luringTS) { simpan.hapus(K); simpan.hapus(KO); } await operator(); pesan(luringTS || 'Timesheet terkirim ke mandor.');
  };
  const gambar = () => {
    const y = scrollY, B = barisWaktu(t), jalan = B.length && !B.at(-1).selesai, akhir = B.length && !jalan; $('nav').replaceChildren();
    const koreksi = tombol('Koreksi jam atau ' + t.meter, async () => { simpan.tulis(KE, JSON.stringify({ hm: B.length ? B.at(-1).akhir : '', bbmAwal: S.bbmAwal, bbmIsi: S.bbmIsi, bbmAkhir: S.bbmAkhir, catatan: S.catatan, baris: (B.length ? B : [{ status: W.status, mulai: '', selesai: '', awal: t.hmAwal, akhir: '', lokasi: W.lokasi, ket: '' }]).map((b, i) => ({ ...b, wo: S.wo, pekerjaan: t.pekerjaan, output: (S.hasil[i] || {}).output || '', satuan: (S.hasil[i] || {}).satuan || 'ha', alasan: b.hp ? ALASANHP : '', koreksi: b.hp || !b.mulai || !b.selesai })) })); koreksiTS(t, d); }, 'penuh');
    tampil(el('div', { class: 'sempit', style: 'padding-bottom:30px' }, el('div', { class: 'baris', style: 'border:0;padding:0 0 10px;flex-wrap:nowrap' }, el('h1', { style: 'margin:0' }, 'Timesheet ' + t.unit), el('button', { type: 'button', onclick: () => aman(operator()) }, 'Tutup')), el('p', { class: 'redup' }, tgl(t.tanggal) + ' · ' + t.shift + ' · ' + t.pekerjaan + (t.implement ? ' · ' + t.implement : '')),
      !t.boleh && el('div', { class: 'info m' }, 'Unit sedang ditahan, jadi Bekerja tidak bisa dipilih.'), B.length > 0 && kotak,
      !B.length ? el('div', { class: 'kartu' }, barisJam(t.meter + ' awal, dari P2H', angka(nomor(t.hmAwal))), el('div', { style: 'height:12px' }), pilihan(), tombol('Mulai sekarang', () => kirim('mulai'), 'utama penuh'), el('p', { class: 'redup', style: 'margin:10px 0 0' }, 'Jam masuk tercatat otomatis. Setelah itu halaman boleh ditutup dan dibuka lagi.')) : '',
      jalan ? el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, 'Sedang berjalan'), kartuBaris(B.at(-1), B.length - 1), isian(W, 'hm', 'whm', t.meter + ' sekarang', des), ganti ? [el('div', { class: 'info' }, 'Pilih kegiatan berikutnya. Jam kegiatan lama ditutup otomatis.'), pilihan(), tombol('Simpan ganti kegiatan', () => kirim('ganti'), 'utama penuh'), el('div', { style: 'height:8px' }), tombol('Batal', async () => { ganti = false; gambar(); }, 'penuh')] : el('div', { class: 'dua' }, tombol('Ganti kegiatan', async () => { ganti = true; gambar(); }), tombol('Selesai kerja', () => kirim('selesai'), 'utama')), !ganti && el('p', { class: 'redup', style: 'margin:10px 0 0' }, 'Tekan Ganti kegiatan saat pindah paddock, unit rusak, menunggu, atau perawatan.')) : '',
      B.length > (jalan ? 1 : 0) && el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, akhir ? 'Hasil kerja' : 'Kegiatan sebelumnya'), (jalan ? B.slice(0, -1) : B).map((b, i) => kartuBaris(b, i, akhir))),
      akhir ? [el('div', { class: 'kartu' }, isian(S, 'bbmIsi', 'bi', 'BBM isi (liter), tulis 0 jika tidak isi', des), el('div', { class: 'dua' }, isian(S, 'bbmAwal', 'ba', 'BBM awal, jika terbaca', des), isian(S, 'bbmAkhir', 'bz', 'BBM akhir, jika terbaca', des)), isian(S, 'wo', 'wo', 'No. WO', { maxlength: 60 }), isian(S, 'catatan', 'cat', 'Keterangan kerja (wajib)', { maxlength: 500 })),
        el('div', { class: 'kartu' }, el('b', {}, 'Masih lanjut bekerja?'), el('p', { class: 'redup' }, 'Kegiatan baru dimulai dari jam sekarang.'), ganti ? [pilihan(), tombol('Mulai lagi sekarang', () => kirim('mulai'), 'penuh')] : tombol('Lanjut kerja lagi', async () => { ganti = true; gambar(); }, 'penuh'))] : '', koreksi));
    total(); scrollTo(0, y);
    if (akhir) document.body.append(el('div', { class: 'bar' }, el('div', {}, el('small', {}, 'Menandatangani sebagai ' + sesi.nama), tombol('Simpan & tanda tangani', simpanAkhir, 'utama penuh'))));
  };
  gambar(); scrollTo(0, 0);
}

/* Form koreksi: dipakai kalau lupa menekan tombol atau timesheet dikembalikan */
function koreksiTS(t, d) {
  const K = 'gpa_ts_' + t.id + (t.lama ? '_' + t.lama.h.Versi : ''), L = t.lama && t.lama.h;
  const kosong = (a = {}) => ({ status: t.boleh ? 'OP' : 'BD', mulai: '', selesai: '', alasan: '', koreksi: true, awal: a.akhir || t.hmAwal, akhir: '', lokasi: t.lokasi, wo: a.wo || '', pekerjaan: t.pekerjaan, output: '', satuan: a.satuan || 'ha', ket: '' });
  const S = draf(K) || (L ? { hm: L.MeterAkhir, bbmAwal: L.BBMAwal, bbmIsi: L.BBMIsi, bbmAkhir: L.BBMAkhir, catatan: L.Catatan, baris: t.lama.detail.map(b => ({ status: b.Status, mulai: b.JamMulai, selesai: b.JamSelesai, awal: b.MeterAwal, akhir: b.MeterAkhir, lokasi: b.Lokasi, wo: b.NoWO, pekerjaan: b.Pekerjaan, output: b.Output, satuan: b.Satuan, ket: b.Keterangan, alasan: b.AlasanJam || '', koreksi: b.StatusJam !== 'Otomatis' })) }
    : { hm: '', bbmAwal: '', bbmIsi: '', bbmAkhir: '', catatan: '', baris: [kosong()] });
  const nom = v => Number(String(v).replace(',', '.')) || 0, menit = menitJam;
  const jamBaris = (b, i) => el('div', { class: 'jamkotak' }, b.koreksi ? [el('div', { class: 'dua' }, isian(b, 'mulai', 'm' + i, 'Jam mulai', { type: 'time' }), isian(b, 'selesai', 'e' + i, 'Jam selesai', { type: 'time' })), isian(b, 'alasan', 'j' + i, 'Alasan koreksi (wajib)', { maxlength: 200, placeholder: 'Contoh: tidak ada sinyal' })]
    : [barisJam('Mulai', b.mulai ? b.mulai.replace(':', '.') : '-', !!b.mulai), b.mulai && barisJam('Selesai', b.selesai ? b.selesai.replace(':', '.') : 'berjalan', !!b.selesai), tombol('Koreksi jam', async () => { b.koreksi = true; catat(); gambar(); }, 'penuh')]);
  const total = el('div', { class: 'angka', 'aria-live': 'polite' });
  const catat = () => { simpan.tulis(K, JSON.stringify(S)); jumlah(); };
  const jumlah = () => { let m = 0, o = 0; S.baris.forEach(b => { const a = menit(b.mulai), z = menit(b.selesai); if (a !== null && z !== null) m += (z - a + 1440) % 1440; o += nom(b.output); }); const h = S.hm ? Math.round((nom(S.hm) - nom(t.hmAwal)) * 100) / 100 : 0; total.replaceChildren(...[[Math.round(m / 6) / 10, 'Jam'], [h, t.meter], [Math.round(o * 100) / 100, 'Output']].map(([a, b]) => el('div', {}, el('b', {}, angka(a)), b))); };
  const isian = (o, k, id, label, p) => el('label', {}, label, el('input', { id, value: o[k] || '', oninput: e => { o[k] = e.target.value; catat(); }, ...p })), des = { inputmode: 'decimal' };
  const status = Object.entries(d.statusKerja).filter(([k]) => t.boleh || k !== 'OP').map(([k]) => k);
  const gambar = () => {
    const y = scrollY; $('nav').replaceChildren();
    tampil(el('div', { class: 'sempit', style: 'padding-bottom:30px' }, el('div', { class: 'baris', style: 'border:0;padding:0 0 10px;flex-wrap:nowrap' }, el('h1', { style: 'margin:0' }, (L ? 'Perbaiki ' : 'Koreksi ') + t.unit), el('button', { type: 'button', onclick: () => aman(operator()) }, 'Tutup')), el('p', { class: 'redup' }, tgl(t.tanggal) + ' · ' + t.shift + '. Jam yang diubah wajib diberi alasan dan terlihat mandor.'), !t.boleh && el('div', { class: 'info m' }, 'Unit sedang ditahan, jadi status OP tidak bisa dipilih.'), total,
      el('div', { class: 'kartu' }, el('div', { class: 'dua' }, el('label', {}, t.meter + ' awal (P2H)', el('input', { value: t.hmAwal, readonly: true, style: 'background:var(--muda)' })), isian(S, 'hm', 'hm', t.meter + ' akhir', des)), isian(S, 'bbmIsi', 'bi', 'BBM isi (liter)', des), el('div', { class: 'dua' }, isian(S, 'bbmAwal', 'ba', 'BBM awal, jika terbaca', des), isian(S, 'bbmAkhir', 'bz', 'BBM akhir, jika terbaca', des))),
      el('h2', {}, 'Detail pekerjaan'), S.baris.map((b, i) => {
        const O = el('div', { class: 'opsi', style: 'margin:0 0 14px;grid-template-columns:repeat(' + status.length + ',1fr)' }, status.map(k => el('button', { type: 'button', id: 's' + i + k, 'aria-pressed': String(b.status === k), class: k === 'OP' ? '' : 'k', onclick: () => { b.status = k; catat(); gambar(); } }, k)));
        return el('div', { class: 'kartu' }, el('div', { class: 'baris' }, el('b', {}, 'Baris ' + (i + 1) + ' · ' + (d.statusKerja[b.status] || '')), S.baris.length > 1 && el('button', { type: 'button', class: 'bahaya', onclick: () => { S.baris.splice(i, 1); catat(); gambar(); } }, 'Hapus')), jamBaris(b, i), O,
          el('div', { class: 'dua' }, isian(b, 'awal', 'a' + i, t.meter + ' awal', des), isian(b, 'akhir', 'z' + i, t.meter + ' akhir', des)),
          b.status === 'OP' && [cari('l' + i, 'Paddock', t.paddock, b.lokasi, v => { b.lokasi = v; catat(); }), el('div', { class: 'dua' }, isian(b, 'output', 'o' + i, 'Output', des), isian(b, 'satuan', 'u' + i, 'Satuan', { maxlength: 20, placeholder: 'ha, rit, ton' }))],
          isian(b, 'wo', 'w' + i, 'No. WO', { maxlength: 60 }), isian(b, 'ket', 'k' + i, b.status === 'OP' ? 'Keterangan' : 'Keterangan (wajib)', { maxlength: 500 }));
      }),
      S.baris.length < 10 && tombol('Tambah baris', async () => { const b = kosong(S.baris.at(-1)); b.koreksi = true; S.baris.push(b); catat(); gambar(); }, 'penuh'), el('div', { class: 'kartu', style: 'margin-top:12px' }, isian(S, 'catatan', 'cat', 'Keterangan kerja (wajib)', { maxlength: 500 })), !L && tombol('Batal koreksi', async () => { simpan.hapus(K); formTS(t, d); }, 'penuh')));
    jumlah(); scrollTo(0, y);
    document.body.append(el('div', { class: 'bar' }, el('div', {}, el('small', {}, 'Menandatangani sebagai ' + sesi.nama), tombol('Simpan & tanda tangani', async () => { const x = S.baris.findIndex(b => !b.mulai || !b.selesai); if (x >= 0) throw new Error('Baris ' + (x + 1) + ': jam mulai dan selesai belum lengkap.'); const luringTS = await kirimTS(t, { id: t.id, ...S, baris: S.baris.map(b => b.status === 'OP' ? b : { ...b, output: '', satuan: '' }) }); if (!luringTS) ['gpa_akhir_', 'gpa_off_'].forEach(k => simpan.hapus(k + t.id)); simpan.hapus(K); await operator(); pesan(luringTS || 'Timesheet terkirim ke mandor.'); }, 'utama penuh'))));
  };
  gambar(); scrollTo(0, 0);
}

/* ===== Pekerjaan manual: operator hanya mulai dan selesai, hasil dari mandor ===== */
const jamM = x => jamAja(x.mulai) + ' sampai ' + (x.selesai ? jamAja(x.selesai) : 'sekarang'), coaM = x => 'COA ' + x.kode + ' ' + x.coa;
async function manual() {
  JENIS = 'manual'; const d = await panggil('manualSaya'); MENUOP('tugas');
  const jalan = d.aktif.find(x => x.status === 'Berjalan'), tugas = d.aktif.filter(x => x.status === 'Ditugaskan'), F = { kode: '', nama: '', lokasi: '', alat: [], alatLain: '' }, isiBaru = el('div');
  let koreksi = false;
  const alat = gambar => [el('b', {}, 'Alat bantu hari ini'), el('div', { class: 'opsi', style: 'margin:8px 0 14px;grid-template-columns:repeat(2,1fr)' }, [...d.alat, 'Tidak ada'].map(a => el('button', { type: 'button', 'aria-pressed': String(F.alat.includes(a)), onclick: () => { F.alat = a === 'Tidak ada' ? F.alat.includes(a) ? [] : [a] : F.alat.includes(a) ? F.alat.filter(x => x !== a) : [...F.alat.filter(x => x !== 'Tidak ada'), a]; gambar(); } }, a))), el('label', {}, 'Tulis alat lain', el('input', { id: 'alain', value: F.alatLain, maxlength: 120, placeholder: 'Pisahkan dengan koma', oninput: e => { F.alatLain = e.target.value; } }))];
  const mulai = async id => { await panggil('mulaiManual', { ...F, id }); pesan('Pekerjaan dimulai. Jam tercatat.'); await manual(); };
  const LAIN = '_lain', baru = () => {
    const p = d.daftar.find(x => x.kode === F.kode);
    isiBaru.replaceChildren(cari('mk', 'Pekerjaan', [...d.daftar.map(x => [x.kode, x.nama]), [LAIN, 'Tidak ada di daftar, ketik sendiri']], F.kode, v => { F.kode = v; baru(); }), F.kode === LAIN ? el('label', {}, 'Nama pekerjaan', el('input', { id: 'mn', value: F.nama, maxlength: 80, placeholder: 'Contoh: Assessment paddock', oninput: e => { F.nama = e.target.value; } })) : '',
      F.kode ? el('div', { class: 'info', style: 'background:var(--muda);color:inherit' }, p ? [el('b', {}, 'COA ' + p.kode), ' ' + p.coa] : [el('b', {}, 'COA ' + d.support), ' Support Operations. Nama yang diketik masuk ke keterangan.']) : '', cari('ml', 'Paddock', d.lokasi, F.lokasi, v => { F.lokasi = v; }), ...alat(baru), tombol('Mulai sekarang', () => { if (F.kode === LAIN && F.nama.trim().length < 3) throw new Error('Ketik nama pekerjaan.'); return mulai(); }, 'utama penuh'));
  };
  const kartuTugas = x => { const k = el('div', { class: 'kartu' }), g = () => k.replaceChildren(cap('Tugas dari mandor'), el('h2', { style: 'margin:8px 0 4px' }, x.pekerjaan), el('p', {}, x.lokasi, el('br'), el('span', { class: 'redup' }, coaM(x))), ...alat(g), tombol('Mulai sekarang', () => mulai(x.id), 'utama penuh')); g(); return k; };
  const K = el('div'), kartuJalan = () => K.replaceChildren(el('div', { class: 'kartu' }, cap('Berjalan', 'k'), el('h2', { style: 'margin:8px 0 4px' }, jalan.pekerjaan), el('p', {}, jalan.lokasi, el('br'), el('span', { class: 'redup' }, coaM(jalan))), barisJam('Mulai', (jalan.tanggal === d.hariIni ? '' : tgl(jalan.tanggal) + ' ') + jamAja(jalan.mulai), true), barisJam('Alat bantu', jalan.alat), el('div', { style: 'height:12px' }),
    koreksi ? [el('div', { class: 'dua' }, input('kj', 'Jam mulai', { type: 'time', value: jalan.mulai.slice(11, 16) }), input('ks', 'Jam selesai', { type: 'time' })), input('ka', 'Alasan koreksi (wajib)', { maxlength: 200, placeholder: 'Contoh: lupa menekan Selesai' }), tombol('Simpan jam', async () => { await panggil('selesaiManual', { id: jalan.id, mulai: $('kj').value === jalan.mulai.slice(11, 16) ? '' : $('kj').value, selesai: $('ks').value, alasan: $('ka').value }); pesan('Jam tersimpan.'); await manual(); }, 'utama penuh'), tombol('Batal', async () => { koreksi = false; kartuJalan(); }, 'penuh')]
      : [tombol('Selesai sekarang', async () => { await panggil('selesaiManual', { id: jalan.id }); pesan('Pekerjaan selesai. Hasilnya diisi mandor.'); await manual(); }, 'utama penuh'), el('div', { style: 'height:8px' }), tombol('Koreksi jam', async () => { koreksi = true; kartuJalan(); }, 'penuh')], el('p', { class: 'redup', style: 'margin:10px 0 0' }, 'Hasil kerja diisi oleh mandor.')));
  if (jalan) kartuJalan(); else baru();
  tampil(el('div', { class: 'sempit' }, el('h1', {}, salam()), pilihJenis('manual'), jalan ? K : [tugas.map(kartuTugas), el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, tugas.length ? 'Pekerjaan manual lain' : 'Pekerjaan manual'), isiBaru)],
    d.selesai.length > 0 && el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, '7 hari terakhir'), d.selesai.map(x => el('div', { class: 'baris' }, el('div', {}, el('b', {}, x.pekerjaan), el('div', { class: 'redup' }, tgl(x.tanggal) + ' · ' + jamM(x)), el('div', { class: 'redup' }, x.lokasi + ' · ' + x.alat)), cap(x.status === 'Hasil masuk' ? 'Hasil sudah diisi mandor' : 'Menunggu hasil dari mandor', x.status === 'Hasil masuk' ? '' : 'k'))))));
}

/* ===== Panduan unit dan implement ===== */
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const muatSkrip = src => new Promise((ya, tidak) => document.head.append(el('script', { src, onload: ya, onerror: () => tidak(new Error('Pembaca panduan gagal dimuat. Periksa koneksi.')) })));
const dariB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const ukuran = n => (n / 1048576).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' MB';
// Setelah sekali dibuka, isinya disimpan di HP supaya tidak mengunduh ulang.
async function isiPanduan(p) {
  let c = null; const k = 'https://panduan.gpa/' + p.id;
  try { c = await caches.open('gpa-panduan'); const r = await c.match(k); if (r) return new Uint8Array(await r.arrayBuffer()); } catch (e) {}
  const r = await panggil('ambilPanduan', { id: p.id }); let b;
  if (r.isi) b = dariB64(r.isi);
  else {
    let x; try { const j = await fetch(r.berkas); if (!j.ok) throw 0; x = new Uint8Array(await j.arrayBuffer()); } catch (e) { throw new Error('Panduan gagal diunduh. Periksa koneksi, lalu coba lagi.'); }
    const kunci = await crypto.subtle.importKey('raw', dariB64(r.kunci), 'AES-GCM', false, ['decrypt']);
    b = new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: x.slice(0, 12) }, kunci, x.slice(12)));
  }
  try { await c.put(k, new Response(b)); } catch (e) {}
  return b;
}
async function unduhPanduan(p) {
  const u = URL.createObjectURL(new Blob([await isiPanduan(p)], { type: 'application/pdf' })), a = el('a', { href: u, download: p.judul.replace(/&/g, 'dan').replace(/[^\p{L}\d ._-]/gu, '') + '.pdf' });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
const tombolBuku = (teks, p, tuju) => tombol(teks, () => bukaPanduan(p, tuju), 'penuh buka');
async function bukaPanduan(p, tuju) {
  const [isiB] = await Promise.all([isiPanduan(p), window.pdfjsLib || muatSkrip(PDFJS + 'pdf.min.js')]);
  pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js';
  const pdf = await pdfjsLib.getDocument({ data: isiB.slice(), isEvalSupported: false }).promise, H = [];
  // Judul halaman = tulisan paling besar. Tepi kosong dipotong supaya tulisan lebih besar di HP.
  let kiri = 1e9, kanan = 0;
  for (let i = 1; i <= pdf.numPages; i++) {
    const h = await pdf.getPage(i), v = h.getViewport({ scale: 1 }), T = (await h.getTextContent()).items.filter(x => x.str.trim()), m = Math.max(0, ...T.map(x => x.height));
    T.forEach(x => { kiri = Math.min(kiri, x.transform[4]); kanan = Math.max(kanan, x.transform[4] + x.width); });
    H.push({ h, v, judul: T.filter(x => x.height > m - .5).map(x => x.str).join('').trim().slice(0, 48) || 'Halaman ' + i });
  }
  const buku = el('dialog', { class: 'buku', 'aria-label': p.judul }), gulir = el('div', { class: 'gulir' }), lbr = el('div'), chip = el('div', { class: 'chip' }), besar = el('span', { 'aria-live': 'polite' });
  let z = 1, kini = -1;
  const ke = i => { gulir.scrollTop = H[i].k.offsetTop - 8; };
  const gambar = async x => {
    if (x.sibuk || x.z === z) return; x.sibuk = true; const pakai = z, s = Math.min(3, devicePixelRatio || 1) * x.k.clientWidth / x.l, c = el('canvas'), v = x.h.getViewport({ scale: Math.min(s, 4200 / x.v.height), offsetX: 0 });
    c.width = Math.round(x.l * v.scale); c.height = Math.round(v.height);
    await x.h.render({ canvasContext: c.getContext('2d'), viewport: v, transform: [1, 0, 0, 1, -x.x * v.scale, 0] }).promise.catch(() => {});
    x.sibuk = false; if (x.lihat) { x.k.replaceChildren(c); x.z = pakai; if (pakai !== z) gambar(x); }
  };
  const amati = new IntersectionObserver(E => E.forEach(e => { const x = H[+e.target.dataset.i]; x.lihat = e.isIntersecting; if (x.lihat) gambar(x); else { x.k.replaceChildren(); x.z = 0; } }), { root: gulir, rootMargin: '700px 0px' });
  H.forEach((x, i) => {
    const potong = kanan > kiri; x.x = potong ? Math.max(0, kiri - 12) : 0; x.l = potong ? Math.min(x.v.width, kanan + 12) - x.x : x.v.width;
    x.k = el('div', { class: 'hal', 'data-i': i, role: 'img', 'aria-label': 'Halaman ' + (i + 1) + ': ' + x.judul, style: 'aspect-ratio:' + x.l + '/' + x.v.height }); lbr.append(x.k);
    chip.append(el('button', { type: 'button', onclick: () => ke(i) }, x.judul));
  });
  const zoom = n => { const r = gulir.scrollTop / gulir.scrollHeight, t = (gulir.scrollLeft + gulir.clientWidth / 2) / gulir.scrollWidth; z = Math.min(3, Math.max(1, n)); lbr.style.width = z * 100 + '%'; besar.textContent = Math.round(z * 100) + '%'; gulir.scrollTop = r * gulir.scrollHeight; gulir.scrollLeft = t * gulir.scrollWidth - gulir.clientWidth / 2; H.forEach(x => x.lihat && gambar(x)); };
  const tanda = () => { let i = H.findIndex(x => x.k.offsetTop + x.k.offsetHeight > gulir.scrollTop + gulir.clientHeight * .3); if (i < 0) i = H.length - 1; if (i === kini) return; kini = i; [...chip.children].forEach((b, n) => b.setAttribute('aria-pressed', String(n === i))); chip.scrollLeft = chip.children[i].offsetLeft - 16; hal.textContent = 'Halaman ' + (i + 1) + ' dari ' + H.length; };
  const hal = el('small', {}), lepas = () => { removeEventListener('popstate', lepas); amati.disconnect(); buku.close(); buku.remove(); pdf.destroy(); };
  const tutup = () => history.state && history.state.buku ? history.back() : lepas();
  gulir.onscroll = tanda; buku.addEventListener('cancel', e => { e.preventDefault(); tutup(); });
  buku.append(el('div', { class: 'atas' }, el('div', {}, el('b', {}, p.judul), hal), el('button', { type: 'button', onclick: tutup }, 'Tutup')), chip, gulir,
    el('div', { class: 'bawah' }, el('button', { type: 'button', 'aria-label': 'Perkecil', onclick: () => zoom(z - .5) }, '−'), besar, el('button', { type: 'button', 'aria-label': 'Perbesar', onclick: () => zoom(z + .5) }, '+'), ...(sesi.peran === 'Tamu' ? [] : [tombol('Unduh PDF', () => unduhPanduan(p))])));
  gulir.append(lbr); document.body.append(buku); buku.showModal();
  // Tombol kembali di HP menutup panduan, bukan meninggalkan form.
  history.pushState({ buku: 1 }, ''); addEventListener('popstate', lepas);
  zoom(1); H.forEach(x => amati.observe(x.k)); tanda();
  if (tuju) { const i = H.findIndex(x => tuju === 'greasing' ? /greasing/i.test(x.judul) : (/^([A-Z])(?:\s*[–-]\s*([A-Z]))?\./.exec(x.judul) || []).slice(1).includes(tuju)); if (i >= 0) ke(i); }
}
async function panduan() {
  const d = await panggil('daftarPanduan'), admin = sesi.peran === 'Admin'; ({ Operator: MENUOP, Mandor: MENUM, Tamu: MENUT }[sesi.peran] || MENUS)('panduan');
  const kartu = p => el('div', { class: 'kartu' }, el('h2', { style: 'margin:0 0 4px' }, p.judul), el('p', { class: 'redup' }, p.jenis + ' ' + p.tipe + ' · PDF ' + ukuran(p.ukuran)), el('div', { class: sesi.peran === 'Tamu' ? '' : 'dua' }, tombol('Buka', () => bukaPanduan(p), sesi.peran === 'Tamu' ? 'utama penuh' : 'utama'), sesi.peran !== 'Tamu' && tombol('Unduh', () => unduhPanduan(p))),
    admin && el('details', { style: 'margin-top:8px' }, el('summary', { style: 'padding:10px 0' }, 'Hapus dari daftar'), el('p', { class: 'redup' }, 'Operator tidak bisa membukanya lagi. File PDF tidak ikut terhapus.'), tombol('Hapus ' + p.tipe, async () => { await panggil('hapusPanduan', { id: p.id }); await panduan(); pesan('Panduan dihapus dari daftar.'); }, 'bahaya')));
  const milik = d.daftar.filter(p => d.milik.includes(p.id)), lain = d.daftar.filter(p => !d.milik.includes(p.id)), daftar = el('div');
  const isiL = q => daftar.replaceChildren(...lain.filter(p => (p.judul + ' ' + p.tipe).toLowerCase().includes(q.toLowerCase())).map(kartu)); isiL('');
  const kurang = d.tipe.filter(t => !d.daftar.some(p => p.jenis === t[0] && p.tipe === t[1]));
  const unggah = () => { let isiF = ''; const f = el('input', { id: 'pfile', type: 'file', accept: 'application/pdf', style: 'height:auto;padding:12px' });
    return el('details', { class: 'kartu' }, el('summary', {}, 'Tambah atau ganti panduan'), cari('ptipe', 'Untuk tipe', d.tipe.map(t => [t.join('|'), t.join(' · ') + (kurang.includes(t) ? '' : ' · sudah ada')]), '', v => { if (!$('pjudul').value) $('pjudul').value = 'Panduan P2H & Greasing ' + v.split('|')[1]; }), input('pjudul', 'Judul', { maxlength: 80 }), el('label', {}, 'File PDF, paling besar 10 MB', f),
      tombol('Unggah', async () => { const b = f.files[0]; if (!$('ptipe').value) throw new Error('Pilih tipe unit atau implement.'); if (!b) throw new Error('Pilih file PDF.'); if (!/\.pdf$/i.test(b.name)) throw new Error('File harus PDF. Kalau masih Word, simpan dulu sebagai PDF.'); if (b.size > 10485760) throw new Error('File paling besar 10 MB.');
        isiF = await new Promise((ya, tidak) => { const r = new FileReader(); r.onload = () => ya(String(r.result).split(',')[1]); r.onerror = () => tidak(new Error('File tidak dapat dibaca.')); r.readAsDataURL(b); });
        const [jenis, tipe] = $('ptipe').value.split('|'); await panggil('unggahPanduan', { jenis, tipe, judul: $('pjudul').value, isi: isiF }); await panduan(); pesan('Panduan ' + tipe + ' sudah bisa dibuka operator.'); }, 'utama penuh')); };
  tampil(el('div', { class: 'sempit' }, el('h1', {}, 'Panduan unit'), el('p', {}, 'Pelajari titik pemeriksaan dan greasing sebelum mengisi P2H.'), admin && unggah(),
    milik.length > 0 && [el('h2', {}, 'Untuk tugas Anda'), milik.map(kartu), lain.length > 0 && el('h2', {}, 'Panduan lain')], lain.length > 6 && input('pcari', 'Cari', { type: 'search', placeholder: 'Tipe unit atau implement', oninput: e => isiL(e.target.value) }), daftar, !d.daftar.length && el('div', { class: 'kartu' }, 'Belum ada panduan.'), ['Asisten', 'KTU', 'Manager'].includes(sesi.peran) && tombol('Kirim komentar atau saran', () => buka(komentar), 'penuh'),
    admin && kurang.length > 0 && el('details', { class: 'kartu' }, el('summary', {}, 'Belum ada panduan: ' + kurang.length + ' tipe'), kurang.map(t => el('div', { class: 'baris' }, el('div', {}, el('b', {}, t[1])), el('span', { class: 'redup' }, t[0]))))));
}

/* ===== Tamu: hanya melihat ===== */
// Kode tamu disimpan sendiri oleh HP. Tamu cukup menunggu konfirmasi, lalu halaman terbuka otomatis.
let tungguTamu;
async function gerbangTamu(pesanG) {
  clearTimeout(tungguTamu); const R = HAL_INI === 'rekan', kk = kunciKode();
  const k = simpan.baca(kk);
  if (k) {
    try { return await masukkan(await panggil('masuk', { kode: k, halaman: HAL_INI }, R ? ['sambunganSaya', {}] : ['rekapSah', { tanggal: '' }])); } catch (e) {
      if (/tidak aktif lagi|tidak ditemukan/.test(e.message)) { simpan.hapus(kk); return gerbangTamu(/ditemukan/.test(e.message) ? '' : 'Akses ditolak atau sudah berakhir. Hubungi kepala atau pengelola.'); }
      const tunggu = /belum diaktifkan/.test(e.message);
      tampil(el('div', { class: 'sempit' }, el('h1', {}, 'Menunggu konfirmasi'), el('div', { class: 'info', role: 'status' }, tunggu ? 'Kepala atau pengelola perlu mengonfirmasi dulu. Halaman ini terbuka sendiri setelah dikonfirmasi.' : e.message), el('div', { class: 'kartu' }, el('p', { style: 'margin:0' }, R ? 'Nomor rekan Anda' : 'Nomor tamu Anda'), el('b', { style: 'font-size:32px;letter-spacing:.08em' }, k.slice(-4)), el('p', { class: 'redup' }, 'Sebutkan nomor ini kepada kepala atau pengelola.'), tombol('Periksa sekarang', () => gerbangTamu(), 'utama penuh'), el('div', { style: 'height:10px' }), tombol('Batal dan ganti nama', async () => { simpan.hapus(kk); await gerbangTamu(); }, 'penuh')))); 
      tungguTamu = setTimeout(() => { if (!sesi) gerbangTamu(); }, 15000); return;
    }
  }
  const kabar = el('p', { id: 'kabar', role: 'status', class: 'info m', hidden: !pesanG }, pesanG || '');
  tampil(el('div', { class: 'sempit' }, el('h1', {}, R ? 'Sambungan data Land Development' : 'Monitoring Land Development'), el('p', {}, R ? 'Untuk planner dan bagian lain yang datanya ingin tersambung dengan Land Development.' : 'Tamu melihat layar yang sama dengan Kepala, tanpa bisa mengubah data. Komentar dan saran bisa dikirim dari menu Komentar.'), kabar, el('div', { class: 'kartu' }, input('nama', 'Nama lengkap', { autocomplete: 'name', maxlength: 60 }), input('asal', 'Bagian atau perusahaan', { autocomplete: 'organization', maxlength: 60 }),
    tombol(R ? 'Daftar sebagai rekan data' : 'Masuk sebagai tamu', async () => { try { const r = await panggil('daftar', { peran: R ? 'Rekan' : 'Tamu', nama: $('nama').value, asal: $('asal').value }); simpan.tulis(kk, r.kode); await gerbangTamu(); } catch (e) { kabar.textContent = e.message; kabar.hidden = false; } }, 'utama penuh'))));
}
const MENUT = k => tanda(menu([['dasbor', 'Dashboard', 'grafik', async () => { location.href = 'dashboard-tamu.html'; }], ['setuju', 'Rekap', 'tugas', () => sah()], ['monitoring', 'Monitoring', 'orang', () => mandoran()], ['histori', 'Histori', 'riwayat', () => histori()], ['panduan', 'Panduan', 'buku', panduan], ['komentar', 'Komentar', 'surat', komentar]], k));

/* ===== Kelola: akun, sambungan data, komentar, data induk, warisan ===== */
const HALK = [['akun', 'Akun', () => akses()], ['sambungan', 'Sambungan', () => sambungan()], ['komentar', 'Komentar', () => komentar()], ['induk', 'Data induk', () => induk()], ['warisan', 'Warisan', () => warisan()]];
const segKelola = kini => el('div', { class: 'tab', role: 'group', 'aria-label': 'Bagian kelola' }, HALK.map(([k, n, f]) => el('button', { type: 'button', 'aria-pressed': String(k === kini), onclick: () => buka(f) }, n)));
const MENUL = () => ({ Rekan: MENUR, Tamu: MENUT }[sesi.peran] || MENUS);
const WARNAS = { Aktif: '', Menunggu: 'k', Ditolak: 'm', Dicabut: 'm', 'Habis masa': 'm' };
const kosongK = t => el('div', { class: 'kartu' }, t);
const areaTeks = (id, label, p) => el('label', {}, label, el('textarea', { id, maxlength: 1000, ...p }));
const saatnya = s => s ? tgl(s.slice(0, 10)) + ', ' + jamAja(s) : 'belum pernah';

/* Kepala atau pengelola menyetujui permintaan data */
async function sambungan() {
  const d = await panggil('daftarSambungan'); MENUS('akses'); segarkanTunggu();
  const tunggu = d.filter(x => x.status === 'Menunggu'), aktif = d.filter(x => x.status === 'Aktif'), lain = d.filter(x => !['Menunggu', 'Aktif'].includes(x.status));
  const arah = x => x.arah === 'Kirim' ? 'Rekan mengirim data ke LD' : 'Rekan mengambil data LD', proses = async (x, status, hari) => { await panggil('prosesSambungan', { id: x.id, status, hari }, ['daftarSambungan', {}]); pesan(status === 'Aktif' ? 'Sambungan aktif. Rekan bisa langsung memakainya.' : status === 'Ditolak' ? 'Permintaan ditolak.' : 'Sambungan dicabut. Linknya langsung mati.'); await sambungan(); };
  const kepala = x => [el('div', { class: 'baris', style: 'border:0;padding:0' }, el('div', {}, el('b', {}, x.nama), el('div', { class: 'redup' }, arah(x))), cap(x.status, WARNAS[x.status])), el('p', { style: 'margin:6px 0' }, x.judul), el('p', { class: 'redup', style: 'margin:0 0 8px' }, 'Untuk: ' + x.keperluan)];
  tampil(el('h1', {}, 'Sambungan data'), segKelola('sambungan'), el('div', { class: 'kolom' }, el('div', {}, el('h2', { style: 'margin-top:4px' }, 'Menunggu: ' + tunggu.length),
    tunggu.length ? tunggu.map((x, i) => el('div', { class: 'kartu' }, kepala(x), x.orang && el('div', { class: 'awas' }, 'Data ini memuat nama operator. NIK dan alasan tidak hadir tidak ikut.'), pilih('ms' + i, 'Berlaku selama', [['30', '30 hari'], ['90', '90 hari'], ['180', '6 bulan'], ['365', '1 tahun']], '90'), el('div', { class: 'dua' }, tombol('Setujui', () => proses(x, 'Aktif', $('ms' + i).value), 'utama'), tombol('Tolak', () => proses(x, 'Ditolak'), 'bahaya')))) : kosongK('Tidak ada permintaan baru.'),
    el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, 'Ajak rekan bergabung'), el('p', { class: 'redup' }, 'Kirim link ini. Rekan mendaftar sendiri, lalu muncul di menu Akun untuk diaktifkan.'), el('div', { style: 'display:grid;gap:10px' }, pesanWA('Kirim undangan lewat WA', salam() + '. Data Land Development GPA bisa disambungkan ke file Bapak/Ibu.\n\n1. Buka ' + alamat('rekan.html') + '\n2. Isi nama dan bagian, lalu tunggu konfirmasi kami\n3. Pilih data yang dibutuhkan, atau kirim data Bapak/Ibu ke kami\n\nSetelah disetujui, datanya memperbarui diri di Google Sheets atau Excel.'), tombol('Salin link', () => salin(alamat('rekan.html')), 'penuh')))),
    el('div', {}, el('h2', { style: 'margin-top:4px' }, 'Aktif: ' + aktif.length), aktif.length ? aktif.map(x => el('div', { class: 'kartu' }, kepala(x), el('div', { class: 'baris' }, el('span', { class: 'redup' }, 'Berlaku sampai'), el('b', {}, tgl(x.berlaku))), el('div', { class: 'baris' }, el('span', { class: 'redup' }, x.arah === 'Kirim' ? 'Terakhir tersinkron' : 'Terakhir diambil'), el('b', {}, saatnya(x.terakhir))), x.hasil && el('p', { class: /^Gagal/.test(x.hasil) ? 'awas' : 'redup' }, x.hasil),
      el('div', { class: 'aksi' }, x.arah === 'Kirim' && tombol('Sinkron sekarang', async () => { const h = await panggil('sinkron', { id: x.id }, ['daftarSambungan', {}]); pesan('Tersinkron: ' + h + '.'); await sambungan(); }), x.arah === 'Kirim' && x.terakhir && tombol('Lihat data', () => masuknya(x)), tombol('Cabut', () => proses(x, 'Dicabut'), 'bahaya')))) : kosongK('Belum ada sambungan aktif.'),
      lain.length > 0 && el('details', { class: 'kartu' }, el('summary', {}, 'Riwayat: ' + lain.length), lain.map(x => el('div', { class: 'item' }, kepala(x))))))); 
}
async function masuknya(x) {
  const d = await panggil('lihatMasuk', { id: x.id });
  tampil(tombol('Kembali', () => buka(sambungan)), el('h1', { style: 'margin-top:12px' }, d.nama), el('p', { class: 'redup' }, 'Dari ' + d.dari + '. Tersinkron ' + saatnya(d.terakhir) + '. Tampil paling banyak 1.000 baris.'), tombol('Unduh', () => GPAUnduh.buka({ judul: d.nama, berkas: 'Data_' + d.nama.replace(/[^\w]+/g, '_'), info: [['Dari', d.dari]], tabel: [{ nama: 'Data', kolom: d.kolom, baris: d.baris }] }), 'utama'),
    el('div', { class: 'tabel', tabindex: '0', style: 'margin-top:12px' }, el('table', {}, el('thead', {}, el('tr', {}, d.kolom.map(k => el('th', {}, k)))), el('tbody', {}, d.baris.map(r => el('tr', {}, r.map(v => el('td', {}, String(v)))))))));
}

/* Komentar: tamu dan pemakai menulis, kepala atau pengelola membalas */
async function komentar() {
  const d = await panggil('daftarKomentar'); MENUL()(d.kelola ? 'akses' : 'komentar'); if (d.kelola) segarkanTunggu();
  const warna = { Baru: 'k', Dikerjakan: 'k', Selesai: '' }, kartu = (x, i) => el('div', { class: 'kartu' }, el('div', { class: 'baris', style: 'border:0;padding:0' }, el('div', {}, el('b', {}, x.nama), el('div', { class: 'redup' }, saatnya(x.pada) + (x.halaman ? ' · tentang ' + x.halaman : ''))), cap(x.status, warna[x.status])), el('p', { style: 'margin:10px 0;white-space:pre-wrap' }, x.isi), x.balasan && el('div', { class: 'balas' }, el('b', {}, x.oleh), el('div', {}, x.balasan)),
    d.kelola && x.status !== 'Selesai' && [areaTeks('bk' + i, 'Balasan', { value: x.balasan, style: 'height:64px' }), el('div', { class: 'aksi' }, x.status === 'Baru' && tombol('Sedang dikerjakan', () => balas(x, i, 'Dikerjakan')), tombol('Selesai', () => balas(x, i, 'Selesai'), 'utama'))]);
  const balas = async (x, i, status) => { await panggil('balasKomentar', { id: x.id, status, balasan: $('bk' + i).value }, ['daftarKomentar', {}]); pesan('Balasan tersimpan.'); await komentar(); };
  const isian = el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, 'Apa yang kurang atau perlu dikembangkan?'), pilih('kh', 'Tentang', ['Dashboard', 'RKH dan realisasi', 'Persetujuan', 'Kegiatan mandoran', 'Histori', 'P2H dan timesheet', 'Unduhan dan cetak', 'Lainnya']), areaTeks('ki', 'Komentar atau saran', { placeholder: 'Contoh: tambahkan grafik per minggu' }), tombol('Kirim komentar', async () => { await panggil('kirimKomentar', { halaman: $('kh').value, isi: $('ki').value }, ['daftarKomentar', {}]); pesan('Komentar terkirim ke kepala dan pengelola.'); await komentar(); }, 'utama penuh'));
  const buka2 = d.baris.filter(x => x.status !== 'Selesai'), beres = d.baris.filter(x => x.status === 'Selesai');
  tampil(d.kelola ? [el('h1', {}, 'Komentar masuk'), segKelola('komentar')] : el('h1', {}, 'Komentar'), el('div', { class: 'sempit' }, !d.kelola && isian, buka2.length ? buka2.map(kartu) : d.kelola && kosongK('Belum ada komentar yang perlu dibalas.'), beres.length > 0 && el('details', { class: 'kartu', open: !d.kelola }, el('summary', {}, 'Sudah selesai: ' + beres.length), beres.map((x, i) => kartu(x, 's' + i)))));
}

/* Data induk: tambah, ubah, nonaktifkan tanpa membuka spreadsheet */
const NAMAK = { ID: 'NIK atau ID', MandorID: 'Mandor', FormP2H: 'Form P2H', Kode: 'Kode', Luas: 'Luas (ha)', Asisten: 'Staf atasannya' }, IDL = { Unit: 'Kode', Implement: 'Kode', Lokasi: 'Kode', Pekerjaan: 'Kode' };
async function induk(tabel) {
  const d = await panggil('dataInduk', { tabel }); MENUS('akses'); let q = '', tampak = 40;
  const nama = Object.fromEntries(d.pilihan.MandorID), daftar = el('div'), O = d.baris.map(b => Object.fromEntries(d.kolom.map((k, i) => [k, b[i]]))), lb = k => NAMAK[k] || k, K0 = d.kolom[0];
  const form = x => { const baru = !x; x = x || {}; const isian = d.kolom.map((k, i) => !i && !baru ? el('div', { class: 'baris' }, el('span', { class: 'redup' }, lb(k)), el('b', {}, x[k])) : (d.pilihan[k] || []).length ? pilih('in_' + k, lb(k), d.pilihan[k].map(v => Array.isArray(v) ? v : [v, v || 'Tidak ada']), x[k] || (k === 'Aktif' ? 'Ya' : ''), k === 'MandorID' ? 'Pilih mandor' : null) : input('in_' + k, lb(k), { value: x[k] || '', maxlength: 160, autocomplete: 'off' }));
    dlg.replaceChildren(el('div', { class: 'lembar' }, el('h2', { style: 'margin:0 0 12px' }, baru ? 'Tambah ' + d.daftar.find(t => t[0] === d.tabel)[1].toLowerCase() : 'Ubah data'), isian, el('div', { class: 'dua' }, el('button', { type: 'button', onclick: () => dlg.close() }, 'Batal'), tombol('Simpan', async () => { const isi = {}; d.kolom.forEach(k => { const e = $('in_' + k); if (e) isi[k] = e.value; }); await panggil('simpanInduk', { tabel: d.tabel, baru, id: x[K0], isi }, ['dataInduk', { tabel: d.tabel }]); dlg.close(); pesan('Data tersimpan.'); await induk(d.tabel); }, 'utama')))); dlg.showModal(); };
  const gambar = () => { const r = O.filter(x => q.split(/\s+/).every(k => (Object.values(x).join(' ') + ' ' + (nama[x.MandorID] || '')).toLowerCase().includes(k))); daftar.replaceChildren(el('p', { class: 'redup' }, r.length + ' dari ' + O.length + ' data'), el('div', { class: 'kartu' }, r.slice(0, tampak).map(x => el('div', { class: 'baris' }, el('div', {}, el('b', {}, x.Nama || x[K0]), ' ', x.Aktif === 'Tidak' && cap('Tidak aktif', 'm'), el('div', { class: 'redup' }, d.kolom.filter(k => k !== 'Nama' && k !== 'Aktif' && x[k] && !(k === K0 && !x.Nama)).map(k => k === 'MandorID' ? 'Mandor ' + (nama[x[k]] || x[k]) : k === 'Luas' ? x[k] + ' ha' : x[k]).join(' · '))), tombol('Ubah', async () => form(x)))), !r.length && 'Tidak ditemukan.', r.length > tampak && el('button', { type: 'button', class: 'penuh', onclick: () => { tampak += 100; gambar(); } }, 'Tampilkan lebih banyak'))); };
  const t = pilih('itab', 'Data', d.daftar, d.tabel); t.querySelector('select').onchange = e => buka(() => induk(e.target.value));
  tampil(el('h1', {}, 'Data induk'), segKelola('induk'), el('div', { class: 'sempit' }, el('div', { class: 'kartu' }, el('div', { class: 'dua' }, t, input('icari', 'Cari', { type: 'search', oninput: e => { q = e.target.value.toLowerCase().trim(); tampak = 40; gambar(); } })), tombol('Tambah data', async () => form(), 'utama penuh'), el('p', { class: 'redup', style: 'margin:10px 0 0' }, 'Data yang tidak dipakai lagi cukup dibuat tidak aktif, supaya histori lamanya tetap terbaca. Setiap perubahan tercatat.')), daftar)); gambar();
}

/* Warisan: supaya sistem tetap berjalan saat pengelola berganti */
const ASET = [
  ['Akun Google pemilik sistem', 'Program dan spreadsheet berjalan dengan akun Google ini. Kalau akunnya ditutup, semua halaman berhenti.', 'Buat akun Google milik kantor, lalu bagikan spreadsheet dan proyek Apps Script ke akun itu sebagai Editor.'],
  ['Spreadsheet utama LD', 'Semua data RKH, realisasi, dan tab OP.', 'Di Google Sheets: Bagikan, tambahkan akun kantor sebagai Editor, lalu pilih Transfer kepemilikan.'],
  ['Dua proyek Apps Script', 'Program RKH dan program Operator Monitoring LD.', 'Buka script.google.com, pilih proyeknya, Bagikan ke akun kantor. Penerapan ulang dilakukan dari akun kantor.'],
  ['GitHub landdev-gpa', 'Halaman web: RKH, dashboard, P2H, timesheet, mandor, tamu, rekan.', 'Di GitHub: undang akun penerus ke organisasi landdev-gpa sebagai Owner.'],
  ['Kode pengelola RKH', 'Kode RKH terpisah dari akun di halaman ini.', 'Buat kode penerus di tab Pengguna, lalu matikan kode lama.'],
  ['Folder foto kerusakan dan panduan', 'Tersimpan di Google Drive akun pemilik sistem.', 'Bagikan foldernya ke akun kantor sebagai Editor.']
];
async function warisan() {
  const d = await panggil('warisan'); MENUS('akses'); let sudah = {}; try { sudah = JSON.parse(simpan.baca('gpa_warisan') || '{}'); } catch (e) {}
  const serah = el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, 'Serah terima'), el('p', {}, 'Pemegang sekarang: ', el('b', {}, d.pemegang || 'belum ada')), d.boleh ? [input('wnama', 'Nama lengkap penerus', { maxlength: 60, autocomplete: 'off' }), el('p', { class: 'redup' }, 'Kode pemegang lama langsung mati. Kode baru tampil satu kali di sini, berikan langsung ke penerusnya.'), el('label', { class: 'cek', style: 'margin-bottom:12px' }, el('input', { id: 'wcek', type: 'checkbox' }), 'Atasan sudah mengetahui serah terima ini'), tombol('Buat akun warisan untuk penerus', async () => { if (!$('wcek').checked) throw new Error('Centang dulu: atasan sudah mengetahui.'); const r = await panggil('serahTerima', { nama: $('wnama').value }); tampil(el('div', { class: 'sempit' }, el('h1', {}, 'Akun warisan siap'), el('div', { class: 'kartu' }, el('p', {}, 'Pemegang: ', el('b', {}, r.nama)), el('div', { class: 'kode', style: 'font-size:22px;letter-spacing:.04em;overflow-wrap:anywhere' }, r.kode), el('p', {}, 'Kode ini tidak ditampilkan lagi. Simpan di tempat aman, misalnya amplop tertutup di kantor atau pengelola sandi perusahaan.'), tombol('Salin kode', () => salin(r.kode), 'utama penuh'), el('div', { style: 'height:10px' }), d.saya ? el('p', { class: 'redup' }, 'Akun Anda sudah berpindah. Tekan Keluar di atas.') : tombol('Selesai', () => buka(warisan), 'penuh')))); }, 'utama penuh')] : el('p', { class: 'redup' }, 'Serah terima hanya oleh Kepala atau pemegang akun warisan.'));
  tampil(el('h1', {}, 'Warisan sistem'), segKelola('warisan'), el('div', { class: 'kolom' }, el('div', {}, serah, el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, 'Yang dikelola'), el('div', { class: 'angka empat' }, d.jumlah.map(([n, v]) => el('div', {}, el('b', {}, angka(v)), n)))),
    el('details', { class: 'kartu' }, el('summary', {}, 'Catatan perubahan terakhir'), d.log.map(x => el('div', { class: 'item' }, el('b', {}, x.aksi), el('div', { class: 'redup' }, saatnya(x.waktu) + ' · ' + x.peran), el('div', {}, x.rincian))), !d.log.length && 'Belum ada catatan.')),
    el('div', {}, el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, 'Wajib dipindahkan sebelum pergi'), el('p', { class: 'redup' }, 'Akun warisan mengatur isi sistem. Enam hal ini di luar sistem dan harus dipindahkan oleh pemiliknya.' + (d.email ? ' Pemilik sekarang: ' + d.email + '.' : '')), ASET.map(([n, a, c], i) => el('details', { class: 'item' }, el('summary', { class: 'aset' }, el('input', { type: 'checkbox', checked: !!sudah[i], 'aria-label': n + ' sudah dipindahkan', onclick: e => { e.stopPropagation(); sudah[i] = e.target.checked; simpan.tulis('gpa_warisan', JSON.stringify(sudah)); } }), el('b', {}, n)), el('p', { class: 'redup', style: 'margin:8px 0' }, a), el('p', { style: 'margin:0' }, c)))))));
}

/* ===== Rekan data: meminta data LD atau mengirim data ke LD ===== */
const MENUR = k => menu([['data', 'Data saya', 'grafik', rekan], ['minta', 'Minta data', 'surat', () => minta('Ambil')], ['kirim', 'Kirim data', 'tugas', () => minta('Kirim')], ['cara', 'Cara pakai', 'buku', caraRekan], ['komentar', 'Komentar', 'riwayat', komentar]], k);
const linkData = (kunci, d) => window.OPERATOR_API + '?k=' + kunci + '&d=' + d;
async function rekan() {
  const d = await panggil('sambunganSaya'); MENUR('data');
  const kartu = x => el('div', { class: 'kartu' }, el('div', { class: 'baris', style: 'border:0;padding:0' }, el('div', {}, el('b', {}, x.arah === 'Kirim' ? 'Mengirim: ' + x.judul : 'Mengambil: ' + x.data.length + ' data'), el('div', { class: 'redup' }, 'Diminta ' + saatnya(x.diminta))), cap(x.status, WARNAS[x.status])),
    x.status === 'Menunggu' && el('p', { style: 'margin:10px 0 0' }, 'Menunggu persetujuan kepala atau pengelola LD.'), x.status === 'Aktif' && el('p', { class: 'redup', style: 'margin:8px 0 0' }, 'Berlaku sampai ' + tgl(x.berlaku) + (x.terakhir ? '. Terakhir ' + saatnya(x.terakhir) + (x.hasil ? ', ' + x.hasil : '') : '')),
    x.arah === 'Ambil' && x.status === 'Aktif' && x.data.map(([k, n]) => el('div', { class: 'item' }, el('b', {}, n), el('div', { class: 'aksi', style: 'margin-top:8px' }, tombol('Salin rumus Google Sheets', () => salin('=IMPORTDATA("' + linkData(x.kunci, k) + '";",";"en_US")'), 'utama'), tombol('Salin link Excel', () => salin(linkData(x.kunci, k))), tombol('Unduh sekarang', async () => { const r = await panggil('ambilSambungan', { id: x.id, data: k }); GPAUnduh.buka({ judul: r.nama, berkas: r.nama.replace(/[^\w]+/g, '_'), info: [['Sumber', 'Land Development GPA'], ['Diambil', new Date().toLocaleString('id-ID')]], tabel: [{ nama: r.nama, kolom: r.kolom, baris: r.baris }] }); })))),
    x.arah === 'Kirim' && x.status === 'Aktif' && [!x.terakhir || /^Gagal/.test(x.hasil) ? el('div', { class: 'awas' }, 'Bagikan file Google Sheets Anda ke ' + d.email + ' sebagai Pelihat, lalu tekan Sinkron sekarang.') : el('p', { class: 'redup' }, 'Sistem menyalin ulang setiap jam.'), el('div', { class: 'aksi' }, tombol('Sinkron sekarang', async () => { const h = await panggil('sinkron', { id: x.id }, ['sambunganSaya', {}]); pesan('Berhasil: ' + h + '.'); await rekan(); }, 'utama'), tombol('Salin email', () => salin(d.email)))],
    ['Aktif', 'Menunggu'].includes(x.status) && el('div', { style: 'margin-top:12px' }, tombol(x.status === 'Aktif' ? 'Putuskan sambungan' : 'Batalkan permintaan', async () => { await panggil('prosesSambungan', { id: x.id, status: 'Dicabut' }, ['sambunganSaya', {}]); pesan('Sambungan diputus.'); await rekan(); }, 'bahaya')));
  tampil(el('div', { class: 'sempit' }, el('h1', {}, 'Data saya'), el('p', { class: 'redup' }, 'Link dan rumus di halaman ini khusus untuk Anda. Jangan dibagikan.'), d.baris.length ? d.baris.map(kartu) : el('div', { class: 'kartu' }, el('p', {}, 'Belum ada sambungan.'), el('div', { style: 'display:grid;gap:10px' }, tombol('Minta data LD', () => buka(() => minta('Ambil')), 'utama penuh'), tombol('Kirim data saya ke LD', () => buka(() => minta('Kirim')), 'penuh')))));
}
async function minta(arah) {
  const d = await panggil('sambunganSaya'), kirim = arah === 'Kirim'; MENUR(kirim ? 'kirim' : 'minta'); const pilihan = new Set();
  tampil(el('div', { class: 'sempit' }, el('h1', {}, kirim ? 'Kirim data ke LD' : 'Minta data LD'), el('p', { class: 'redup' }, kirim ? 'File Anda hanya dibaca, tidak diubah. Salinannya masuk ke spreadsheet LD dan diperbarui setiap jam.' : 'Pilih yang dibutuhkan. Setelah disetujui, datanya memperbarui diri di file Anda.'),
    kirim ? el('div', { class: 'kartu' }, el('p', { style: 'margin-top:0' }, el('b', {}, 'Langkah 1. '), 'Di Google Sheets tekan Bagikan, masukkan ', el('b', { style: 'overflow-wrap:anywhere' }, d.email), ' sebagai Pelihat.'), tombol('Salin email', () => salin(d.email)), el('p', { style: 'margin:16px 0 10px' }, el('b', {}, 'Langkah 2. '), 'Isi data di bawah ini.'), input('knama', 'Nama data', { maxlength: 60, placeholder: 'Contoh: Curah hujan harian' }), input('klink', 'Link Google Sheets', { type: 'url', placeholder: 'https://docs.google.com/spreadsheets/d/...', autocomplete: 'off' }), input('ktab', 'Nama tab (kosongkan untuk tab pertama)', { maxlength: 80, autocomplete: 'off' })) :
      el('div', { class: 'kartu' }, d.katalog.map(k => el('div', { class: 'cekbaris' }, el('input', { type: 'checkbox', id: 'kt' + k.id, onchange: e => { e.target.checked ? pilihan.add(k.id) : pilihan.delete(k.id); } }), el('label', { for: 'kt' + k.id }, el('b', {}, k.nama), el('span', { class: 'redup' }, k.isi), el('span', { class: 'redup' }, k.kolom.length + ' kolom: ' + k.kolom.join(', ')))))),
    el('div', { class: 'kartu' }, input('kperlu', 'Dipakai untuk apa', { maxlength: 300, placeholder: kirim ? 'Contoh: melengkapi laporan harian LD' : 'Contoh: menyusun rencana mingguan' }), tombol(kirim ? 'Kirim permintaan sinkron' : 'Kirim permintaan', async () => { await panggil('mintaData', { arah, data: [...pilihan], keperluan: $('kperlu').value, nama: kirim ? $('knama').value : '', link: kirim ? $('klink').value : '', lembar: kirim ? $('ktab').value : '' }, ['sambunganSaya', {}]); pesan('Permintaan terkirim. Menunggu persetujuan.'); await rekan(); }, 'utama penuh'))));
}
async function caraRekan() {
  MENUR('cara'); const langkah = (j, L) => el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, j), el('ol', { class: 'langkah' }, L.map(x => el('li', {}, x))));
  tampil(el('div', { class: 'sempit' }, el('h1', {}, 'Cara pakai'), langkah('Data LD masuk ke Google Sheets', ['Buka Data saya, tekan Salin rumus Google Sheets.', 'Buka file Google Sheets Anda, buat tab kosong, tekan sel A1.', 'Tempel rumusnya, tekan Enter. Kalau muncul Izinkan akses, tekan izinkan.', 'Selesai. Google memperbarui isinya sendiri, biasanya setiap jam.']),
    langkah('Data LD masuk ke Excel di laptop', ['Buka Data saya, tekan Salin link Excel.', 'Di Excel pilih Data, lalu Dari Web, tempel link, tekan OK.', 'Kalau ditanya cara masuk, pilih Anonim, lalu Sambungkan.', 'Tekan Muat. Untuk memperbarui, tekan Data lalu Refresh Semua.']),
    langkah('Data Anda masuk ke LD', ['Buka Kirim data, salin email yang tertulis.', 'Di Google Sheets Anda tekan Bagikan, tempel email itu sebagai Pelihat.', 'Kembali ke Kirim data, isi nama data dan link, lalu kirim.', 'Setelah disetujui, buka Data saya dan tekan Sinkron sekarang. Berikutnya otomatis setiap jam.']),
    el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, 'Kalau tidak berhasil'), el('p', {}, el('b', {}, 'Tertulis "Sambungan tidak berlaku". '), 'Masa berlakunya habis atau dicabut. Kirim permintaan baru.'), el('p', {}, el('b', {}, 'Angka terbaca sebagai teks. '), 'Pastikan rumus ditempel utuh, termasuk bagian "en_US" di ujungnya.'), el('p', { style: 'margin:0' }, el('b', {}, 'Tertulis file belum dibagikan. '), 'Periksa email dan pastikan linknya dari Google Sheets, bukan Excel di Drive.'))));
}

/* ===== Mandor ===== */
const MENUM = k => tanda(menu([['absensi', 'Absensi', 'orang', () => mandor('absensi')], ['tugas', 'Tugas', 'traktor', () => mandor('tugas')], ['p2h', 'P2H', 'p2h', periksaP2H], ['setuju', 'Timesheet', 'jam', setuju], ['panduan', 'Panduan', 'buku', panduan]], k));
// Anggota tambahan untuk satu hari, diambil dari mandoran lain.
const pilihAnggota = (d, hal, buka) => {
  const simpanIsi = () => Object.fromEntries(hal === 'absensi' ? d.anggota.map((x, i) => [x.id, [$('s' + i).value, $('h' + i).value]]) : []);
  const pindah = async (id, kembali) => {
    const isi = simpanIsi(), r = await panggil('pindahAnggota', { tanggal: d.tanggal, operatorId: id, kembali }, ['dataMandor', { tanggal: d.tanggal }]), ke = hal === 'tugas' && !kembali && !r.hadir ? 'absensi' : hal;
    await mandor(ke, d.tanggal, isi); pesan(kembali ? 'Anggota dikembalikan ke mandornya.' : r.hadir ? 'Anggota ditambahkan. Absensinya sudah Hadir.' : 'Anggota ditambahkan. Isi absensinya, lalu simpan.');
  };
  const T = d.anggota.filter(x => x.dari);
  return el('details', { class: 'kartu', open: buka || T.length > 0 }, el('summary', { style: 'padding:4px 0 12px;font-weight:600' }, 'Anggota tambahan hari ini' + (T.length ? ': ' + T.length : '')),
    T.map(x => el('div', { class: 'baris' }, el('div', {}, el('b', {}, x.nama), el('div', { class: 'redup' }, 'Dari mandor ' + x.dari)), tombol('Kembalikan', () => pindah(x.id, true)))),
    d.keluar.map(x => el('div', { class: 'baris' }, el('div', {}, el('b', {}, x.nama), el('div', { class: 'redup' }, 'Anggota Bapak, hari ini ikut mandor ' + x.mandor)))),
    el('div', { style: 'margin-top:12px' }, cari('tambahan', 'Ambil operator dari mandoran lain', d.lain), tombol('Tambah untuk hari ini', async () => { if (!$('tambahan').value) throw new Error('Pilih operator dulu.'); await pindah($('tambahan').value, false); }, 'penuh'), el('p', { class: 'redup', style: 'margin:8px 0 0' }, 'Berlaku untuk tanggal kerja ini saja. Besok kembali ke mandoran tetapnya.')));
};
async function mandor(hal, tanggal, isian = {}) {
  const d = await panggil('dataMandor', { tanggal }); MENUM(hal);
  const t = pilih('tgl', 'Tanggal kerja', [[d.hariIni, 'Hari ini, ' + tgl(d.hariIni)], [d.kemarin, 'Kemarin, ' + tgl(d.kemarin)]], d.tanggal); t.querySelector('select').onchange = e => aman(mandor(hal, e.target.value));
  if (hal === 'absensi') {
    const jumlah = el('p', { 'aria-live': 'polite', style: 'font-weight:600' }), S = i => $('s' + i), hitung = () => { const n = d.anggota.filter((x, i) => S(i).value).length; jumlah.textContent = n + ' dari ' + d.anggota.length + ' orang sudah diisi'; };
    const shift = pilih('semua', 'Shift untuk semua', d.shift, '', 'Pilih shift'); shift.querySelector('select').onchange = e => { if (e.target.value) d.anggota.forEach((x, i) => { $('h' + i).value = e.target.value; }); };
    tampil(el('div', { class: 'sempit' }, el('h1', {}, 'Absensi mandoran'), el('p', { class: 'redup' }, 'Yang belum diisi tidak dihitung mangkir.'), tombol('Kegiatan mandoran hari ini', () => mandoran(d.tanggal), 'buka'), el('div', { class: 'kartu' }, el('div', { class: 'dua' }, t, shift), tombol('Isi Hadir untuk yang masih kosong', () => { d.anggota.forEach((x, i) => { if (!S(i).value) S(i).value = 'Hadir'; }); hitung(); }, 'penuh')), pilihAnggota(d, hal),
      el('div', { class: 'kartu', onchange: hitung }, d.anggota.map((x, i) => el('div', { class: 'baris' }, el('div', {}, el('b', {}, x.nama), el('div', { class: 'redup' }, x.jabatan + (x.dari ? ' · dari mandor ' + x.dari : '')), x.verifikasi && cap('Surat: ' + x.verifikasi, x.verifikasi === 'Terverifikasi' ? '' : 'k')), el('div', { class: 'dua', style: 'flex:1 1 260px' }, pilih('s' + i, 'Status', d.status, (isian[x.id] || [])[0] || x.status, 'Belum diisi'), pilih('h' + i, 'Shift', d.shift, (isian[x.id] || [])[1] || x.shift))))), jumlah,
      tombol('Simpan & konfirmasi', async () => { await panggil('simpanAbsensi', { tanggal: d.tanggal, isi: d.anggota.map((x, i) => ({ id: x.id, status: S(i).value, shift: $('h' + i).value })) }, ['dataMandor', { tanggal: d.tanggal }]); pesan('Absensi tersimpan.'); await mandor('absensi', d.tanggal); }, 'utama penuh')));
    return hitung();
  }
  const sudah = new Set([...d.tugas.map(x => x.operatorId), ...d.manual.map(x => x.nik)]), hadir = d.anggota.filter(x => x.status === 'Hadir'), dipakai = new Set(d.tugas.map(x => x.unit)), belum = hadir.filter(x => !sudah.has(x.id)).length;
  const orang = [...hadir].sort((a, b) => sudah.has(a.id) - sudah.has(b.id)).map(x => [x.id, x.nama + ' · ' + x.shift + (sudah.has(x.id) ? ' · sudah ditugaskan' : '')]), ulang = () => mandor('tugas', d.tanggal);
  const staf = [...new Set(d.rkh.map(x => x.asisten).filter(Boolean))].sort(), polosN = v => v.toLowerCase().replace(/[^a-z]/g, '');
  const [hariStaf, namaStaf] = simpan.baca('gpa_staf').split('|'); let S = hariStaf === d.tanggal ? namaStaf : ''; if (!staf.includes(S)) S = staf.find(x => polosN(x) === polosN(d.asisten)) || (staf.length === 1 ? staf[0] : '');
  const beri = async (r, u, i, k) => { const op = $('ro' + i + '_' + k).value, imp = u.imp || (u.ket ? $('ri' + i + '_' + k).value : ''); if (!op) throw new Error('Pilih operator dulu.'); if (u.ket && !imp) throw new Error('Pilih implement dulu.'); await panggil('simpanTugas', { tanggal: d.tanggal, rkh: r.id, operatorId: op, unit: u.unit, implement: imp, lokasi: r.paddock, pekerjaan: r.label }, ['dataMandor', { tanggal: d.tanggal }]); pesan('Tugas diberikan.'); await ulang(); };
  const kartuRKH = (r, i) => el('div', { class: 'kartu' }, el('h2', { style: 'margin:0' }, r.kerja), el('p', { style: 'margin:2px 0 0' }, r.paddock + (r.baku ? ' · luas baku ' + angka(r.baku) + ' ha' : '') + (r.ha ? ' · rencana ' + angka(r.ha) + ' ha' : '')), el('p', { class: 'redup' }, ['COA ' + r.kode + ' ' + r.coa, r.wo && (/^wo/i.test(r.wo) ? r.wo : 'WO ' + r.wo), r.shift && (/^\d+$/.test(r.shift) ? 'Shift ' + r.shift : r.shift)].filter(Boolean).join(' · ')),
    r.manual ? [d.manual.filter(x => x.rkh === r.id).map(x => el('div', { class: 'baris' }, el('b', {}, x.nama), x.status === 'Ditugaskan' ? tombol('Batalkan', async () => { await panggil('batalManual', { id: x.id }, ['dataMandor', { tanggal: d.tanggal }]); await ulang(); }, 'bahaya') : cap(x.status, x.status === 'Berjalan' ? 'k' : ''))), hadir.length > 0 && el('div', { style: 'margin-top:12px' }, cari('rm' + i, 'Anggota', orang), tombol('Tambah ke pekerjaan ini', async () => { if (!$('rm' + i).value) throw new Error('Pilih anggota dulu.'); await panggil('tugasManual', { tanggal: d.tanggal, rkh: r.id, operatorId: $('rm' + i).value }, ['dataMandor', { tanggal: d.tanggal }]); pesan('Tugas manual diberikan.'); await ulang(); }, 'penuh'))]
      : r.unit.length ? r.unit.map((u, k) => { const g = d.tugas.filter(x => x.rkh === r.id && x.unit === u.unit), lain = Object.entries(d.pakai).filter(([z]) => z.split('|')[0] === u.unit).map(([z, n]) => n + ' (' + z.split('|')[1] + ')').filter(n => !g.some(x => n.startsWith(x.nama + ' ('))); return el('div', { class: 'item' }, el('b', {}, u.teks), g.map(x => el('div', {}, cap(x.nama + ' · ' + x.shift))), lain.length > 0 && el('div', { class: 'redup' }, 'Dipakai di tugas lain: ' + lain.join(', ')), !u.unit ? el('div', { class: 'redup' }, 'Unit ini belum ada di tab OP Unit. Hubungi admin.') : hadir.length > 0 && el('div', { style: 'margin-top:10px' }, u.ket && !u.imp && cari('ri' + i + '_' + k, 'Implement ' + u.ket + ' belum terdaftar, pilih yang sesuai', d.implement), cari('ro' + i + '_' + k, g.length ? 'Operator shift lain' : 'Operator', orang), tombol('Beri tugas', () => beri(r, u, i, k), g.length ? 'penuh' : 'utama penuh'))); }) : el('p', { class: 'redup' }, 'Unit belum diisi di RKH.'));
  const daftarRKH = el('div'), gambarRKH = () => { const R = d.rkh.filter(x => x.asisten === S); daftarRKH.replaceChildren(...(S ? R.map(kartuRKH) : [el('div', { class: 'kartu' }, 'Pilih nama staf untuk melihat RKH-nya.')])); };
  const pStaf = pilih('rstaf', 'RKH dari staf', staf, S, 'Pilih staf'); pStaf.querySelector('select').onchange = e => { S = e.target.value; simpan.tulis('gpa_staf', d.tanggal + '|' + S); gambarRKH(); }; gambarRKH();
  tampil(el('h1', {}, 'Penugasan'), el('p', { class: 'redup' }, hadir.length ? belum ? belum + ' operator hadir belum ditugaskan' : 'Semua operator hadir sudah ditugaskan' : 'Isi absensi dulu'), el('div', { class: 'kolom' }, el('div', {}, el('div', { class: 'kartu' }, t, staf.length ? pStaf : el('p', { style: 'margin:0' }, 'Belum ada RKH dari staf untuk tanggal ini. Tugas bisa diberikan lewat Tugas di luar RKH.'), !hadir.length && tombol('Buka absensi', () => mandor('absensi', d.tanggal), 'utama penuh')), pilihAnggota(d, hal), staf.length > 0 && daftarRKH,
    hadir.length > 0 && el('details', { class: 'kartu', open: !staf.length }, el('summary', { style: 'padding:4px 0 12px;font-weight:600' }, 'Tugas di luar RKH'), cari('op', 'Operator', orang), cari('unit', 'Unit', d.unit.map(x => [x[0], x[1] + (dipakai.has(x[0]) ? ' · sudah dipakai' : '')])), cari('imp', 'Implement', d.implement, '', null, 'Tanpa implement'), cari('kerja', 'Pekerjaan', d.pekerjaan), cari('lok', 'Lokasi', d.lokasi),
      tombol('Simpan penugasan', async () => { await panggil('simpanTugas', { tanggal: d.tanggal, operatorId: $('op').value, unit: $('unit').value, implement: $('imp').value, lokasi: $('lok').value, pekerjaan: $('kerja').value, staf: S }, ['dataMandor', { tanggal: d.tanggal }]); pesan('Penugasan tersimpan.'); await ulang(); }, 'utama penuh'))),
    el('div', {}, el('h2', { style: 'margin-top:4px' }, 'Tugas unit: ' + d.tugas.length), d.tugas.map((x, i) => el('div', { class: 'kartu' }, el('b', {}, x.nama), el('p', { style: 'margin:0' }, x.unit + (x.implement ? ' + ' + x.implement : ''), el('br'), x.pekerjaan, el('br'), x.lokasi), tambahPaddock(x, i, d.lokasi, ulang), alur(['Tugas', 'P2H', 'Timesheet'], x.timesheet ? 3 : x.p2h ? 2 : 1),
      !x.p2h && tombol('Batalkan', async () => { await panggil('batalTugas', { id: x.id }, ['dataMandor', { tanggal: d.tanggal }]); pesan('Penugasan dibatalkan.'); await ulang(); }, 'bahaya'))),
      d.manual.length > 0 && [el('h2', {}, 'Pekerjaan manual: ' + d.manual.length), el('div', { class: 'kartu' }, d.manual.map(x => el('div', { class: 'baris' }, el('div', {}, el('b', {}, x.nama), el('div', { class: 'redup' }, x.pekerjaan + ' · ' + x.lokasi)), cap(x.status, x.status === 'Hasil masuk' ? '' : 'k'))))])));
}
// Mandor atau staf menambah paddock pada tugas yang sudah berjalan.
const tambahPaddock = (x, i, lokasi, ulang) => [x.tambahan.map(p => el('div', { class: 'redup' }, 'Tambahan: ' + p.l + ' (' + p.o + ', ' + jamAja(p.p) + ')')), !x.timesheet && el('details', {}, el('summary', { style: 'padding:10px 0;font-weight:600' }, 'Tambah paddock'), cari('tp' + i, 'Paddock tambahan', lokasi), tombol('Simpan paddock', async () => { if (!$('tp' + i).value) throw new Error('Pilih paddock dulu.'); await panggil('tambahPaddock', { id: x.id, lokasi: $('tp' + i).value }); pesan('Paddock ditambahkan. Operator perlu memuat ulang halamannya.'); await ulang(); }, 'penuh'))];
async function tugasStaf(tanggal) {
  const d = await panggil('tugasStaf', { tanggal }); MENUS('tugas');
  const t = pilih('tgl', 'Tanggal kerja', [[d.hariIni, 'Hari ini, ' + tgl(d.hariIni)], [d.kemarin, 'Kemarin, ' + tgl(d.kemarin)]], d.tanggal); t.querySelector('select').onchange = e => aman(tugasStaf(e.target.value));
  tampil(el('div', { class: 'sempit' }, el('h1', {}, 'Tugas operator'), el('p', { class: 'redup' }, 'Tugas diberikan mandor. Staf bisa menambah paddock.'), el('div', { class: 'kartu' }, t), d.tugas.map((x, i) => el('div', { class: 'kartu' }, el('b', {}, x.nama), el('p', { style: 'margin:0' }, x.unit + (x.implement ? ' + ' + x.implement : ''), el('br'), x.pekerjaan, el('br'), x.lokasi), el('div', { class: 'redup' }, 'Mandor ' + x.mandor), tambahPaddock(x, i, d.lokasi, () => tugasStaf(d.tanggal)), alur(['Tugas', 'P2H', 'Timesheet'], x.timesheet ? 3 : x.p2h ? 2 : 1))), !d.tugas.length && el('div', { class: 'kartu' }, 'Belum ada tugas unit pada tanggal ini.')));
}
const fotoTemuan = (id, daftar) => { const G = {}; daftar.forEach(x => { const n = x.nama.replace(/ \((kerusakan|letak)\)$/, ''); (G[n] = G[n] || []).push(x); });
  return daftar.length > 0 && el('div', { class: 'aksi', style: 'margin:0 0 12px' }, Object.entries(G).map(([n, L]) => tombol('Foto: ' + n.slice(0, 40), async () => {
    const u = await Promise.all(L.map(x => panggil('foto', { id, k: x.k })));
    dlg.replaceChildren(el('div', { style: 'padding:16px' }, el('div', { class: 'baris' }, el('b', {}, n), el('button', { type: 'button', onclick: () => dlg.close() }, 'Tutup')), L.map((x, i) => el('figure', { style: 'margin:0 0 14px' }, el('figcaption', { style: 'font-weight:600;margin-bottom:6px' }, / \(letak\)$/.test(x.nama) ? 'Letak kerusakan' : 'Jenis kerusakan'), el('img', { src: u[i], alt: x.nama, style: 'width:100%;border-radius:12px' }))))); dlg.showModal(); }))); };
/* Tiket perbaikan: setiap unit yang ditahan punya satu kartu sampai boleh jalan lagi.
   Tahapnya dibaca dari catatan pemeriksa, jadi memakai kolom spreadsheet yang sudah ada dan operator ikut melihatnya. */
const segP2H = (kini, n) => segmen('Bagian P2H', [['periksa', 'Periksa'], ['perbaikan', 'Perbaikan' + (n ? ' (' + n + ')' : '')]], kini, k => buka(k === 'periksa' ? periksaP2H : perbaikan));
const kiniHP = () => { const w = jamHP(); return tgl(w.slice(0, 10)).slice(0, 5) + ' ' + w.slice(11).replace(':', '.'); };
const bacaTiket = c => { c = String(c || ''); let m = c.match(/^Dikerjakan (.+?), mulai (\d\d\/\d\d \d\d\.\d\d): ([\s\S]*)$/); if (m) return { tahap: 1, teknisi: m[1], mulai: m[2], kerja: m[3] }; m = c.match(/^Selesai diperbaiki (.+?), (\d\d\/\d\d \d\d\.\d\d) sampai (\d\d\/\d\d \d\d\.\d\d): ([\s\S]*)$/); return m ? { tahap: 2, teknisi: m[1], mulai: m[2], selesai: m[3], kerja: m[4] } : { tahap: 0, awal: c }; };
const lamaTahan = s => { const m = lamaMenit(s, jamHP()); return m === '' ? '' : m < 60 ? m + ' menit' : m < 1440 ? Math.floor(m / 60) + ' jam' : Math.floor(m / 1440) + ' hari ' + Math.floor(m % 1440 / 60) + ' jam'; };
async function perbaikan() {
  const semua = await panggil('daftarP2H'), d = semua.filter(x => x.status === 'Ditahan').sort((a, b) => a.kirim < b.kirim ? -1 : 1); MENUM('p2h');
  const simpanT = async (x, catatan, boleh, kata) => { if (catatan.length > 300) throw new Error('Tulisan terlalu panjang. Ringkas pekerjaannya.'); await panggil('periksaP2H', { id: x.id, dari: x.status, boleh, catatan }); pesan(kata); await perbaikan(); };
  const bersih = (id, nama, min) => { const v = $(id).value.trim().replace(/\s+/g, ' '); if (v.length < min) throw new Error('Isi ' + nama + '.'); return v; };
  const kartu = (x, i) => {
    const T = bacaTiket(x.catatanPemeriksa), temuan = x.temuan ? x.temuan.split('; ') : ['Alasan unit ditahan sudah diatasi'], uji = [...temuan.map(y => 'Sudah baik: ' + y), 'Unit sudah dicoba dan berfungsi normal'];
    const wa = ['*PERBAIKAN UNIT ' + x.unit + '*', 'Unit ditahan, dilaporkan ' + tgl(x.tanggal) + ' pukul ' + jamAja(x.kirim), 'Operator: ' + x.nama, x.meter + ': ' + x.hm, '', 'Temuan:', ...(x.temuan ? temuan.map(y => '- ' + y) : ['- ' + (T.awal || x.catatan || 'Lihat keterangan mandor')]), '', 'Mandor: ' + sesi.nama].join('\n');
    return el('div', { class: 'kartu' }, el('div', { class: 'baris', style: 'border:0;padding:0' }, el('h2', { style: 'margin:0' }, x.unit + (x.implement ? ' + ' + x.implement : '')), cap(lamaTahan(x.kirim), 'm')), el('p', { class: 'redup' }, 'Dilaporkan ' + x.nama + ', ' + tgl(x.tanggal) + ' pukul ' + jamAja(x.kirim) + ' · ' + x.meter + ' ' + x.hm),
      alur(['Ditahan', 'Dikerjakan', 'Cek ulang', 'Boleh jalan'], T.tahap), x.temuan ? el('div', { class: 'info m' }, temuan.map(y => el('div', {}, y))) : el('p', {}, 'Tidak ada temuan operator. Unit ditahan mandor.'), fotoTemuan(x.id, x.foto), T.tahap === 0 && T.awal && el('p', {}, 'Catatan: ' + T.awal),
      T.tahap > 0 && el('div', { style: 'margin-bottom:12px' }, barisJam('Teknisi', T.teknisi), barisJam('Mulai', T.mulai), T.selesai && barisJam('Selesai', T.selesai), el('p', { style: 'margin:8px 0 0' }, T.kerja)),
      T.tahap === 0 && [pesanWA('Kirim ke workshop lewat WA', wa), el('div', { style: 'height:12px' }), input('pt' + i, 'Nama teknisi', { maxlength: 40 }), input('pk' + i, 'Rencana perbaikan', { maxlength: 120, placeholder: 'Contoh: ganti selang hidrolik' }), tombol('Mulai dikerjakan', () => { const n = bersih('pt' + i, 'nama teknisi', 3).replace(/,/g, ' '), k = bersih('pk' + i, 'rencana perbaikan', 5); return simpanT(x, 'Dikerjakan ' + n + ', mulai ' + kiniHP() + ': ' + k, false, 'Perbaikan ' + x.unit + ' dimulai.'); }, 'utama penuh')],
      T.tahap === 1 && [input('pk' + i, 'Yang sudah dikerjakan dan part yang diganti', { maxlength: 120, value: T.kerja }), tombol('Perbaikan selesai', () => simpanT(x, 'Selesai diperbaiki ' + T.teknisi + ', ' + T.mulai + ' sampai ' + kiniHP() + ': ' + bersih('pk' + i, 'pekerjaan yang dilakukan', 5), false, 'Lanjutkan dengan cek ulang.'), 'utama penuh')],
      T.tahap === 2 && [el('b', {}, 'Cek ulang di unit'), uji.map((y, n) => el('label', { class: 'cek' }, el('input', { type: 'checkbox', id: 'pu' + i + '_' + n }), y)), tombol('Boleh jalan', () => { if (uji.some((y, n) => !$('pu' + i + '_' + n).checked)) throw new Error('Centang semua setelah diperiksa. Kalau belum baik, tekan Belum baik.'); return simpanT(x, 'Boleh jalan ' + kiniHP() + ' setelah cek ulang. Diperbaiki ' + T.teknisi + ', ' + T.mulai + ' sampai ' + T.selesai + ': ' + T.kerja, true, x.unit + ' boleh beroperasi lagi.'); }, 'utama penuh'), el('div', { style: 'height:8px' }), tombol('Belum baik, kerjakan lagi', () => simpanT(x, 'Dikerjakan ' + T.teknisi + ', mulai ' + T.mulai + ': ' + T.kerja, false, 'Dikembalikan ke perbaikan.'), 'bahaya penuh')]);
  };
  tampil(el('div', { class: 'sempit' }, el('h1', {}, 'Perbaikan'), segP2H('perbaikan', d.length), el('p', { class: 'redup' }, d.length ? d.length + ' unit ditahan. Yang paling lama ada di atas.' : 'Tidak ada unit yang ditahan'), d.map(kartu)));
}

async function periksaP2H() {
  const semua = await panggil('daftarP2H'), d = semua.filter(x => x.status !== 'Ditahan'), rusak = semua.length - d.length; MENUM('p2h'); d.sort((a, b) => a.layak - b.layak);
  const kirim = async (x, boleh, i) => { await panggil('periksaP2H', { id: x.id, dari: x.status, boleh, catatan: $('pc' + i).value }); pesan(boleh ? x.unit + ' boleh beroperasi.' : x.unit + ' ditahan.'); await (boleh ? periksaP2H() : perbaikan()); };
  tampil(el('div', { class: 'sempit' }, el('h1', {}, 'Periksa P2H'), segP2H('periksa', rusak), el('p', { class: 'redup' }, d.length ? d.length + ' menunggu pemeriksaan' : 'Semua P2H sudah diperiksa'), d.map((x, i) => el('div', { class: 'kartu' }, el('h2', { style: 'margin:0' }, x.unit + (x.implement ? ' + ' + x.implement : '')), el('p', { class: 'redup' }, x.nama + ' · ' + tgl(x.tanggal) + ' · ' + x.meter + ' ' + x.hm, el('br'), 'Diperiksa ' + (x.mulai ? jamAja(x.mulai) + ' sampai ' + jamAja(x.kirim) + ' (' + lamaMenit(x.mulai, x.kirim) + ' menit)' : 'pukul ' + jamAja(x.kirim))),
    el('p', {}, cap('Unit: ' + x.keputusan, /^Layak/.test(x.keputusan) ? '' : 'm'), x.keputusanImp && cap('Implement: ' + x.keputusanImp, /^Layak/.test(x.keputusanImp) ? '' : 'm'), x.status === 'Ditahan' && cap('Ditahan', 'm')), x.temuan ? el('div', { class: 'info' }, x.temuan.split('; ').map(y => el('div', {}, y))) : el('p', {}, 'Tidak ada temuan.'), fotoTemuan(x.id, x.foto),
    el('p', { class: 'redup' }, 'Greasing: ' + x.greasing + (Number(x.total) ? ', ' + x.sudah + ' dari ' + x.total + ' titik' : '') + (x.catatanGreasing ? '. ' + x.catatanGreasing : '')), x.catatan && el('p', {}, 'Catatan operator: ' + x.catatan), x.catatanPemeriksa && el('p', {}, 'Catatan sebelumnya: ' + x.catatanPemeriksa),
    input('pc' + i, 'Catatan pemeriksaan' + (x.layak && x.status !== 'Ditahan' ? '' : ' (wajib)'), { maxlength: 300 }), el('div', { class: 'dua' }, tombol('Tahan unit', () => kirim(x, false, i), 'bahaya'), tombol('Boleh operasi', () => kirim(x, true, i), 'utama'))))));
}

/* Hasil pekerjaan manual, diisi mandor */
const segTS = kini => segmen('Jenis timesheet', [['mekanis', 'Mekanis'], ['manual', 'Hasil manual']], kini, k => buka(() => k === 'manual' ? hasilManual() : setuju()));
async function hasilManual() {
  const d = await panggil('daftarHasil'); MENUM('setuju');
  tampil(el('div', { class: 'sempit' }, el('h1', {}, 'Hasil manual'), segTS('manual'), el('p', { class: 'redup' }, d.menunggu.length ? d.menunggu.length + ' pekerjaan menunggu hasil' : 'Semua hasil sudah diisi'), d.menunggu.map((g, i) => { const jalan = g.orang.filter(x => x.status === 'Berjalan'); return el('div', { class: 'kartu' }, el('h2', { style: 'margin:0' }, g.pekerjaan), el('p', { style: 'margin:2px 0 0' }, g.lokasi + ' · ' + tgl(g.tanggal)), el('p', { class: 'redup' }, coaM(g)),
    g.orang.map((x, k) => el('div', { class: 'item' }, el('div', { class: 'baris', style: 'border:0;padding:0' }, el('b', {}, x.nama), x.status === 'Berjalan' ? cap('Belum selesai', 'k') : x.dikoreksi && cap('jam dikoreksi', 'k')), el('div', { class: 'redup' }, jamM(x) + ' · alat: ' + x.alat + (x.alasan ? ' · ' + x.alasan : '')), x.status === 'Berjalan' && el('details', {}, el('summary', { style: 'padding:10px 0;font-weight:600' }, 'Tutup jamnya'), input('ts' + i + '_' + k, 'Jam selesai', { type: 'time' }), input('ta' + i + '_' + k, 'Alasan (wajib)', { maxlength: 200, placeholder: 'Contoh: operator lupa menekan Selesai' }), tombol('Simpan jam', async () => { await panggil('selesaiManual', { id: x.id, selesai: $('ts' + i + '_' + k).value, alasan: $('ta' + i + '_' + k).value }); await hasilManual(); }, 'penuh')))),
    jalan.length ? el('div', { class: 'info' }, 'Hasil bisa disimpan setelah semua orang selesai.') : [el('div', { class: 'dua', style: 'margin-top:12px' }, input('hh' + i, 'Hasil kerja', { inputmode: 'decimal' }), input('hs' + i, 'Satuan', { value: 'ha', maxlength: 20 })), input('hk' + i, 'Keterangan kerja', { maxlength: 500 }), tombol('Simpan & tanda tangani', async () => { await panggil('simpanHasil', { kunci: g.kunci, hasil: $('hh' + i).value, satuan: $('hs' + i).value, ket: $('hk' + i).value }); pesan('Hasil tersimpan.'); await hasilManual(); }, 'utama penuh')]); }),
    d.masuk.length > 0 && el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, 'Sudah diisi'), d.masuk.map(x => el('div', { class: 'baris' }, el('div', {}, el('b', {}, x.pekerjaan), el('div', { class: 'redup' }, tgl(x.tanggal) + ' · ' + x.lokasi + ' · ' + x.orang + ' orang'), el('div', { class: 'redup' }, x.ket)), el('b', {}, angka(x.hasil) + ' ' + x.satuan))))));
}

/* ===== Persetujuan harian: staf menyetujui timesheet, lalu kepala, KTU, dan Manager mengesahkan rekapnya ===== */
const BISASAH = () => ['Admin', 'Kepala', 'KTU', 'Manager'].includes(sesi.peran);
let tungguKini = null, tungguPada = 0;
// Angka merah di menu. Dihitung server, paling sering sekali semenit.
function tanda() {
  if ($('nav').childElementCount > 5) $('nav').classList.add('enam'); else $('nav').classList.remove('enam'); $('nav').classList.toggle('tujuh', $('nav').childElementCount > 6); $('nav').classList.toggle('lima', $('nav').childElementCount === 5);
  const pasang = () => { const b = [...$('nav').children].find(x => /^(Persetujuan|Timesheet)/.test(x.textContent)); if (!b || !tungguKini) return; b.querySelector('.lencana')?.remove(); if (tungguKini.jumlah) b.append(el('span', { class: 'lencana', 'aria-label': tungguKini.jumlah + ' menunggu' }, tungguKini.jumlah > 99 ? '99+' : tungguKini.jumlah)); };
  const lencana2 = () => { const b = [...$('nav').children].find(x => /^Kelola/.test(x.textContent)); if (!b || !tungguKini) return; b.querySelector('.lencana')?.remove(); if (tungguKini.kelola) b.append(el('span', { class: 'lencana', 'aria-label': tungguKini.kelola + ' menunggu' }, tungguKini.kelola)); };
  lencana2(); pasang(); lencanaBBM(); if (!(BISASAH() || ['Asisten', 'Mandor'].includes(sesi.peran)) || Date.now() - tungguPada < 60000) return;
  tungguPada = Date.now(); panggil('tunggu').then(r => { tungguKini = r; pasang(); lencana2(); if (r.jumlah && $('hariTunggu')) isiHari(); }).catch(() => {});
}
const segarkanTunggu = () => { tungguPada = 0; };
const pesanWA = (label, teks) => el('a', { class: 'tautan penuh', href: 'https://wa.me/?text=' + encodeURIComponent(teks), target: '_blank', rel: 'noopener' }, label);
const alamat = h => new URL(h, location.href).href.split('?')[0];
const kapan = s => tgl(s.slice(0, 10)).slice(0, 5) + ', ' + jamAja(s);
const satuTS = x => [x.unit + (x.implement ? ' + ' + x.implement : ''), tgl(x.tanggal), x.shift].join(' · ');
const hasilTS = x => { const O = {}; x.detail.forEach(b => { if (b.status === 'OP' && b.output) O[b.satuan] = (O[b.satuan] || 0) + b.output; }); return Object.entries(O).map(([k, v]) => angka(v) + ' ' + k).join(', ') || '0'; };
async function setujuStaf() {
  const d = await panggil('daftarSetuju'); segarkanTunggu(); MENUS('setuju');
  const janggal = d.filter(x => x.janggal.length), wajar = d.filter(x => !x.janggal.length), pilihan = new Set(wajar.map(x => x.id));
  const kirim = tombol('', async () => { let n; try { n = await panggil('setujuBanyak', { daftar: wajar.filter(x => pilihan.has(x.id)).map(x => ({ id: x.id, versi: x.versi })) }, ['daftarSetuju', {}]); } catch (e) { setTimeout(tulis); throw e; } pesan(n + ' timesheet disetujui.'); await setujuStaf(); }, 'utama penuh'), tulis = () => { kirim.textContent = 'Setujui ' + pilihan.size + ' timesheet'; kirim.disabled = !pilihan.size; }; tulis();
  tampil(el('div', { class: 'sempit' }, el('h1', {}, d.length ? d.length + ' menunggu Anda' : 'Semua sudah disetujui'), el('p', { class: 'redup' }, 'Timesheet dari RKH milik ' + sesi.nama),
    janggal.length > 0 && [el('h2', {}, 'Perlu diperiksa: ' + janggal.length), janggal.map(x => el('div', { class: 'kartu' }, el('b', {}, x.nama), el('div', { class: 'redup' }, satuTS(x)), el('div', { class: 'awas' }, x.janggal.join('. ')), x.tanpaStaf && el('div', { class: 'redup' }, 'Tugas di luar RKH, belum ada stafnya'), tombol('Buka dan periksa', () => periksaTS(x), 'penuh')))],
    wajar.length > 0 && [el('h2', {}, 'Data wajar: ' + wajar.length), el('div', { class: 'kartu' }, wajar.map(x => el('div', { class: 'cekbaris' }, el('input', { type: 'checkbox', checked: true, id: 'c' + x.id, onchange: e => { e.target.checked ? pilihan.add(x.id) : pilihan.delete(x.id); tulis(); } }), el('label', { for: 'c' + x.id }, el('b', {}, x.nama), el('span', { class: 'redup' }, satuTS(x)), el('span', {}, angka(x.jam.OP) + ' jam · ' + x.meter + ' ' + angka(x.total) + ' · ' + hasilTS(x)), x.tanpaStaf && el('span', { class: 'redup' }, 'Tugas di luar RKH, belum ada stafnya')), tombol('Lihat', () => periksaTS(x)))), kirim)]));
}
function periksaTS(x) {
  const putus = async (s, wajib) => { const t = $('cstaf').value.trim(); if (!t && wajib) throw new Error(s ? 'Tulis catatan dulu.' : 'Tulis alasan pengembalian di kolom catatan.'); await panggil('prosesTimesheet', { id: x.id, versi: x.versi, setuju: s, catatan: t, alasan: t }, ['daftarSetuju', {}]); pesan(s ? 'Timesheet disetujui.' : 'Timesheet dikembalikan ke operator.'); await setujuStaf(); };
  const J = x.janggal.length > 0, brs = (a, b) => b !== '' && b != null && el('div', { class: 'baris' }, el('b', {}, a), el('span', {}, b));
  tampil(el('div', { class: 'sempit' }, tombol('Kembali ke daftar', setujuStaf), el('h1', { style: 'margin-top:12px' }, x.nama), el('p', { class: 'redup' }, satuTS(x), el('br'), x.dok),
    el('div', { class: 'kartu' }, J && el('div', { class: 'awas', style: 'margin-top:0' }, x.janggal.join('. ')), el('div', { class: 'angka' }, el('div', {}, el('b', {}, angka(x.total)), x.meter), el('div', {}, el('b', {}, angka(x.jam.OP)), 'Jam kerja'), el('div', {}, el('b', {}, angka(x.bbmIsi)), 'BBM isi')),
      brs(x.meter, angka(x.awal) + ' ke ' + angka(x.akhir)), brs('Hasil', hasilTS(x)), brs('Rencana di RKH', x.rencana ? angka(x.rencana) + ' ha' : ''), brs('Mandor', x.ttdMandor + ', ' + kapan(x.waktuMandor)), brs('Catatan operator', x.catatan)),
    el('div', { class: 'kartu' }, x.detail.map(b => el('div', { class: 'item' }, cap(b.status, b.status === 'OP' ? '' : 'k'), b.statusJam === 'Dikoreksi' && cap('jam dikoreksi', 'k'), b.mulai + ' sampai ' + b.selesai, el('div', {}, [b.pekerjaan, b.lokasi, b.output !== '' && angka(b.output) + ' ' + b.satuan, b.ket].filter(Boolean).join(' · ')), b.statusJam === 'Dikoreksi' && el('div', { class: 'redup' }, 'Alasan: ' + b.alasanJam)))),
    el('div', { class: 'kartu' }, input('cstaf', J ? 'Catatan staf (wajib)' : 'Catatan staf', { maxlength: 300 }), el('div', { style: 'display:grid;gap:10px;margin-top:12px' }, tombol('Kembalikan ke operator', () => putus(false, true), 'bahaya penuh'), tombol(J ? 'Tetap setujui dengan catatan' : 'Setujui', () => putus(true, J), 'utama penuh')))));
}
let hariSah = '', hariKini = '';
const isiHari = () => { const k = $('hariTunggu'); if (k) k.replaceChildren(...(tungguKini ? tungguKini.hari : []).filter(x => x.tanggal !== hariKini).map(x => tombol(tgl(x.tanggal).slice(0, 5) + ' · ' + x.n + ' menunggu', () => sah(x.tanggal), 'buka'))); };
async function sah(tanggal) {
  const d = await panggil('rekapSah', { tanggal: tanggal || hariSah || '' }); hariKini = d.tanggal; hariSah = d.tanggal === d.hariIni ? '' : d.tanggal; segarkanTunggu(); MENUS('setuju');
  const K = d.tingkat, kep = K === 'Kepala', jml = n => Math.round(d.staf.reduce((a, x) => a + x[n], 0) * 100) / 100, beres = s => s && !s.berubah, salam2 = salam();
  const cekSah = s => !s ? cap('Belum', 'k') : s.berubah ? cap('Data berubah', 'm') : cap(kapan(s.pada));
  const lihat = sesi.peran === 'Tamu', ajukan = (o, staf, siap, id) => { if (lihat) return false; const kotak = !siap && input(id, 'Alasan mengesahkan walau belum lengkap', { maxlength: 300 }); const b = tombol(kep ? 'Sahkan rekap ' + staf : 'Sahkan rekap ' + tgl(d.tanggal), async () => { const c = kotak ? $(id).value.trim() : ''; if (kotak && !c) throw new Error('Tulis alasannya dulu.'); await panggil('sahkan', { tanggal: d.tanggal, staf, sidik: o.sidik, catatan: c }, ['rekapSah', { tanggal: d.tanggal }]); pesan('Rekap disahkan.'); await sah(d.tanggal); }, 'utama penuh'); return siap ? b : el('details', { style: 'margin-top:8px' }, el('summary', { style: 'padding:12px 0' }, 'Tetap sahkan dengan alasan'), kotak, el('div', { style: 'margin-top:10px' }, b)); };
  const tgA = ' tanggal ' + tgl(d.tanggal), kartu = (x, i) => { const T = x.tunggu, sisa = x.tugas - x.selesai, kata = [T.operator && T.operator + ' menunggu operator', T.mandor && T.mandor + ' menunggu mandor', T.staf && T.staf + ' menunggu staf'].filter(Boolean).join(', '), md = [...new Set(x.rinci.filter(r => r.posisi !== 'Disetujui' && r.posisi !== 'Menunggu asisten').map(r => r.mandor))].join(', ');
    return el('div', { class: 'kartu' }, el('div', { class: 'baris', style: 'border:0;padding:0' }, el('div', {}, el('h2', { style: 'margin:0' }, x.staf), el('span', { class: 'redup' }, !x.tugas ? 'Tidak ada tugas unit' : sisa ? kata : 'Semua timesheet selesai')), x.tugas > 0 && cap(x.selesai + ' dari ' + x.tugas, sisa ? 'k' : '')),
      el('div', { class: 'angka' }, el('div', {}, el('b', {}, angka(x.rkh)), 'RKH (ha)'), el('div', {}, el('b', {}, angka(x.realisasi)), 'Realisasi (ha)'), el('div', {}, el('b', {}, angka(x.jam)), 'Jam kerja')),
      x.belumReal > 0 && el('div', { class: 'awas' }, x.belumReal + ' baris RKH belum diisi realisasinya'), x.janggal > 0 && el('div', { class: 'awas' }, x.janggal + ' timesheet datanya janggal'), x.manual > 0 && el('p', { class: 'redup' }, 'Pekerjaan manual: ' + x.manualHasil + ' dari ' + x.manual + ' orang sudah ada hasilnya'),
      x.rinci.length > 0 && el('details', {}, el('summary', { style: 'padding:12px 0' }, 'Lihat rinciannya'), x.rinci.map(r => el('div', { class: 'item' }, el('b', {}, r.nama), ' ', cap(r.posisi === 'Menunggu asisten' ? 'Menunggu staf' : r.posisi, r.posisi === 'Disetujui' ? '' : 'k'), el('div', {}, r.unit + (r.implement ? ' + ' + r.implement : '') + ' · ' + r.lokasi), r.jam !== '' && el('div', { class: 'redup' }, angka(r.jam) + ' jam · HM/KM ' + angka(r.hm) + (r.hasil ? ' · ' + r.hasil : '')), r.janggal.length > 0 && el('div', { class: 'awas' }, r.janggal.join('. ')), r.catatan && el('div', { class: 'redup' }, 'Catatan staf: ' + r.catatan)))),
      !lihat && sisa > 0 && el('div', { style: 'display:grid;gap:10px;margin:8px 0 14px' }, T.staf > 0 && pesanWA('Ingatkan staf lewat WA', salam2 + ', ' + (x.staf === 'Belum ada staf' ? 'Bapak/Ibu staf' : x.staf) + '. Ada ' + T.staf + ' timesheet' + tgA + ' yang menunggu persetujuan. Mohon dibuka di sini: ' + alamat('operator-monitoring.html')), T.mandor > 0 && pesanWA('Ingatkan mandor lewat WA', salam2 + ', ' + md + '. Ada ' + T.mandor + ' timesheet' + tgA + ' yang menunggu tanda tangan mandor. Mohon dibuka di sini: ' + alamat('mandor.html')), T.operator > 0 && pesanWA('Ingatkan operator lewat WA', salam2 + '. Mohon P2H dan timesheet' + tgA + ' dilengkapi: ' + x.rinci.filter(r => ['P2H belum', 'Timesheet belum', 'Dikembalikan'].includes(r.posisi)).map(r => r.nama + ' (' + r.unit + ')').join(', ') + '. Link: ' + alamat('timesheet.html'))),
      el('div', { class: 'baris' }, el('b', {}, 'Kepala'), x.sah ? el('span', {}, x.sah.nama + ' ', cekSah(x.sah)) : cap('Belum disahkan', 'k')), x.sah && x.sah.catatan && el('p', { class: 'redup' }, 'Alasan: ' + x.sah.catatan), kep && !beres(x.sah) && x.staf !== 'Belum ada staf' && ajukan(x, x.staf, x.lengkap, 'as' + i)); };
  const H = d.hadir, bukan = Object.entries(H).filter(([k]) => k !== 'Hadir').map(([k, n]) => n + ' ' + k.toLowerCase()).join(', '), kepN = d.staf.filter(x => beres(x.sah)).length;
  tampil(el('h1', {}, 'Rekap ' + tgl(d.tanggal)), el('p', { class: 'redup' }, !d.staf.length ? 'Belum ada RKH atau tugas pada tanggal ini.' : kep ? kepN + ' dari ' + d.staf.length + ' staf sudah disahkan' : beres(d[K]) ? 'Sudah Anda sahkan' : d.siap[K] ? 'Siap disahkan' : 'Belum siap: masih menunggu tahap sebelumnya'),
    el('div', { class: 'tb2' }, input('tsah', 'Tanggal', { type: 'date', value: d.tanggal, max: d.hariIni, onchange: e => e.target.value && aman(sah(e.target.value)) })), el('div', { id: 'hariTunggu', class: 'aksi' }),
    d.staf.length > 0 && el('div', { class: 'kolom', style: 'grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))' }, el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, 'Semua staf'),
      el('div', { class: 'angka' }, el('div', {}, el('b', {}, angka(jml('rkh'))), 'RKH (ha)'), el('div', {}, el('b', {}, angka(jml('realisasi'))), 'Realisasi (ha)'), el('div', {}, el('b', {}, angka(jml('jam'))), 'Jam kerja')),
      [['Timesheet disetujui', jml('selesai') + ' dari ' + jml('tugas')], ['BBM terisi', angka(jml('bbm')) + ' liter'], ['Operator hadir', (H.Hadir || 0) + ' dari ' + d.operator], bukan && ['Tidak hadir', bukan], d.belumAbsen > 0 && ['Belum dikonfirmasi', d.belumAbsen]].filter(Boolean).map(([a, b]) => el('div', { class: 'baris' }, el('b', {}, a), el('span', {}, b))),
      el('h2', {}, 'Pengesahan'), el('div', { class: 'baris' }, el('b', {}, 'Kepala'), cap(kepN + ' dari ' + d.staf.length + ' staf', kepN < d.staf.length ? 'k' : '')), ['KTU', 'Manager'].map(k => el('div', { class: 'baris' }, el('b', {}, k), d[k] ? el('span', {}, d[k].nama + ' ', cekSah(d[k])) : cap('Belum', 'k'))),
      !kep && !beres(d[K]) && el('div', { style: 'margin-top:12px' }, ajukan(d, 'Semua', d.siap[K], 'asemua')),
      !diDasbor && !lihat && el('div', { style: 'display:grid;gap:10px;margin-top:12px' }, tombol('Unduh Excel bulan ini', async () => GPAUnduh.buka({ judul: 'Pengesahan Harian', berkas: 'Pengesahan_' + d.tanggal.slice(0, 7), info: [['Bulan', d.tanggal.slice(0, 7)]], tabel: [{ nama: 'Pengesahan', kolom: ['Tanggal', 'Staf', 'Tugas unit', 'Timesheet disetujui', 'RKH (ha)', 'Realisasi (ha)', 'Jam kerja', 'BBM (liter)', 'Data janggal', 'Orang manual', 'Manual ada hasil', 'Operator hadir', 'Kepala', 'KTU', 'Manager', 'Catatan'], baris: await panggil('laporanSah', { dari: d.tanggal.slice(0, 8) + '01', sampai: d.tanggal }) }] }), 'penuh'), tombol('Cetak atau simpan PDF', async () => { document.querySelectorAll('main details').forEach(x => { if (/rinciannya/.test(x.textContent)) x.open = true; }); window.print(); }, 'penuh'))),
      d.staf.map(kartu)));
  isiHari();
}

/* ===== Laporan mandoran: staf > mandor > orang yang hadir dan pekerjaannya, dari RKH maupun di luar RKH ===== */
const HARI7 = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], hariTgl = t => HARI7[new Date(t + 'T00:00:00Z').getUTCDay()] + ', ' + tgl(t);
const segMon = kini => segmen('Tampilan monitoring', [['mandoran', 'Kegiatan mandoran'], ['ringkas', 'Ringkasan']], kini, k => buka(() => k === 'mandoran' ? mandoran() : monitoring()));
async function salin(teks) {
  try { await navigator.clipboard.writeText(teks); } catch (e) { const t = el('textarea', { style: 'position:fixed;opacity:0', value: teks }); document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); if (!ok) throw new Error('HP tidak mengizinkan menyalin. Pakai tombol Kirim lewat WA.'); }
  pesan('Laporan tersalin. Tempel di WA.');
}
const KOLM = [['Tanggal', 'tanggal'], ['Staf', 'staf'], ['Mandor', 'mandor'], ['NIK', 'nik'], ['Nama', 'nama'], ['Jabatan', 'jabatan'], ['Shift', 'shift'], ['Kehadiran', 'absen'], ['Sumber', 'sumber'], ['Jenis', 'jenis'], ['Opr Code', 'kode'], ['Pekerjaan', 'pekerjaan'], ['Paddock', 'lokasi'], ['Unit', 'unit'], ['Implement', 'implement'], ['Alat bantu', 'alat'], ['Mulai', 'mulai'], ['Selesai', 'selesai'], ['Jam kerja', 'jam'], ['Hasil', 'hasil'], ['Status', 'status']];
let jamKegiatan;
async function mandoran(tanggal) {
  const d = await panggil('laporanMandoran', { dari: tanggal || '' }), ini = d.dari === d.hariIni, bisa = sesi.peran !== 'Tamu', mdr = sesi.peran === 'Mandor', F = { staf: '', mandor: '', sumber: '' }; mdr ? MENUM('absensi') : MENUS('monitoring');
  let batasMandor = mdr ? Infinity : 4;
  const bawah = el('div'), orang = r => new Set(r.map(x => x.nik)).size, hadir = r => orang(r.filter(x => x.absen === 'Hadir')), detail = x => [x.unit && x.unit + (x.implement ? ' + ' + x.implement : ''), x.alat && 'Alat: ' + x.alat, x.lokasi].filter(Boolean).join(' · ');
  const saring = () => d.baris.filter(x => Object.keys(F).every(k => !F[k] || x[k] === F[k])), kelompok = L => { const G = new Map(); L.forEach(x => { const k = x.staf + '|' + x.mandor; if (!G.has(k)) G.set(k, []); G.get(k).push(x); }); return [...G.values()]; };
  const teksG = r => { const K = r.filter(x => x.pekerjaan), kosongK = r.filter(x => !x.pekerjaan && x.absen === 'Hadir'), tidak = r.filter(x => !x.pekerjaan && x.absen !== 'Hadir' && x.absen !== 'Belum dikonfirmasi'), belum = r.filter(x => !x.pekerjaan && x.absen === 'Belum dikonfirmasi'), baris = (x, i) => (i + 1) + '. ' + x.nama + ', ' + [x.pekerjaan, detail(x), x.jam !== '' && angka(x.jam) + ' jam', x.hasil].filter(Boolean).join(', '), A = K.filter(x => x.sumber === 'RKH'), B = K.filter(x => x.sumber !== 'RKH');
    return ['*Staf: ' + r[0].staf + '*', '*Mandor: ' + r[0].mandor + '*', 'Hadir ' + hadir(r) + ' dari ' + orang(r) + ' orang', A.length && '\nPekerjaan RKH:', ...A.map(baris), B.length && '\nDi luar RKH:', ...B.map(baris), kosongK.length && '\nHadir, belum ada pekerjaan: ' + kosongK.map(x => x.nama).join(', '), tidak.length && '\nTidak hadir: ' + tidak.map(x => x.nama).join(', '), belum.length && '\nAbsensi belum diisi: ' + belum.length + ' orang'].filter(Boolean).join('\n'); };
  const lapor = d.lapor || {}, semuaM = [...new Set(d.baris.map(x => x.mandor))].sort(), belumM = semuaM.filter(m => !lapor[m]), kepalaT = '*KEGIATAN MANDORAN LAND DEVELOPMENT*\n' + hariTgl(d.dari) + '\n\n';
  const kartu = r => { const K = r.filter(x => x.pekerjaan), kosongK = r.filter(x => !x.pekerjaan), t = kepalaT + teksG(r), luar = K.filter(x => x.sumber !== 'RKH').length; return el('div', { class: 'kartu' }, el('div', { class: 'redup' }, 'Staf: ' + r[0].staf), el('h2', { style: 'margin:0 0 6px' }, r[0].mandor), el('div', { class: 'redup', style: 'margin:-2px 0 6px' }, orang(r) + ' orang di mandoran ini' + (lapor[r[0].mandor] ? ' · absensi sudah diisi' + (/\d/.test(lapor[r[0].mandor]) ? ' ' + lapor[r[0].mandor].replace(':', '.') : '') : ' · absensi belum diisi')), el('div', {}, cap('Hadir ' + hadir(r) + ' dari ' + orang(r), hadir(r) ? '' : 'k'), ' ', luar > 0 && cap(luar + ' di luar RKH', 'k')),
      K.map(x => el('div', { class: 'item' }, el('b', {}, x.nama), ' ', x.sumber !== 'RKH' && cap('Di luar RKH', 'k'), x.absen !== 'Hadir' && cap(x.absen, 'm'), el('div', {}, x.pekerjaan), el('div', { class: 'redup' }, detail(x)), el('div', { class: 'redup' }, [x.mulai && x.mulai + (x.selesai ? ' sampai ' + x.selesai : ''), x.jam !== '' && angka(x.jam) + ' jam', x.hasil && 'Hasil ' + x.hasil, x.status].filter(Boolean).join(' · ')))),
      kosongK.length > 0 && el('details', { open: ini }, el('summary', { style: 'padding:12px 0' }, 'Tanpa pekerjaan: ' + orang(kosongK) + ' orang'), kosongK.map(x => el('div', { class: 'baris' }, el('span', {}, x.nama), cap(x.absen === 'Hadir' ? 'Hadir' : x.absen, x.absen === 'Hadir' ? '' : 'k')))),
      bisa && el('div', { class: 'dua', style: 'margin-top:12px' }, tombol('Salin', () => salin(t)), pesanWA('Kirim lewat WA', t))); };
  const gambar = () => { const L = saring(), G = kelompok(L), K = L.filter(x => x.pekerjaan); bawah.replaceChildren(el('div', { class: 'kartu' }, el('div', { class: 'angka empat' }, [[hadir(L), 'Hadir'], [orang(K), 'Sudah ada pekerjaan'], [orang(L.filter(x => x.absen === 'Hadir' && !x.pekerjaan)), 'Hadir, belum ada pekerjaan'], [orang(K.filter(x => x.sumber !== 'RKH')), 'Di luar RKH']].map(([a, b]) => el('div', {}, el('b', {}, a), b))),
      ini && !mdr && el('p', { style: 'margin:12px 0 0' }, el('b', {}, semuaM.length - belumM.length + ' dari ' + semuaM.length + ' mandor sudah mengisi absensi. '), belumM.length > 0 && 'Belum: ' + belumM.join(', ') + '.'),
      bisa && el('div', { style: 'display:grid;gap:10px;margin-top:12px' }, tombol('Unduh atau kirim, pilih kolom', () => GPAUnduh.buka({ judul: 'Kegiatan Mandoran', berkas: 'Kegiatan_Mandoran_' + d.dari, info: [['Tanggal', hariTgl(d.dari)], ['Staf', F.staf || 'Semua'], ['Mandor', F.mandor || 'Semua'], ['Sumber', F.sumber || 'Semua']], tabel: [{ nama: 'Mandoran', kolom: KOLM.map(k => k[0]), baris: saring().map(x => KOLM.map(k => k[1] === 'tanggal' ? tgl(x.tanggal) : x[k[1]])), tersembunyi: ['NIK', 'Jabatan'] }] }), 'utama penuh'), G.length > 1 && tombol('Salin semua mandoran', () => salin(kepalaT + kelompok(saring()).filter(r => r.some(x => x.pekerjaan || x.absen === 'Hadir')).map(teksG).join('\n\n----------\n\n')), 'penuh'))),
    (d.rkhKosong || []).length > 0 && !F.mandor && el('details', { class: 'kartu', open: ini }, el('summary', {}, 'RKH yang belum ada orangnya: ' + d.rkhKosong.filter(x => !F.staf || x.staf === F.staf).length), d.rkhKosong.filter(x => !F.staf || x.staf === F.staf).map(x => el('div', { class: 'item' }, el('b', {}, x.kerja), el('div', {}, x.paddock + (x.ha ? ' · ' + angka(x.ha) + ' ha' : '')), el('div', { class: 'redup' }, 'Staf: ' + x.staf + (x.unit ? ' · ' + x.unit : ''))))),
    G.length ? el('div', { class: 'kolom', style: 'grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr))' }, G.slice(0, batasMandor).map(kartu)) : kosongK('Tidak ada data untuk pilihan ini.')); if (G.length > batasMandor) bawah.append(el('div', { class: 'kartu' }, el('p', {}, 'Menampilkan ' + batasMandor + ' dari ' + G.length + ' mandoran. Ringkasan tetap mencakup semuanya.'), tombol('Tampilkan 4 mandoran lainnya', () => { batasMandor += 4; gambar(); }, 'penuh'))); };
  const pil = (id, label, k, semua) => { const p = pilih(id, label, [...new Set(d.baris.map(x => x[k]).filter(Boolean))].sort(), '', semua); p.querySelector('select').onchange = e => { F[k] = e.target.value; batasMandor = mdr ? Infinity : 4; gambar(); }; return p; };
  tampil(el('h1', {}, ini ? 'Kegiatan hari ini' : 'Kegiatan mandoran'), el('p', { class: 'redup' }, hariTgl(d.dari) + (ini ? (mdr ? '. Bertambah sendiri begitu mandor mengisi.' : '. Mode ringan: tekan Muat ulang untuk data terbaru.') : '')), mdr ? tombol('Kembali ke absensi', () => mandor('absensi')) : segMon('mandoran'), !mdr && tombol('Muat ulang', () => { SIMPANAN.delete(kunciQ('laporanMandoran', { dari: tanggal || '' })); return buka(() => mandoran(tanggal)); }), el('div', { class: 'kartu', style: 'margin-top:12px' }, el('div', { class: 'dua' }, input('tman', 'Tanggal', { type: 'date', value: d.dari, max: d.hariIni, onchange: e => e.target.value && aman(mandoran(e.target.value)) }), pil('fsum', 'Pekerjaan', 'sumber', 'RKH dan di luar RKH')), !mdr && el('div', { class: 'dua' }, pil('fstaf', 'Staf', 'staf', 'Semua staf'), pil('fman', 'Mandor', 'mandor', 'Semua mandor'))), bawah);
  gambar(); clearTimeout(jamKegiatan); const t0 = tampilKe; if (ini && mdr) jamKegiatan = setTimeout(function ulang() { if (t0 !== tampilKe || !sesi) return; if (document.hidden || dlg.open || document.querySelector('dialog[open]')) { jamKegiatan = setTimeout(ulang, 15000); return; } const F0 = { ...F }; if (Object.values(F0).some(Boolean)) { jamKegiatan = setTimeout(ulang, 60000); return; } buka(() => mandoran(tanggal), true); }, 60000);
}

/* ===== Permintaan BBM: staf membuat, Askep menyetujui, lalu staf memasukkannya ke web Distribusi BBM. Manager dan KTU memproses di sana. ===== */
const WEBBBM = 'https://achmadsafiigpa-dot.github.io/Distribusi-BBM/', PERANBBM = ['Asisten', 'Kepala', 'KTU', 'Manager', 'Admin'];
const NODOK = /^REQ-\d{4}-\d{3,5}$/i, tanpaCek = x => x.status === 'Terkirim' && (!x.bbm || x.bbm === 'DIHAPUS');
let kMenu = '', tungguBBM = 0, izinBBM = false;
// Askep selalu boleh memutuskan. Pengelola boleh bila servernya sudah mengizinkan.
const PUTUSBBM = () => sesi.peran === 'Kepala' || (sesi.peran === 'Admin' && izinBBM);
const adaBBM = () => PERANBBM.includes(sesi.peran) && simpan.baca('gpa_bbm') === '1';
const lencanaBBM = () => { const b = [...$('nav').children].find(x => /^BBM/.test(x.textContent)); if (!b) return; b.querySelector('.lencana')?.remove(); if (tungguBBM) b.append(el('span', { class: 'lencana', 'aria-label': tungguBBM + ' menunggu' }, tungguBBM)); };
// Menu BBM baru muncul setelah bagian servernya dipasang.
async function cekBBM() {
  if (!sesi || HAL_INI !== 'monitoring' || !PERANBBM.includes(sesi.peran)) return;
  const t = sesi.token, dulu = adaBBM();
  try { const r = await panggil('cekBBM'); if (!sesi || sesi.token !== t) return; tungguBBM = r.jumlah; izinBBM = r.putus === true; simpan.tulis('gpa_bbm', '1'); } catch (e) { if (!/tidak dikenal/i.test(e.message)) return; simpan.hapus('gpa_bbm'); }
  if (!sesi || sesi.token !== t) return; if (dulu !== adaBBM() && kMenu) MENUS(kMenu); else lencanaBBM();
}
const WBBM = { 'Menunggu Askep': 'k', Disetujui: '', Ditolak: 'm', Terkirim: '', Dibatalkan: 'k' }, literT = n => angka(n) + ' L', STB = { PENDING_APPROVAL: ['Menunggu Manager', 'k'], APPROVED: ['Menunggu KTU (Yonyou)', 'k'], YONYOU_LINKED: ['Siap diisi', ''], REJECTED: ['Ditolak Manager', 'm'], DIHAPUS: ['Dihapus di web BBM', 'm'] }, stBBM = x => x.status === 'Terkirim' && !x.bbm ? (NODOK.test(x.nodok) ? ['Dicatat sendiri', 'k'] : ['Belum masuk web BBM', 'm']) : x.status !== 'Terkirim' ? [x.status, WBBM[x.status]] : x.bbm === 'YONYOU_LINKED' && Number(x.terisi) > 0 ? [Number(x.terisi) >= Number(x.setuju) ? 'Sudah diisi' : 'Terisi sebagian', Number(x.terisi) >= Number(x.setuju) ? '' : 'k'] : STB[x.bbm] || [x.bbm, 'k'], jamT = s => String(s).replace(':', '.');
const alurBBM = x => x.status === 'Terkirim' && x.bbm && x.bbm !== 'DIHAPUS' ? alur(['Staf', 'Askep', 'Manager', 'KTU', 'Diisi'], { PENDING_APPROVAL: 2, REJECTED: 2, APPROVED: 3, YONYOU_LINKED: Number(x.terisi) > 0 && Number(x.terisi) >= Number(x.setuju) ? 5 : 4 }[x.bbm], x.bbm === 'REJECTED') : alur(['Staf', 'Askep', 'Web BBM'], { 'Menunggu Askep': 1, Ditolak: 1, Disetujui: 2, Terkirim: NODOK.test(x.nodok) ? 3 : 2 }[x.status], x.status === 'Ditolak');
const teksBBM = x => ['PERMINTAAN BBM LAND DEVELOPMENT ' + x.id, 'Jenis BBM: ' + x.jenis, 'Tanggal: ' + tgl(x.tanggal), 'Jam: ' + jamT(x.jam), 'No. HP: ' + x.hp, 'Staf: ' + x.staf, x.askep && 'Disetujui Askep: ' + x.askep + ', ' + kapan(x.waktuAskep), '', ...x.unit.map((u, i) => [(i + 1) + '. ' + u.unit, u.operator, literT(u.liter), u.cara, u.lokasi && 'Lokasi ' + u.lokasi, u.lc && 'Block LC ' + u.lc, 'Paddock ' + u.paddock].filter(Boolean).join(' | ')), '', 'Total: ' + x.unit.length + ' unit, ' + literT(x.total), x.catatan && 'Catatan: ' + x.catatan].filter(v => v !== false && v != null && !(v === '' && !x.unit.length)).join('\n');
const daftarUnitBBM = x => [x.unit.map(u => el('div', { class: 'baris' }, el('div', {}, el('b', {}, u.unit), el('div', { class: 'redup' }, u.operator + ' · ' + u.paddock), el('div', { class: 'redup' }, [u.cara, u.lokasi, u.lc && 'Block LC ' + u.lc, u.sumber !== 'RKH' && 'di luar RKH'].filter(Boolean).join(' · '))), el('b', {}, literT(u.liter)))), el('div', { class: 'baris' }, el('b', {}, 'Total ' + x.unit.length + ' unit'), el('b', {}, literT(x.total)))];
async function bbm(segar) {
  const d = await panggil('daftarBBM'); izinBBM = d.putus === true; const stf = sesi.peran === 'Asisten', kep = PUTUSBBM();
  tungguBBM = d.daftar.filter(x => stf ? ['Disetujui', 'Ditolak'].includes(x.status) : kep && x.status === 'Menunggu Askep').length; simpan.tulis('gpa_bbm', '1'); MENUS('bbm');
  const kartu = x => el('div', { class: 'kartu' }, el('div', { class: 'baris', style: 'border:0;padding:0' }, el('div', {}, el('b', {}, x.id), el('div', { class: 'redup' }, 'Pengisian ' + tgl(x.tanggal) + ', ' + jamT(x.jam)), !stf && el('div', { class: 'redup' }, 'Staf: ' + x.staf)), cap(...stBBM(x))), el('p', { style: 'margin:8px 0' }, el('b', {}, literT(x.total)), ' ' + x.jenis.toLowerCase() + ' untuk ' + x.unit.length + ' unit'), x.status !== 'Dibatalkan' && alurBBM(x),
    x.status === 'Ditolak' && el('div', { class: 'awas' }, 'Alasan ' + x.askep + ': ' + x.catatanAskep), x.nodok && el('p', { class: 'redup' }, 'No. Dok web BBM: ' + x.nodok), tombol(kep && x.status === 'Menunggu Askep' ? 'Buka dan periksa' : stf && x.status === 'Disetujui' ? 'Kirim ke Bon BBM' : stf && x.status === 'Ditolak' ? 'Buka dan perbaiki' : 'Lihat', () => rinciBBM(x, d.hariIni, d.sambung), (kep && x.status === 'Menunggu Askep') || (stf && x.status === 'Disetujui') ? 'utama penuh' : 'penuh'));
  const urus = d.daftar.filter(x => stf ? ['Disetujui', 'Ditolak'].includes(x.status) : x.status === 'Menunggu Askep'), jalan = d.daftar.filter(x => !urus.includes(x) && ['Menunggu Askep', 'Disetujui', 'Ditolak'].includes(x.status)), usai = d.daftar.filter(x => ['Terkirim', 'Dibatalkan'].includes(x.status));
  tampil(el('div', { class: 'sempit' }, el('h1', {}, 'Permintaan BBM'), el('p', { class: 'redup' }, stf ? 'Disetujui Askep dulu, lalu dikirim ke web Distribusi BBM.' : kep ? (urus.length ? urus.length + ' menunggu persetujuan Bapak' : 'Tidak ada yang menunggu') : 'Hanya melihat. Persetujuan Manager dan KTU ada di web Distribusi BBM.'), stf && tombol('Buat permintaan', () => formBBM(null), 'utama penuh'),
    urus.length > 0 && [el('h2', {}, (stf ? 'Perlu Anda urus: ' : 'Menunggu Askep: ') + urus.length), urus.map(kartu)], jalan.length > 0 && [el('h2', {}, (stf ? 'Menunggu Askep: ' : 'Di staf: ') + jalan.length), jalan.map(kartu)], usai.length > 0 && el('details', { class: 'kartu', style: 'margin-top:18px' }, el('summary', {}, 'Terkirim dan batal, 31 hari terakhir: ' + usai.length), usai.map(x => el('div', { class: 'baris' }, el('div', {}, el('b', {}, x.id), el('div', { class: 'redup' }, tgl(x.tanggal) + ' · ' + x.unit.length + ' unit · ' + literT(x.total)), el('div', {}, cap(...stBBM(x)), x.nodok && el('span', { class: 'redup' }, x.nodok))), tombol('Lihat', () => rinciBBM(x, d.hariIni, d.sambung))))), !d.daftar.length && el('div', { class: 'kartu', style: 'margin-top:12px' }, 'Belum ada permintaan BBM.'),
    d.daftar.length > 0 && !diDasbor && el('div', { style: 'margin-top:12px' }, tombol('Unduh daftar', () => GPAUnduh.buka({ judul: 'Permintaan BBM Land Development', berkas: 'Permintaan_BBM_LD_' + d.hariIni, info: [['Diunduh', tgl(d.hariIni)]], tabel: [{ nama: 'Permintaan BBM', kolom: ['Nomor', 'Tanggal pengisian', 'Jam', 'Staf', 'Jenis BBM', 'Unit', 'Operator', 'Liter', 'Cara isi', 'Lokasi', 'Block LC', 'Paddock', 'Status', 'Askep', 'No. Dok web BBM', 'No. Yonyou', 'Total disetujui (L)', 'Total terisi (L)'], baris: d.daftar.flatMap(x => x.unit.map(u => [x.id, tgl(x.tanggal), jamT(x.jam), x.staf, x.jenis, u.unit, u.operator, u.liter, u.cara, u.lokasi, u.lc, u.paddock, stBBM(x)[0], x.askep, x.nodok, x.yonyou || '', x.setuju ? Number(x.setuju) : '', x.terisi ? Number(x.terisi) : ''])) }] }), 'penuh'))));
  // Status Manager, KTU, dan pengisian diambil dari web BBM setelah daftarnya tampil.
  if (d.sambung && segar !== true && d.daftar.some(x => x.status === 'Terkirim' && x.bbm)) { const t = tampilKe; panggil('statusBBM').then(async r => { if (!r.berubah) return; SIMPANAN.delete(kunciQ('daftarBBM')); if (t === tampilKe && sesi && !document.querySelector('dialog[open]')) await bbm(true); }).catch(() => {}); }
}
function rinciBBM(x, hariIni, sambung) {
  const stf = sesi.peran === 'Asisten', kep = PUTUSBBM(), S = x.status, dasar = { id: x.id, versi: x.versi }, kirim = async (a, isiD, t) => { await panggil(a, { ...dasar, ...isiD }, ['daftarBBM', {}]); await bbm(); pesan(t); };
  const putus = async s => { const c = $('cbbm').value.trim(); if (!s && !c) throw new Error('Tulis alasan penolakan dulu.'); await kirim('putusBBM', { setuju: s, catatan: c }, s ? 'Disetujui. Staf bisa mengirim bonnya.' : 'Ditolak dan dikembalikan ke staf.'); };
  const link = alamat('operator-monitoring.html') + '#bbm', brs = (a, b) => b && el('div', { class: 'baris' }, el('b', {}, a), el('span', {}, b));
  tampil(el('div', { class: 'sempit' }, tombol('Kembali ke daftar', () => bbm()), el('h1', { style: 'margin-top:12px' }, stf && S === 'Disetujui' ? 'Kirim ke Bon BBM' : 'Permintaan BBM'), el('p', { class: 'redup' }, x.id + ' · ' + x.staf), S !== 'Dibatalkan' ? alurBBM(x) : cap(S, 'k'),
    S === 'Ditolak' && el('div', { class: 'info m' }, 'Ditolak ' + x.askep + ': ' + x.catatanAskep), ['Menunggu Askep', 'Disetujui'].includes(S) && x.tanggal < hariIni && el('div', { class: 'info m' }, 'Tanggal pengisian sudah lewat. Web Distribusi BBM tidak menerimanya, jadi buat permintaan baru.'),
    el('div', { class: 'kartu' }, brs('Jenis BBM', x.jenis), brs('Tanggal dan jam', tgl(x.tanggal) + ', ' + jamT(x.jam)), brs('Nomor HP', x.hp), brs('Askep', x.askep && S !== 'Ditolak' && x.askep + ', ' + kapan(x.waktuAskep)), brs('Catatan Askep', S !== 'Ditolak' && x.catatanAskep), brs('Catatan staf', x.catatan), brs('No. Dok web BBM', x.nodok), brs('Dikirim', x.dikirim && kapan(x.dikirim)), brs('Status', x.bbm && stBBM(x)[0]), brs('No. Yonyou', x.yonyou), brs('Disetujui Manager', x.setuju && !['PENDING_APPROVAL', 'REJECTED'].includes(x.bbm) && literT(Number(x.setuju))), brs('Sudah terisi', Number(x.terisi) > 0 && literT(Number(x.terisi)))), el('div', { class: 'kartu' }, daftarUnitBBM(x)),
    kep && S === 'Menunggu Askep' && el('div', { class: 'kartu' }, input('cbbm', 'Catatan (wajib bila ditolak)', { maxlength: 300 }), el('div', { class: 'dua' }, tombol('Tolak', () => putus(false), 'bahaya'), tombol('Setujui', () => putus(true), 'utama'))),
    stf && S === 'Disetujui' && sambung && el('div', { class: 'kartu' }, el('p', {}, 'Bon langsung masuk ke web Distribusi BBM dan menunggu persetujuan Manager.'), tombol('Kirim ke Bon BBM', async () => { const r = await panggil('kirimBBM', { ...dasar, otomatis: true }, ['daftarBBM', {}]); await bbm(); pesan('Terkirim. No. Dok ' + r.nodok); }, 'utama penuh')),
    stf && S === 'Disetujui' && el(sambung ? 'details' : 'div', { class: 'kartu' }, sambung && el('summary', {}, 'Gagal terkirim? Isi sendiri'), el('ol', { class: 'langkah' }, el('li', {}, 'Salin isi bon ini.'), el('li', {}, 'Buka web Distribusi BBM, masuk, lalu tekan New Request di menu Request BBM.'), el('li', {}, 'Isi sesuai daftar di atas, lalu tekan Submit Request.'), el('li', {}, 'Tulis No. Dok yang muncul di bawah ini.')), el('div', { style: 'display:grid;gap:10px;margin:14px 0' }, tombol('Salin isi bon', () => salin(teksBBM(x)), 'penuh'), el('a', { class: 'tautan utama penuh', href: WEBBBM, target: '_blank', rel: 'noopener' }, 'Buka web Distribusi BBM')), input('nodok', 'No. Dok dari web Distribusi BBM', { maxlength: 20, autocomplete: 'off', autocapitalize: 'characters', placeholder: 'Contoh REQ-1229-001' }), tombol('Simpan, bon sudah dikirim', async () => { const n = $('nodok').value.trim(); if (!NODOK.test(n)) throw new Error('No. Dok harus seperti REQ-1229-001. Nomor itu muncul di web BBM setelah bon dibuat.'); await kirim('kirimBBM', { nodok: n }, 'Tercatat sudah dikirim.'); }, 'penuh')),
    stf && tanpaCek(x) && el('div', { class: 'kartu' }, el('div', { class: 'awas', style: 'margin-top:0' }, x.bbm === 'DIHAPUS' ? 'Bon ini sudah tidak ada di web BBM.' : NODOK.test(x.nodok) ? 'Nomor ini ditulis sendiri. Pastikan bonnya memang ada di web BBM.' : 'Bon ini belum masuk ke web BBM. Yang tertulis bukan No. Dok.'), el('div', { style: 'margin-top:12px' }, tombol('Belum ada di web BBM, kirim ulang', async () => { await panggil('ulangBBM', dasar); const d = await panggil('daftarBBM'), y = d.daftar.find(v => v.id === x.id); if (y) rinciBBM(y, d.hariIni, d.sambung); else await bbm(); pesan('Siap dikirim lagi.'); }, NODOK.test(x.nodok) ? 'penuh' : 'utama penuh'))),
    S === 'Terkirim' && el('div', { class: 'kartu' }, el('p', {}, 'Persetujuan Manager, nomor Yonyou dari KTU, dan pengisian dilanjutkan di web Distribusi BBM.'), el('a', { class: 'tautan penuh', href: WEBBBM, target: '_blank', rel: 'noopener' }, 'Buka web Distribusi BBM')),
    el('div', { style: 'display:grid;gap:10px' }, stf && S === 'Menunggu Askep' && pesanWA('Ingatkan Askep lewat WA', salam() + ', Bapak Askep. Mohon persetujuan permintaan BBM ' + x.id + ' untuk ' + tgl(x.tanggal) + ': ' + x.unit.length + ' unit, ' + literT(x.total) + ' ' + x.jenis.toLowerCase() + '. Buka di sini: ' + link), kep && S === 'Disetujui' && pesanWA('Kabari staf lewat WA', salam() + ', ' + x.staf + '. Permintaan BBM ' + x.id + ' sudah disetujui. Mohon dikirim ke web Distribusi BBM: ' + link),
      stf && ['Menunggu Askep', 'Ditolak'].includes(S) && tombol(S === 'Ditolak' ? 'Perbaiki dan ajukan lagi' : 'Ubah isinya', () => formBBM(x), S === 'Ditolak' ? 'utama penuh' : 'penuh'), stf && ['Menunggu Askep', 'Ditolak', 'Disetujui'].includes(S) && el('details', {}, el('summary', { style: 'padding:12px 0' }, 'Batalkan permintaan'), tombol('Ya, batalkan permintaan ini', () => kirim('batalBBM', {}, 'Permintaan dibatalkan.'), 'bahaya penuh')))));
}
async function formBBM(x) {
  const p = await panggil('pilihanBBM'), kode = new Map(p.unit), polos = v => String(v || '').toLowerCase().replace(/[^a-z]/g, ''), besok = new Date(Date.parse(p.hariIni + 'T00:00:00Z') + 86400000).toISOString().slice(0, 10);
  let B = x ? x.unit.map(u => ({ ...u, liter: String(u.liter) })) : [], ke = 0; const kotak = el('div'), kabar = el('p', { class: 'redup', role: 'status', style: 'margin:0' }), total = el('div', { class: 'baris' }), ulangi = el('div');
  const baca = () => B.forEach((b, i) => { if ($('bu' + i)) Object.assign(b, { unit: $('bu' + i).value, operator: $('bo' + i).value, paddock: $('bp' + i).value, liter: $('bl' + i).value, cara: $('bc' + i).value, lokasi: $('bk' + i).value, lc: $('bb' + i).value }); });
  const hitung = () => { baca(); const isiL = B.filter(b => nomor(b.liter) > 0); total.replaceChildren(el('b', {}, 'Total ' + isiL.length + ' dari ' + B.length + ' unit terisi'), el('b', {}, literT(bulat2(isiL.reduce((a, b) => a + nomor(b.liter), 0))))); ulangi.replaceChildren(); };
  // Lokasi di web BBM: F1 sampai F5 atau Fuel Station. Ditebak dari kode paddock, tetap bisa diubah.
  const LOKF = ['F1', 'F2', 'F3', 'F4', 'F5', 'Fuel Station'], LC = v => (p.lc || {})[String(v || '').trim().toUpperCase()] || '', lokasiF = (v, c) => { if (c === 'Station') return 'Fuel Station'; const m = /F-?([1-5])(?!\d)/i.exec(v || ''); return m ? 'F' + m[1] : ''; };
  const caraP = (b, i) => { const l = pilih('bc' + i, 'Cara isi', ['Mobile', 'Station'], b.cara || 'Mobile'); l.querySelector('select').onchange = e => { const k = $('bk' + i); if (e.target.value === 'Station') k.value = 'Fuel Station'; else if (k.value === 'Fuel Station') k.value = lokasiF($('bp' + i).value, 'Mobile'); }; return l; };
  const gambar = () => { kotak.replaceChildren(...B.map((b, i) => el('div', { class: 'kartu' }, el('div', { class: 'baris', style: 'border:0;padding:0 0 10px' }, el('div', {}, el('b', {}, 'Unit ' + (i + 1)), ' ', b.sumber === 'RKH' && cap('dari RKH')), el('button', { type: 'button', class: 'bahaya', 'aria-label': 'Hapus unit ' + (i + 1), onclick: () => { baca(); B.splice(i, 1); gambar(); } }, 'Hapus')),
    el('div', { class: 'dua' }, cari('bu' + i, 'Unit', p.unit, b.unit, () => { b.sumber = ''; hitung(); }), input('bl' + i, 'Liter', { inputmode: 'decimal', value: b.liter || '', oninput: hitung })), cari('bo' + i, 'Operator', p.operator, b.operator, hitung), el('div', { class: 'dua' }, cari('bp' + i, 'Paddock', p.lokasi, b.paddock, v => { $('bk' + i).value = lokasiF(v, $('bc' + i).value) || $('bk' + i).value; if (LC(v)) $('bb' + i).value = LC(v); hitung(); }), pilih('bk' + i, 'Lokasi', LOKF, b.lokasi, 'Pilih')), el('div', { class: 'dua' }, caraP(b, i), input('bb' + i, 'Block LC', { value: b.lc || '', maxlength: 60 })), (p.belumDiBBM || []).includes(b.unit) && el('div', { class: 'awas' }, 'Unit ini belum terdaftar di web BBM. Minta pemilik web BBM menambahkannya, supaya bonnya diterima.')))); hitung(); };
  // Unit di RKH: yang sudah punya operator diambil dari tugas mandor, sisanya dari RKH yang belum dibagi.
  const ambil = async () => { const n = ++ke, t = $('btg').value; baca(); kabar.textContent = 'Mengambil RKH ' + tgl(t) + '…'; let L = [], gagal = false;
    try { const d = await minta0('laporanMandoran', { dari: t }); if (d.dari === t) { const saya = v => polos(v) === polos(sesi.nama); d.baris.filter(r => saya(r.staf) && kode.has(r.unit)).forEach(r => L.push({ unit: r.unit, operator: p.operator.includes(r.nama) ? r.nama : '', paddock: r.lokasi })); (d.rkhKosong || []).filter(r => saya(r.staf) && r.unit).forEach(r => String(r.unit).split(/[^A-Za-z0-9-]+/).filter(k => kode.has(k)).forEach(k => L.push({ unit: k, operator: '', paddock: r.paddock }))); } else gagal = true; } catch (e) { gagal = true; }
    if (n !== ke || !kotak.isConnected) return; const ada = new Set(B.map(b => b.unit)); let tambah = 0; L.forEach(r => { if (ada.has(r.unit)) return; ada.add(r.unit); tambah++; B.push({ ...r, paddock: p.lokasi.includes(r.paddock) ? r.paddock : '', liter: '', cara: 'Mobile', lokasi: lokasiF(r.paddock), lc: LC(r.paddock), sumber: 'RKH' }); });
    kabar.textContent = L.length ? tambah + ' unit ditambahkan dari RKH ' + tgl(t) + '. Isi liternya, hapus yang tidak perlu.' : gagal ? 'RKH ' + tgl(t) + ' belum bisa diambil. Tambahkan unit sendiri di bawah.' : 'Belum ada unit di RKH Anda untuk ' + tgl(t) + '. Tambahkan unit sendiri di bawah.'; gambar(); };
  const ajukan = async tetap => { baca(); const tanpa = B.findIndex(b => !b.lokasi); if (tanpa >= 0) throw new Error('Unit ' + (tanpa + 1) + (B[tanpa].unit ? ' (' + B[tanpa].unit + ')' : '') + ': pilih lokasi.'); const r = await panggil('simpanBBM', { ...(x ? { id: x.id, versi: x.versi } : {}), tanggal: $('btg').value, jam: $('bjm').value, jenis: $('bjn').value, hp: $('bhp').value, catatan: $('bct').value, unit: B, tetap });
    if (r.dobel) { ulangi.replaceChildren(el('div', { class: 'info', role: 'alert' }, el('b', {}, 'Unit ini sudah diminta untuk tanggal yang sama:'), r.dobel.map(v => el('div', {}, v))), tombol('Tetap ajukan', () => ajukan(true), 'penuh')); ulangi.scrollIntoView({ block: 'center' }); return; } const d = await panggil('daftarBBM'), y = d.daftar.find(v => v.id === r.id); if (y) rinciBBM(y, d.hariIni, d.sambung); else await bbm(); pesan(r.id + ' diajukan ke Askep.'); };
  MENUS('bbm'); tampil(el('div', { class: 'sempit' }, tombol('Kembali ke daftar', () => bbm()), el('h1', { style: 'margin-top:12px' }, x ? 'Perbaiki permintaan' : 'Permintaan baru'), x && x.status === 'Ditolak' && el('div', { class: 'info m' }, 'Alasan ' + x.askep + ': ' + x.catatanAskep),
    el('div', { class: 'kartu' }, el('div', { class: 'dua' }, input('btg', 'Tanggal pengisian', { type: 'date', min: p.hariIni, value: x && x.tanggal >= p.hariIni ? x.tanggal : besok }), input('bjm', 'Jam pengisian', { type: 'time', value: x ? x.jam : '06:00' })), el('div', { class: 'dua' }, pilih('bjn', 'Jenis BBM', ['Solar', 'Pertamax'], x ? x.jenis : 'Solar'), input('bhp', 'Nomor HP', { type: 'tel', value: x ? x.hp : p.hp, maxlength: 20 })), tombol('Ambil unit dari RKH', ambil, 'penuh'), el('div', { style: 'margin-top:10px' }, kabar)),
    kotak, tombol('Tambah unit', () => { baca(); B.push({ cara: 'Mobile' }); gambar(); }, 'penuh'), el('details', { class: 'kartu', id: 'unitLain', style: 'margin-top:12px' }, el('summary', {}, 'Nomor unit tidak ada di daftar?'), el('p', { class: 'redup' }, 'Tambahkan sekali saja. Setelah itu semua staf bisa memilihnya.'), el('div', { class: 'dua' }, input('nuk', 'Nomor unit', { maxlength: 30, autocapitalize: 'characters', autocomplete: 'off', placeholder: 'Contoh TR044G' }), input('nun', 'Nama atau jenis', { maxlength: 60, placeholder: 'Contoh Traktor' })), tombol('Tambahkan ke daftar', async () => { baca(); const r = await panggil('tambahUnitBBM', { kode: $('nuk').value, nama: $('nun').value }), q = await panggil('pilihanBBM'); p.unit = q.unit; p.belumDiBBM = q.belumDiBBM; B.push({ unit: r.kode, cara: 'Mobile' }); gambar(); $('nuk').value = ''; $('nun').value = ''; $('unitLain').open = false; pesan('Unit ' + r.kode + ' masuk daftar.'); }, 'penuh')), el('div', { class: 'kartu', style: 'margin-top:12px' }, input('bct', 'Catatan (bila perlu)', { maxlength: 300, value: x ? x.catatan : '' }), total, ulangi, tombol('Ajukan ke Askep', async () => { ulangi.replaceChildren(); await ajukan(false); }, 'utama penuh'))));
  gambar(); if (!x) await ambil();
}

/* Tanda tangan timesheet: mandor lalu asisten */
async function setuju() {
  if (sesi.peran === 'Asisten') return setujuStaf();
  const d = await panggil('daftarSetuju'), mdr = sesi.peran === 'Mandor'; mdr ? MENUM('setuju') : MENUS('setuju');
  const kirim = async (x, s, alasan) => { await panggil('prosesTimesheet', { id: x.id, versi: x.versi, setuju: s, alasan }); pesan(s ? 'Timesheet ditandatangani.' : 'Timesheet dikembalikan ke operator.'); segarkanTunggu(); await setuju(); };
  tampil(el('div', { class: 'sempit' }, el('h1', {}, 'Tanda tangan timesheet'), mdr && segTS('mekanis'), el('p', { class: 'redup' }, d.length + ' menunggu tanda tangan ' + sesi.nama), d.map((x, i) => el('div', { class: 'kartu' }, el('h2', { style: 'margin:0' }, x.nama), el('p', { class: 'redup' }, x.unit + (x.implement ? ' + ' + x.implement : '') + ' · ' + tgl(x.tanggal) + ' · ' + x.shift, el('br'), x.dok),
    el('div', { class: 'angka' }, el('div', {}, el('b', {}, angka(x.total)), x.meter), el('div', {}, el('b', {}, angka(x.jam.OP)), 'Jam OP'), el('div', {}, el('b', {}, angka(x.bbmIsi)), 'BBM isi')), x.janggal && x.janggal.length > 0 && el('div', { class: 'awas' }, x.janggal.join('. ')), el('p', {}, x.meter + ' ' + angka(x.awal) + ' ke ' + angka(x.akhir), x.bbmPakai !== '' && '. BBM terpakai ' + angka(x.bbmPakai) + ' liter', x.catatan && '. Catatan: ' + x.catatan, x.ttdMandor && !mdr && '. Ditandatangani mandor ' + x.ttdMandor),
    x.detail.map(b => el('div', { class: 'item' }, cap(b.status, b.status === 'OP' ? '' : 'k'), b.statusJam === 'Dikoreksi' && cap('jam dikoreksi', 'k'), b.mulai + ' sampai ' + b.selesai + ' · ' + x.meter + ' ' + angka(b.awal) + ' ke ' + angka(b.akhir), el('div', {}, [b.pekerjaan, b.lokasi, b.output !== '' && 'Output ' + angka(b.output) + ' ' + b.satuan, b.wo && 'WO ' + b.wo, b.ket].filter(Boolean).join(' · ')), b.statusJam === 'Dikoreksi' && el('div', { class: 'redup' }, 'Alasan koreksi jam: ' + b.alasanJam))),
    tombol('Setujui & tanda tangani', () => kirim(x, true), 'utama penuh'), el('details', { style: 'margin-top:8px' }, el('summary', { style: 'padding:12px 0' }, 'Kembalikan untuk diperbaiki'), input('al' + i, 'Alasan', { maxlength: 300 }), tombol('Kembalikan', () => kirim(x, false, $('al' + i).value), 'bahaya')))), !d.length && el('div', { class: 'kartu' }, 'Semua timesheet sudah ditandatangani.')));
}

/* ===== Staf, HR, asisten, admin ===== */
const MENUS = k => { kMenu = k; return sesi.peran === 'Tamu' ? MENUT(k) : tanda(menu([...(sesi.peran === 'Asisten' ? [['setuju', 'Persetujuan', 'tugas', setuju], ['tugas', 'Tugas', 'traktor', () => tugasStaf()]] : BISASAH() ? [['setuju', 'Persetujuan', 'tugas', () => sah()]] : []), ...(adaBBM() ? [['bbm', 'BBM', 'bbm', () => bbm()]] : []), ['monitoring', 'Monitoring', 'grafik', () => ['HR', 'Staf'].includes(sesi.peran) ? monitoring() : mandoran()], ['histori', 'Histori', 'riwayat', () => histori()], ['panduan', 'Panduan', 'buku', panduan], ...(['HR', 'Admin'].includes(sesi.peran) ? [['sakit', 'Surat sakit', 'surat', sakit]] : []), ...(['Admin', 'Kepala'].includes(sesi.peran) ? [['akses', 'Kelola', 'kunci', akses]] : [])], k)); };
async function sakit() {
  const d = await panggil('daftarSakit'); MENUS('sakit');
  tampil(el('div', { class: 'sempit' }, el('h1', {}, 'Verifikasi surat sakit'), el('p', { class: 'redup' }, 'Cukup catat hasil pemeriksaan. Jangan tulis diagnosis.'), el('div', { class: 'kartu' }, d.length ? d.map(x => el('div', { class: 'baris' }, el('div', {}, el('b', {}, x.nama), el('div', { class: 'redup' }, tgl(x.tanggal) + ' · ' + x.shift)),
    el('div', { class: 'aksi' }, ['Terverifikasi', 'Tidak sesuai'].map(h => tombol(h, async () => { await panggil('verifikasiSakit', { tanggal: x.tanggal, id: x.id, hasil: h }); pesan('Hasil tersimpan.'); await sakit(); }))))) : 'Tidak ada yang menunggu.')));
}
async function akses() {
  const d = await panggil('daftarAkses'); MENUS('akses');
  const kata = { Disetujui: 'diaktifkan', Ditolak: 'ditolak', Dicabut: 'dinonaktifkan' };
  const baris = (x, a) => el('div', { class: 'baris' }, el('div', {}, el('b', {}, x.nama), el('div', { class: 'redup' }, ['Tamu', 'Rekan'].includes(x.peran) ? (x.peran === 'Tamu' ? 'Tamu, hanya melihat' : 'Rekan data') + ' · nomor ' + x.kode : x.peran + ' · ' + x.nik + ' · kode berakhiran ' + x.kode)), el('div', { class: 'aksi' }, a.map(([n, s, k]) => tombol(n, async () => { await panggil('prosesAkses', { id: x.id, status: s }, ['daftarAkses', {}]); await akses(); pesan('Akun ' + x.nama + ' ' + kata[s] + '.'); }, k))));
  const m = d.filter(x => x.status === 'Menunggu'), a = d.filter(x => x.status === 'Disetujui'), daftar = el('div');
  const isiAktif = q => daftar.replaceChildren(...a.filter(x => (x.nama + ' ' + x.nik + ' ' + x.peran).toLowerCase().includes(q.toLowerCase())).map(x => baris(x, [['Nonaktifkan', 'Dicabut', 'bahaya']])), a.length ? '' : 'Belum ada akun aktif.'); isiAktif('');
  segarkanTunggu(); tampil(el('h1', {}, 'Aktivasi akun'), segKelola('akun'), el('div', { class: 'sempit' }, el('p', { class: 'redup' }, 'Aktifkan hanya jika 4 angka terakhir kode sama dengan yang disebut orangnya. Kode lengkap ada di tab OP Pengguna pada spreadsheet.'), el('h2', {}, 'Menunggu: ' + m.length), el('div', { class: 'kartu' }, m.length ? m.map(x => baris(x, [['Aktifkan', 'Disetujui', 'utama'], ['Tolak', 'Ditolak', 'bahaya']])) : 'Tidak ada pendaftar baru.'), el('h2', {}, 'Akun aktif: ' + a.length), el('div', { class: 'kartu' }, a.length > 5 && input('cariakun', 'Cari akun', { type: 'search', oninput: e => isiAktif(e.target.value) }), daftar)));
}
/* Histori: satu baris per penugasan, dipilih menurut tanggal update atau tanggal kerja */
const POSISI = { Selesai: '', 'P2H belum': 'm', 'Unit ditahan': 'm', Dikembalikan: 'm' }, TUNGGU = ['Menunggu mandor', 'Menunggu asisten'];
let sarHist = null;
const segHist = kini => segmen('Tampilan histori', [['mekanis', 'Mekanis'], ['manual', 'Manual'], ...(['Admin', 'Asisten', 'Kepala', 'KTU', 'Manager', 'Tamu'].includes(sesi.peran) ? [['rkh', 'RKH dan sisa']] : [])], kini, k => buka(() => k === 'rkh' ? banding() : histori(k)));
async function banding(tanggal) {
  const d = await panggil('bandingRKH', { tanggal }); MENUS('histori');
  const t = input('btgl', 'Tanggal RKH', { type: 'date', value: d.tanggal, onchange: e => e.target.value && aman(banding(e.target.value)) });
  tampil(el('h1', {}, 'RKH dan hasil lapangan'), segHist('rkh'), el('p', { class: 'redup' }, 'Hasil dari operator dan mandor di samping rencana staf. Tab RKH tidak diubah.'), el('div', { class: 'kartu' }, t, !diDasbor && sesi.peran !== 'Tamu' && tombol('Unduh dan pilih kolom', async () => GPAUnduh.buka({ judul: 'RKH dan Hasil Lapangan', berkas: 'RKH_dan_Hasil_' + d.tanggal, info: [['Tanggal', tgl(d.tanggal)]], tabel: [{ nama: 'RKH dan Hasil', kolom: ['Staf', 'No WO', 'Paddock', 'Pekerjaan', 'Opr Code', 'COA', 'Luas baku (ha)', 'Rencana (ha)', 'HK rencana', 'Unit di RKH', 'Tugas diberikan', 'Timesheet masuk', 'Orang manual', 'Hasil lapangan (ha)', 'Hasil di paddock tambahan (ha)', 'Realisasi diisi staf (ha)', 'Sisa (ha)'], baris: d.baris.map(x => [x.asisten, x.wo, x.paddock, x.kerja, x.kode, x.coa, x.baku, x.ha, x.hk, x.unit, x.tugas, x.ts, x.orang, x.hasil, x.lain, x.realisasi === '' ? '' : Number(x.realisasi), x.sisa]) }] }), 'penuh')),
    d.luar > 0 && el('div', { class: 'info' }, d.luar + ' tugas unit diberikan di luar RKH.'), el('div', { class: 'kartu' }, d.baris.length ? d.baris.map(x => el('div', { class: 'item' }, el('b', {}, x.kerja), el('div', {}, x.paddock + ' · ' + x.asisten), el('div', { class: 'redup' }, 'COA ' + x.kode + ' ' + x.coa + ' · ' + (x.unit ? x.tugas + ' tugas untuk ' + x.unit + ' unit, ' + x.ts + ' timesheet masuk' : x.orang + ' orang')), el('div', { class: 'angka empat', style: 'margin:10px 0 0' }, [[x.baku, 'Luas baku (ha)'], [x.ha, 'RKH (ha)'], [x.realisasi === '' ? '' : Number(x.realisasi), 'Realisasi (ha)'], [x.sisa, 'Sisa (ha)']].map(([a, n]) => el('div', {}, el('b', {}, a === '' || a === undefined ? '-' : angka(a)), n))), el('div', { class: 'redup' }, 'Hasil dari operator dan mandor: ' + angka(x.hasil) + ' ha'), x.lain > 0 && el('div', { class: 'redup' }, 'Ditambah ' + angka(x.lain) + ' ha di paddock tambahan.'))) : 'Tidak ada RKH pada tanggal ini.'));
}
async function histori(jenis = 'mekanis') {
  const hari = new Date(Date.now() + 9 * 3600000).toISOString().slice(0, 10);
  const H = sarHist = sarHist || { dasar: 'kerja', dari: hari, sampai: hari };
  MENUS('histori');
  const dasar = pilih('hdasar', 'Pilih menurut', [['update', 'Tanggal update'], ['kerja', 'Tanggal kerja']], H.dasar);
  const validasi = () => {
    const dari = $('hdari').value, sampai = $('hsampai').value;
    if (!dari || !sampai || dari > sampai) throw new Error('Pilih rentang tanggal yang benar.');
    if ((Date.parse(sampai) - Date.parse(dari)) / 86400000 > 30) throw new Error('Pilih maksimal 31 hari per permintaan.');
    H.dasar = $('hdasar').value; H.dari = dari; H.sampai = sampai;
  };
  tampil(el('h1', {}, 'Histori pekerjaan'), segHist(jenis),
    el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, 'Mode ringan'),
      el('p', { class: 'redup' }, 'Pilih tanggal dahulu. Untuk sinyal lemah, gunakan satu hari. Data baru diminta setelah tombol ditekan.'),
      dasar, el('div', { class: 'dua' }, input('hdari', 'Dari', { type: 'date', value: H.dari }), input('hsampai', 'Sampai', { type: 'date', value: H.sampai })),
      tombol('Tampilkan histori', async () => { validasi(); await buka(() => historiData(jenis)); }, 'utama penuh')));
}
async function historiData(jenis = 'mekanis') {
  const H = sarHist, F = {}; let batasWaktu;
  const d = await Promise.race([panggil('histori', { ...H }), new Promise((_, tolak) => { batasWaktu = setTimeout(() => tolak(new Error('Server histori belum menjawab. Coba rentang satu hari atau tekan Coba lagi. Koneksi/data lama tidak diubah.')), 20000); })]).finally(() => clearTimeout(batasWaktu));
  MENUS('histori');
  let kpi = 'Tugas', q = '', tampak = 30;
  const uji = { Tugas: () => true, Selesai: x => x.posisi === 'Selesai', 'P2H belum': x => x.posisi === 'P2H belum', 'Timesheet belum': x => ['Timesheet belum', 'Unit ditahan', 'Dikembalikan'].includes(x.posisi), 'Menunggu tanda tangan': x => TUNGGU.includes(x.posisi) };
  const kolom = [['asisten', 'Asisten'], ['mandor', 'Mandor'], ['pekerjaan', 'Pekerjaan'], ['unit', 'Unit'], ['lokasi', 'Lokasi']];
  const saring = () => d.baris.filter(x => kolom.every(([k]) => !F[k] || x[k] === F[k]) && q.split(/\s+/).every(k => [x.nama, x.nik, x.unit, x.implement, x.lokasi, x.mandor, x.pekerjaan].join(' ').toLowerCase().includes(k)));
  const hasil = el('div'), wkt = s => s.slice(8, 10) + '/' + s.slice(5, 7) + (s.length > 10 ? ' ' + jamAja(s) : '');
  const saringM = () => d.manual.filter(x => ['asisten', 'mandor', 'pekerjaan', 'lokasi'].every(k => !F[k] || x[k] === F[k]) && !F.unit && q.split(/\s+/).every(k => [x.nama, x.nik, x.alat, x.lokasi, x.mandor, x.pekerjaan].join(' ').toLowerCase().includes(k)));
  const gambarM = () => { const r = saringM(); hasil.replaceChildren(el('div', { class: 'kartu' }, r.length ? r.slice(0, tampak).map(x => el('div', { class: 'baris hist' }, el('div', {}, el('b', {}, x.nama), el('div', {}, x.pekerjaan + ' · ' + x.lokasi), el('div', { class: 'redup' }, coaM(x)), el('div', { class: 'redup' }, tgl(x.tanggal) + (x.mulai ? ' · ' + jamM(x) + ' · alat: ' + x.alat : '') + ' · ' + x.mandor)), el('div', { class: 'progres' }, cap(x.status === 'Selesai' ? 'Menunggu hasil mandor' : x.status, x.status === 'Hasil masuk' ? '' : 'k'), x.hasil && el('div', {}, 'Hasil ' + x.hasil.orang + ' orang: ' + angka(x.hasil.hasil) + ' ' + x.hasil.satuan), x.hasil && el('div', { class: 'redup' }, x.hasil.ket)))) : 'Tidak ada pekerjaan manual pada tanggal dan saringan ini.', r.length > tampak && tombol('Tampilkan lebih banyak', async () => { tampak += 30; gambar(); }, 'penuh'))); };
  const gambar = () => {
    if (jenis === 'manual') return gambarM();
    const b = saring(), r = b.filter(uji[kpi]);
    hasil.replaceChildren(el('div', { class: 'kpi', style: 'margin-bottom:12px' }, Object.keys(uji).map(k => { const n = b.filter(uji[k]).length; return el('button', { type: 'button', class: n && !['Tugas', 'Selesai'].includes(k) ? 'k' : '', 'aria-pressed': String(k === kpi), onclick: () => { kpi = k; tampak = 30; gambar(); } }, el('b', {}, String(n)), k); })),
      el('div', { class: 'kartu' }, r.length ? r.slice(0, tampak).map(x => el('div', { class: 'baris hist' }, el('div', {}, el('b', {}, x.nama), el('div', {}, x.unit + (x.implement ? ' + ' + x.implement : '') + ' · ' + x.lokasi), el('div', { class: 'redup' }, x.pekerjaan), el('div', { class: 'redup' }, 'Kerja ' + wkt(x.tanggal) + ' · ' + x.shift + ' · ' + x.mandor)),
        el('div', { class: 'progres' }, el('div', { class: 'petak', role: 'img', 'aria-label': 'Progres ' + x.tahap + ' dari 5' }, [1, 2, 3, 4, 5].map(i => el('i', { class: i <= x.tahap ? 'o' : i === x.tahap + 1 ? 'p' : '' }))), cap(x.posisi, x.posisi in POSISI ? POSISI[x.posisi] : 'k'), el('div', { class: 'redup' }, 'Update ' + wkt(x.update)), x.ts && el('div', {}, 'OP ' + angka(x.ts.jam.OP) + ' jam' + keluaran(x).map(([s, n]) => ' · ' + angka(n) + ' ' + s).join(''))))) : 'Tidak ada tugas pada tanggal dan saringan ini.', r.length > tampak && tombol('Tampilkan lebih banyak (' + (r.length - tampak) + ' lagi)', async () => { tampak += 30; gambar(); }, 'penuh')));
  };
  const ganti = (k, v) => { H[k] = v; if (H.dari && H.sampai) aman(histori(jenis)); }, dasar = pilih('hdasar', 'Pilih menurut', [['update', 'Tanggal update'], ['kerja', 'Tanggal kerja']], H.dasar); dasar.querySelector('select').onchange = e => ganti('dasar', e.target.value);
  const info = () => [[H.dasar === 'kerja' ? 'Tanggal kerja' : 'Tanggal update', tgl(H.dari) + ' sampai ' + tgl(H.sampai)], ...kolom.map(([k, n]) => [n, F[k] || (k === 'mandor' || k === 'pekerjaan' ? 'Semua' : '')]), ['Cari', q]], nama = 'Histori_Pekerjaan_' + H.dari + '_sampai_' + H.sampai;
  tampil(el('h1', {}, 'Histori pekerjaan'), segHist(jenis), el('p', { class: 'redup' }, jenis === 'manual' ? 'Jam dan alat bantu dari operator, hasil dari mandor' : 'Progres setiap tugas: Tugas, P2H, Timesheet, Mandor, Asisten'), el('div', { class: 'kartu' }, dasar, el('div', { class: 'dua' }, input('hdari', 'Dari', { type: 'date', value: H.dari, onchange: e => ganti('dari', e.target.value) }), input('hsampai', 'Sampai', { type: 'date', value: H.sampai, onchange: e => ganti('sampai', e.target.value) })), input('hcari', 'Cari', { type: 'search', placeholder: 'Nama, unit, paddock', oninput: e => { q = e.target.value.toLowerCase().trim(); tampak = 30; gambar(); } }),
    el('details', {}, el('summary', { style: 'padding:6px 0 12px;font-weight:600' }, 'Saringan lain'), el('div', { class: 'dua' }, kolom.map(([k, n]) => { const l = pilih('h_' + k, n, [...new Set([...d.baris, ...d.manual].map(x => x[k]).filter(Boolean))].sort(), '', 'Semua'); l.querySelector('select').onchange = e => { F[k] = e.target.value; tampak = 30; gambar(); }; return l; }))),
    sesi.peran !== 'Tamu' && el('div', { class: 'aksi' }, !diDasbor && tombol('Unduh Excel', () => unduh(nama, r => excelHistori(r, d.kritis, info(), saringM()), saring()), 'utama'), !diDasbor && tombol('Word, PDF, WhatsApp', async () => GPAUnduh.buka({ judul: 'Histori Pekerjaan', berkas: nama, info: info(), tabel: tabelHistori(saring(), d.kritis, saringM()).map(t => ({ nama: t.nama, kolom: t.kolom.map(k => k[0]), baris: t.baris.map(r => r.map(v => v instanceof Date ? v.toISOString().slice(0, 16).replace('T', ' ').replace(' 00:00', '') : v && v.formula ? v.result : v)) })) })), tombol('Muat ulang', () => { SIMPANAN.delete(kunciQ('histori', H)); return buka(() => historiData(jenis)); }))), hasil);
  gambar();
}
const keluaran = x => { const o = {}; (x.ts ? x.ts.detail : []).forEach(b => { if (b.output !== '' && b.output) o[b.satuan] = Math.round(((o[b.satuan] || 0) + b.output) * 100) / 100; }); return Object.entries(o); };

async function monitoring(tanggal) {
  const d = await panggil('monitoring', { tanggal }), F = {}, kolom = [['asisten', 'Asisten'], ['mandor', 'Mandor'], ['shift', 'Shift'], ['unit', 'Unit'], ['lokasi', 'Lokasi']]; MENUS('monitoring');
  let kpi = 'Semua operator', q = '', batas = 30;
  const A = s => x => x.absen === s, uji = {
    'Semua operator': () => true, 'Hadir': A('Hadir'), 'Belum dikonfirmasi': A('Belum dikonfirmasi'), 'Tidak hadir': A('Tidak hadir'), 'Mangkir': A('Mangkir'), 'Izin': A('Izin'), 'P1': A('P1'), 'Sakit': A('Sakit'), 'Cuti': A('Cuti'), 'Libur': A('Libur'),
    'Belum P2H': x => x.tugasId && !x.p2h, 'Belum timesheet': x => x.tugasId && !x.ts, 'Belum ditugaskan': x => x.absen === 'Hadir' && !x.tugasId && !x.manual, 'Pekerjaan manual': x => !!x.manual, 'Unit ditahan': x => x.p2h && !x.p2h.boleh, 'Ada temuan P2H': x => x.p2h && x.p2h.jumlah > 0, 'Belum ditandatangani': x => x.ts && x.ts.persetujuan !== 'Disetujui'
  };
  const saring = () => d.baris.filter(x => kolom.every(([k]) => !F[k] || x[k] === F[k]) && q.split(/\s+/).every(k => [x.nama, x.nik, x.unit, x.implement, x.lokasi, x.mandor].join(' ').toLowerCase().includes(k)));
  const orang = r => new Set(r.map(x => x.nik)).size, atas = el('div'), bawah = el('div');
  const buka = k => { kpi = k; batas = 30; gambar(); if (innerWidth < 900) bawah.scrollIntoView({ block: 'start' }); };
  const gambar = () => {
    const b = saring(), n = k => orang(b.filter(uji[k])), kotak = (k, kelas) => el('button', { type: 'button', class: n(k) ? kelas || '' : '', 'aria-pressed': String(k === kpi), onclick: () => buka(k) }, el('b', {}, String(n(k))), k), wajib = b.filter(x => x.tugasId), W = wajib.length;
    const patuh = (nama, sdh, k) => el('button', { type: 'button', 'aria-pressed': String(k === kpi), onclick: () => buka(k) }, el('div', { class: 'a' }, el('span', {}, nama), el('b', {}, sdh + ' / ' + W)), el('div', { class: 'lajur' }, el('i', { style: 'width:' + (W ? sdh / W * 100 : 0) + '%' })), el('div', { class: 'redup', style: 'margin-top:4px' }, W ? W - sdh ? W - sdh + ' laporan belum masuk, ketuk untuk melihat nama' : 'Lengkap' : 'Belum ada penugasan'));
    const M = [...new Set(b.map(x => x.mandor))].map(m => { const r = wajib.filter(x => x.mandor === m); return [m, r.length, r.filter(x => x.p2h).length + r.filter(x => x.ts).length]; }).filter(x => x[1]).sort((a, z) => a[2] / a[1] - z[2] / z[1]);
    atas.replaceChildren(el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, 'Kepatuhan pengisian laporan'), el('div', { class: 'patuh' }, patuh('P2H', wajib.filter(x => x.p2h).length, 'Belum P2H'), patuh('Timesheet', wajib.filter(x => x.ts).length, 'Belum timesheet'))),
      el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, 'Perlu tindakan'), el('div', { class: 'kpi' }, kotak('Unit ditahan', 'a'), kotak('Ada temuan P2H', 'k'), kotak('Belum ditugaskan', 'k'), kotak('Belum ditandatangani', 'k'))),
      el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, 'Kehadiran'), el('div', { class: 'kpi' }, ['Semua operator', 'Hadir', 'Belum dikonfirmasi', ...(sesi.peran === 'Tamu' ? ['Tidak hadir'] : ['Mangkir', 'Izin', 'P1', 'Sakit', 'Cuti', 'Libur']), 'Pekerjaan manual'].map(k => kotak(k, k === 'Mangkir' ? 'a' : k === 'Belum dikonfirmasi' ? 'k' : '')))),
      M.length > 0 && el('div', { class: 'kartu' }, el('h2', { style: 'margin-top:0' }, 'Laporan masuk per mandor'), M.map(([m, w, s]) => el('div', { style: 'margin-top:12px' }, el('div', { class: 'baris', style: 'border:0;padding:0;flex-wrap:nowrap' }, el('span', {}, m), el('b', {}, s + ' / ' + w * 2)), el('div', { class: 'lajur' }, el('i', { style: 'width:' + s / w / 2 * 100 + '%' }))))));
    const r = b.filter(uji[kpi]);
    bawah.replaceChildren(el('h2', { style: 'margin-top:4px' }, kpi + ': ' + orang(r) + ' orang'), el('div', { class: 'kartu' }, r.length ? r.slice(0, batas).map(x => el('div', { class: 'baris' }, el('div', {}, el('b', {}, x.nama), el('div', { class: 'redup' }, x.mandor + (x.shift ? ' · ' + x.shift : '')), x.tugasId && el('div', { class: 'redup' }, x.unit + (x.implement ? ' + ' + x.implement : '') + ' · ' + x.lokasi),
      x.manual && el('div', { class: 'redup' }, 'Manual: ' + x.manual),
      x.p2h && x.p2h.temuan && el('details', {}, el('summary', { style: 'padding:8px 0' }, x.p2h.jumlah + ' temuan P2H'), x.p2h.temuan.split('; ').map(y => el('p', { style: 'margin:0 0 6px' }, y)), fotoTemuan(x.tugasId, x.p2h.foto))),
      el('div', {}, cap(x.absen + (x.verifikasi ? ' · ' + x.verifikasi : ''), x.absen === 'Hadir' ? '' : x.absen === 'Mangkir' ? 'm' : 'k'), x.tugasId && cap(x.p2h ? x.p2h.boleh ? 'P2H sudah' : 'Unit ditahan' : 'P2H belum', x.p2h ? x.p2h.boleh ? '' : 'm' : 'k'), x.tugasId && cap(x.ts ? 'Timesheet: ' + x.ts.persetujuan : 'Timesheet belum', x.ts && x.ts.persetujuan === 'Disetujui' ? '' : 'k')))) : 'Tidak ada data.'));
    if (r.length > batas) bawah.append(el('div', { class: 'kartu' }, el('p', {}, 'Menampilkan ' + batas + ' dari ' + r.length + ' baris. Ringkasan dan unduhan tetap mencakup semua data.'), tombol('Tampilkan 30 lainnya', () => { batas += 30; gambar(); }, 'penuh')));
  };
  const t = el('input', { id: 'tgl', type: 'date', value: d.tanggal, onchange: () => t.value && aman(monitoring(t.value)) });
  const sar = el('details', {}, el('summary', { style: 'padding:6px 0 12px;font-weight:600' }, sesi.peran === 'Tamu' ? 'Saringan lain' : 'Saring dan unduh'), el('div', { class: 'dua' }, kolom.map(([k, n]) => { const l = pilih('f_' + k, n, [...new Set(d.baris.map(x => x[k]).filter(Boolean))].sort(), '', 'Semua'); l.querySelector('select').onchange = e => { F[k] = e.target.value; batas = 30; gambar(); }; return l; })),
    sesi.peran !== 'Tamu' && el('div', { class: 'aksi' }, !diDasbor && tombol('Unduh dan pilih kolom', () => GPAUnduh.buka({ judul: 'Operator Monitoring', berkas: 'Operator_Monitoring_' + d.tanggal, info: [['Tanggal', tgl(d.tanggal)], ['Asisten', F.asisten || 'Semua'], ['Mandor', F.mandor || 'Semua'], ['Shift', F.shift || 'Semua'], ['Cari', q]], tabel: tabelUnduh(saring()) }), 'utama'), tombol('Unduh form timesheet', () => unduh('Timesheet_GPA_' + d.tanggal, formResmi, saring())), tombol('Muat ulang', () => { SIMPANAN.clear(); return monitoring(d.tanggal); })));
  tampil(el('h1', {}, 'Operator Monitoring'), ['Asisten', 'Admin', 'Kepala', 'KTU', 'Manager', 'Tamu'].includes(sesi.peran) && segMon('ringkas'), el('p', { class: 'redup' }, 'Kehadiran, penugasan, P2H, dan timesheet'), el('div', { class: 'kartu' }, el('div', { class: 'dua' }, el('label', {}, 'Tanggal kerja', t), el('label', {}, 'Cari', el('input', { id: 'cari', type: 'search', placeholder: 'Nama, unit', oninput: e => { q = e.target.value.toLowerCase().trim(); batas = 30; gambar(); } }))), sar), el('div', { class: 'kolom' }, atas, bawah));
  gambar();
}

/* Excel */
function lembar(b) {
  const grup = k => { const g = {}; b.forEach(x => (g[x[k]] = g[x[k]] || []).push(x)); return Object.entries(g); };
  const n = (r, f) => new Set(r.filter(f).map(x => x.nik)).size;
  const jml = (r, k, m) => Math.round(r.reduce((a, x) => a + (x.ts && (!m || x.ts.meter === m) ? Number(k in x.ts.jam ? x.ts.jam[k] : x.ts[k]) || 0 : 0), 0) * 100) / 100;
  const ringkas = r => ({ Operator: n(r, () => 1), Hadir: n(r, x => x.absen === 'Hadir'), Mangkir: n(r, x => x.absen === 'Mangkir'), Izin: n(r, x => x.absen === 'Izin'), P1: n(r, x => x.absen === 'P1'), Sakit: n(r, x => x.absen === 'Sakit'), Cuti: n(r, x => x.absen === 'Cuti'), Libur: n(r, x => x.absen === 'Libur'), 'Belum dikonfirmasi': n(r, x => x.absen === 'Belum dikonfirmasi'), 'Belum P2H': n(r, x => x.tugasId && !x.p2h), 'Belum timesheet': n(r, x => x.tugasId && !x.ts), 'Belum ditandatangani': n(r, x => x.ts && x.ts.persetujuan !== 'Disetujui'), 'Total HM': jml(r, 'total', 'HM'), 'Total KM': jml(r, 'total', 'KM'), 'Unit ditahan': r.filter(x => x.p2h && !x.p2h.boleh).length, 'Jam OP': jml(r, 'OP'), 'Jam ST': jml(r, 'ST'), 'Jam BD': jml(r, 'BD'), 'Jam PM': jml(r, 'PM'), 'BBM isi (liter)': jml(r, 'bbmIsi') });
  const satu = [...new Map(b.map(x => [x.nik, x])).values()], tugas = b.filter(x => x.tugasId);
  const id = x => ({ NIK: x.nik, Nama: x.nama, Mandor: x.mandor, Shift: x.shift });
  const kerja = x => ({ Unit: x.unit, Implement: x.implement, Lokasi: x.lokasi, Pekerjaan: x.pekerjaan });
  return {
    'Ringkasan': Object.entries(ringkas(b)).map(([k, v]) => ({ Keterangan: k, Jumlah: v })),
    'Rekap Mandor': grup('mandor').map(([k, r]) => ({ Mandor: k, Asisten: r[0].asisten, ...ringkas(r) })),
    'Rekap Operator': satu.map(x => { const r = tugas.filter(y => y.nik === x.nik); return { ...id(x), Absensi: x.absen, Penugasan: r.length, P2H: r.filter(y => y.p2h).length, Timesheet: r.filter(y => y.ts).length, 'Belum ditandatangani': n(r, x => x.ts && x.ts.persetujuan !== 'Disetujui'), 'Total HM': jml(r, 'total', 'HM'), 'Total KM': jml(r, 'total', 'KM'), 'Unit ditahan': r.filter(x => x.p2h && !x.p2h.boleh).length, 'Jam OP': jml(r, 'OP'), 'Jam ST': jml(r, 'ST'), 'Jam BD': jml(r, 'BD'), 'Jam PM': jml(r, 'PM'), 'BBM isi (liter)': jml(r, 'bbmIsi') }; }),
    'Absensi': satu.map(x => ({ ...id(x), Jabatan: x.jabatan, Asisten: x.asisten, Status: x.absen, 'Verifikasi surat': x.verifikasi })),
    'Penugasan': tugas.map(x => ({ ...id(x), ...kerja(x), P2H: x.p2h ? 'Sudah' : 'Belum', Timesheet: x.ts ? 'Sudah' : 'Belum' })),
    'P2H': tugas.filter(x => x.p2h).map(x => ({ ...id(x), Unit: x.unit, Form: x.p2h.form, Implement: x.implement, 'Keputusan implement': x.p2h.keputusanImp, 'Jumlah foto': x.p2h.foto.length, Meter: x.p2h.meter, 'Meter awal': x.p2h.hm, Keputusan: x.p2h.keputusan, 'Jumlah temuan': x.p2h.jumlah, Temuan: x.p2h.temuan, Catatan: x.p2h.catatan, 'Pemeriksaan mandor': x.p2h.status, 'Catatan mandor': x.p2h.catatanPemeriksa, Pemeriksa: x.p2h.pemeriksa, Waktu: x.p2h.waktu, 'Rincian per item': x.p2h.rincian })),
    'Greasing': tugas.filter(x => x.p2h).map(x => ({ ...id(x), Unit: x.unit, Status: x.p2h.greasing, Tipe: x.p2h.konfig, 'Total titik': x.p2h.titik, 'Sudah grease': x.p2h.sudah, 'Belum grease': x.p2h.belum, Catatan: x.p2h.catatanGreasing })),
    'Timesheet': tugas.filter(x => x.ts).map(x => { const s = x.ts; return { 'No. Dokumen': s.dok, ...id(x), Unit: x.unit, Implement: x.implement, Lokasi: x.lokasi, Meter: s.meter, 'Meter awal': s.awal, 'Meter akhir': s.akhir, 'Total meter': s.total, 'BBM awal': s.bbmAwal, 'BBM isi': s.bbmIsi, 'BBM akhir': s.bbmAkhir, 'BBM terpakai': s.bbmPakai, 'Jam OP': s.jam.OP, 'Jam ST': s.jam.ST, 'Jam BD': s.jam.BD, 'Jam PM': s.jam.PM, Catatan: s.catatan, Persetujuan: s.persetujuan, 'TTD operator': s.nama, 'Waktu operator': s.waktu, 'TTD mandor': s.ttdMandor, 'Waktu mandor': s.waktuMandor, 'TTD asisten': s.ttdAsisten, 'Waktu asisten': s.waktuAsisten }; }),
    'Detail Pekerjaan': tugas.filter(x => x.ts).flatMap(x => x.ts.detail.map(b => ({ 'No. Dokumen': x.ts.dok, Nama: x.nama, Unit: x.unit, 'No.': Number(b.no), 'Jam mulai': b.mulai, 'Jam selesai': b.selesai, 'HM awal': b.awal, 'HM akhir': b.akhir, Lokasi: b.lokasi, 'No. WO': b.wo, Pekerjaan: b.pekerjaan, 'Jam kerja': b.jam, 'HM total': b.total, Output: b.output, Satuan: b.satuan, Status: b.status, Keterangan: b.ket })))
  };
}
/* Excel histori: satu baris lengkap per tugas, lalu rekap dan rinciannya. Kolom: [judul, lebar, format] */
function tabelHistori(b, kritis, M = []) {
  const T = s => { if (!s) return ''; const d = new Date((s.length > 10 ? s.replace(' ', 'T') : s + 'T00:00:00') + 'Z'); return isNaN(d) ? s : d; }, J = s => s ? (s.length > 5 ? s.slice(11, 16) : s) : '', n1 = '#,##0.0', dt = 'dd/mm/yyyy hh:mm', dd = 'dd/mm/yyyy';
  const kerja = s => { const p = s.split(' · '); return [p.length > 1 ? p.at(-1) : '', p[0]]; }, bulat = n => Math.round(n * 100) / 100;
  const utama = b.map((x, i) => {
    const p = x.p2h, s = x.ts, o = keluaran(x), [kode, nama] = kerja(x.pekerjaan), D = s ? s.detail : [];
    return [i + 1, T(x.update), T(x.tanggal), x.shift, x.asisten, x.mandor, x.nik, x.nama, x.unit, x.implement, x.lokasi, kode, nama,
      p ? J(p.mulai) : '', p ? J(p.kirim) : '', p ? lamaMenit(p.mulai, p.kirim) : '', p ? p.keputusan : '', p ? p.jumlah : '', p ? p.greasing : '',
      D.length ? D[0].mulai : '', D.length ? D.at(-1).selesai : '', s ? s.jam.OP : '', s ? s.jam.ST : '', s ? s.jam.BD : '', s ? s.jam.PM : '', s ? s.awal : p ? p.hm : '', s ? s.akhir : '', s ? s.total : '', s ? s.bbmIsi : '', o.length === 1 ? o[0][1] : o.map(([k, v]) => v + ' ' + k).join(', '), o.length === 1 ? o[0][0] : '', D.length ? D.some(d => d.statusJam !== 'Otomatis') ? 'Dikoreksi' : 'Otomatis' : '',
      x.tahap / 5, x.posisi, s ? s.ttdMandor : '', s ? s.ttdAsisten : '', [s && s.alasanKembali, s && s.catatan, p && p.catatan, ...D.map(d => d.alasanJam && 'Koreksi jam: ' + d.alasanJam), ...D.map(d => d.ket)].filter(Boolean).join('; ')];
  });
  const R = {}; b.forEach(x => {
    const r = k => R[k] = R[k] || { k, tugas: new Set(), selesai: new Set(), out: {}, OP: 0, bbm: 0 };
    const a = r(x.pekerjaan); a.tugas.add(x.id); if (x.posisi === 'Selesai') a.selesai.add(x.id); if (x.ts) a.bbm += Number(x.ts.bbmIsi) || 0;
    (x.ts ? x.ts.detail : []).filter(d => d.status === 'OP').forEach(d => { const c = r(d.pekerjaan); c.tugas.add(x.id); if (x.posisi === 'Selesai') c.selesai.add(x.id); c.OP += d.jam || 0; c.out[d.satuan] = (c.out[d.satuan] || 0) + (d.output || 0); });
  });
  const rekap = Object.values(R).sort((a, z) => a.k.localeCompare(z.k)).flatMap(r => { const o = Object.entries(r.out); return (o.length ? o : [['', '']]).map(([s, v], i) => [...kerja(r.k), i ? '' : r.tugas.size, i ? '' : r.selesai.size, v === '' ? '' : bulat(v), s, i ? '' : bulat(r.OP), i ? '' : bulat(r.bbm), r.OP && v !== '' && o.length === 1 ? bulat(v / r.OP) : '']); });
  const rinci = b.filter(x => x.ts).flatMap(x => x.ts.detail.map(d => [T(x.tanggal), x.ts.dok, x.nama, x.unit, Number(d.no), d.mulai, d.selesai, d.jam, d.status, d.pekerjaan ? kerja(d.pekerjaan)[1] : '', d.lokasi, d.wo, d.awal, d.akhir, d.total, d.output, d.satuan, d.statusJam || 'Dikoreksi', [d.alasanJam, d.ket].filter(Boolean).join('; ')]));
  const temu = b.filter(x => x.p2h).flatMap(x => { const p = x.p2h, L = p.temuan ? p.temuan.split(/; (?=(?:Implement )?\d+\. |Nipple )/) : ['']; return L.map(t => {
    const m = /^(Implement )?(?:(\d+)\. )?(.*?): ([^:(]+?(?: \(tidak aman\))?)(?: \((.*)\))?$/.exec(t), nip = /^Nipple/.test(t), no = m && m[2], kr = no && ((kritis || {})[m[1] ? p.formImp : p.form] || []).includes(no), kunci = no && (m[1] || '') + no + '.';
    return [T(x.tanggal), x.nama, x.unit, x.implement, J(p.mulai), J(p.kirim), p.hm, m ? (m[1] || '') + (no ? no + '. ' : '') + m[3] : t || 'Tidak ada temuan', m ? m[4] : '', m ? m[5] || '' : '', t && !nip ? kr ? 'Ya' : 'Tidak' : '', t ? kunci && p.foto.some(f => f.nama.startsWith(kunci)) ? 'Ada' : 'Tidak' : '', p.status, p.pemeriksa, p.catatanPemeriksa];
  }); });
  return [
    { nama: 'Histori Pekerjaan', judul: 'Histori Pekerjaan Operator Land Development', beku: 3, jumlah: ['Jam OP', 'Jam ST', 'Jam BD', 'Jam PM', 'BBM isi (L)'], grup: [['PENUGASAN', 13], ['P2H', 6], ['TIMESHEET', 13], ['PROGRES DAN PERSETUJUAN', 5]], baris: utama, kolom: [['No', 5], ['Update terakhir', 17, dt], ['Tanggal kerja', 12, dd], ['Shift', 9], ['Asisten', 24], ['Mandor', 24], ['NIK', 14], ['Operator', 28], ['Unit', 10], ['Implement', 13], ['Paddock', 15], ['Opr Code', 11], ['Pekerjaan', 26], ['Mulai P2H', 9], ['Kirim P2H', 9], ['Lama (menit)', 9, '0'], ['Keputusan unit', 24], ['Temuan', 9, '0'], ['Greasing', 14], ['Jam mulai', 9], ['Jam selesai', 9], ['Jam OP', 8, n1], ['Jam ST', 8, n1], ['Jam BD', 8, n1], ['Jam PM', 8, n1], ['HM/KM awal', 10, n1], ['HM/KM akhir', 10, n1], ['Total HM/KM', 9, n1], ['BBM isi (L)', 9, n1], ['Output', 11, '#,##0.0#'], ['Satuan', 9], ['Status jam', 12], ['Progres', 9, '0%'], ['Posisi sekarang', 19], ['TTD mandor', 24], ['TTD asisten', 24], ['Keterangan', 40]] },
    { nama: 'Per Pekerjaan', judul: 'Rekap per Pekerjaan', grup: [['PEKERJAAN', 2], ['HASIL', 4], ['JAM DAN BBM', 3]], baris: rekap, kolom: [['Opr Code', 12], ['Pekerjaan', 30], ['Tugas', 9, '0'], ['Selesai', 9, '0'], ['Output', 11, '#,##0.0#'], ['Satuan', 9], ['Jam OP', 10, n1], ['BBM isi (L)', 11, n1], ['Output per jam OP', 13, '0.00']] },
    { nama: 'Rincian Timesheet', judul: 'Rincian Timesheet', jumlah: ['Jam'], grup: [['DOKUMEN', 5], ['WAKTU', 3], ['PEKERJAAN', 4], ['HM/KM DAN HASIL', 5], ['CATATAN', 2]], baris: rinci, kolom: [['Tanggal', 12, dd], ['No. Dokumen', 27], ['Operator', 28], ['Unit', 10], ['Baris', 7, '0'], ['Mulai', 9], ['Selesai', 9], ['Jam', 8, n1], ['Status', 8], ['Pekerjaan', 26], ['Paddock', 15], ['No. WO', 16], ['Awal', 10, n1], ['Akhir', 10, n1], ['Total', 9, n1], ['Output', 9, '#,##0.0#'], ['Satuan', 9], ['Status jam', 12], ['Keterangan', 40]] },
    { nama: 'P2H dan Temuan', judul: 'P2H dan Temuan', grup: [['PEMERIKSAAN', 7], ['TEMUAN', 5], ['PUTUSAN MANDOR', 3]], baris: temu, kolom: [['Tanggal', 12, dd], ['Operator', 28], ['Unit', 10], ['Implement', 13], ['Mulai', 9], ['Kirim', 9], ['HM/KM awal', 10, n1], ['Bagian', 36], ['Jenis', 16], ['Catatan', 36], ['Kritis', 8], ['Foto', 8], ['Pemeriksaan', 20], ['Diperiksa oleh', 24], ['Catatan mandor', 32]] },
    { nama: 'Pekerjaan Manual', judul: 'Pekerjaan Manual per Orang', jumlah: ['Jam'], grup: [['PEKERJA', 4], ['PEKERJAAN', 5], ['WAKTU', 5], ['STATUS', 2]], baris: M.map(x => [T(x.tanggal), x.nik, x.nama, x.mandor, x.kode, x.coa, x.pekerjaan, x.lokasi, x.alat, J(x.mulai), J(x.selesai), x.selesai ? bulat((Date.parse(x.selesai.replace(' ', 'T')) - Date.parse(x.mulai.replace(' ', 'T'))) / 3600000) : '', x.selesai ? x.dikoreksi ? 'Dikoreksi' : 'Otomatis' : '', x.alasan, x.status, x.hasil ? x.hasil.ket : '']), kolom: [['Tanggal', 12, dd], ['NIK', 14], ['Nama', 28], ['Mandor', 24], ['Opr Code', 11], ['COA', 28], ['Pekerjaan', 28], ['Paddock', 15], ['Alat bantu', 24], ['Mulai', 9], ['Selesai', 9], ['Jam', 8, n1], ['Status jam', 12], ['Alasan koreksi', 28], ['Status', 14], ['Keterangan mandor', 36]] },
    { nama: 'Hasil Manual', judul: 'Hasil Pekerjaan Manual dari Mandor', jumlah: ['Orang', 'Jam orang'], grup: [['PEKERJAAN', 5], ['HASIL', 6], ['TANDA TANGAN', 2]], baris: [...new Map(M.filter(x => x.hasil).map(x => [x.hasil.id, x.hasil])).values()].map(h => [T(h.tanggal), h.kode, h.coa, h.pekerjaan, h.lokasi, h.orang, h.jam, h.hasil, h.satuan, h.orang ? bulat(h.hasil / h.orang) : '', h.ket, h.mandor, T(h.waktu)]), kolom: [['Tanggal', 12, dd], ['Opr Code', 11], ['COA', 28], ['Pekerjaan', 28], ['Paddock', 15], ['Orang', 8, '0'], ['Jam orang', 10, n1], ['Hasil', 10, '#,##0.0#'], ['Satuan', 9], ['Hasil per orang', 11, '0.00'], ['Keterangan', 40], ['Mandor', 24], ['Waktu', 17, dt]] }
  ];
}
function excelHistori(b, kritis, info, M = []) {
  if (!b.length && !M.length) throw new Error('Tidak ada tugas untuk diunduh pada tanggal dan saringan ini.');
  const wb = new ExcelJS.Workbook(), isiW = c => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + c } }), g = { style: 'thin', color: { argb: 'FFCFDFD0' } }, tepi = { top: g, left: g, bottom: g, right: g }, huruf = (o = {}) => ({ name: 'Arial', size: 10, ...o });
  const warna = { Selesai: 'DCEFDC', 'Menunggu mandor': 'FFF1C4', 'Menunggu asisten': 'FFF1C4', 'Timesheet belum': 'FFF1C4', 'P2H belum': 'FDE4E1', 'Unit ditahan': 'FDE4E1', Dikembalikan: 'FDE4E1', 'Layak operasi': 'DCEFDC', 'Tahan / perlu pemeriksaan': 'FFF1C4', 'Tidak layak / Breakdown': 'FDE4E1', Dikoreksi: 'FFF1C4', 'Boleh operasi': 'DCEFDC', Ditahan: 'FDE4E1' };
  wb.creator = 'Land Development GPA';
  tabelHistori(b, kritis, M).forEach(t => {
    const n = t.kolom.length, z = 5 + Math.max(1, t.baris.length), ws = wb.addWorksheet(t.nama, { views: [{ state: 'frozen', ySplit: 5, xSplit: t.beku || 0, showGridLines: false }], pageSetup: { orientation: 'landscape', paperSize: n > 20 ? 8 : 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: '4:5' } });
    ws.getCell('A1').value = t.judul; ws.getCell('A1').font = huruf({ size: 15, bold: true, color: { argb: 'FF12372A' } }); ws.getCell('A2').value = info.filter(x => x[1]).map(x => x[0] + ': ' + x[1]).join('   |   '); ws.getCell('A2').font = huruf({ color: { argb: 'FF4D6356' } });
    let k = 1; t.grup.forEach(([nama, w], i) => { for (let c = k; c < k + w; c++) { ws.getCell(4, c).fill = isiW(i % 2 ? '8A6200' : '1B6B3E'); } const c = ws.getCell(4, k); c.value = nama; c.font = huruf({ bold: true, color: { argb: 'FFFFFFFF' } }); c.alignment = { horizontal: 'center' }; ws.mergeCells(4, k, 4, k + w - 1); k += w; });
    t.kolom.forEach(([nama, w], i) => { const c = ws.getCell(5, i + 1); c.value = nama; c.font = huruf({ bold: true, color: { argb: 'FFFFFFFF' } }); c.fill = isiW('12372A'); c.border = tepi; c.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' }; ws.getColumn(i + 1).width = w; }); ws.getRow(5).height = 32;
    t.baris.forEach((r, y) => r.forEach((v, i) => { const c = ws.getCell(6 + y, i + 1); c.value = v === '' || v === undefined ? null : v; c.font = huruf({ bold: v in warna }); c.border = tepi; c.alignment = { vertical: 'middle', wrapText: true, horizontal: typeof v === 'number' ? 'right' : v instanceof Date || /^\d\d:\d\d$/.test(v) ? 'center' : 'left' }; if (t.kolom[i][2] && typeof v !== 'string') c.numFmt = t.kolom[i][2]; if (v in warna) c.fill = isiW(warna[v]); }));
    if (!t.baris.length) { ws.getCell('A6').value = 'Belum ada data'; ws.getCell('A6').font = huruf(); }
    if (t.jumlah && t.baris.length) { for (let i = 1; i <= n; i++) { ws.getCell(z + 1, i).fill = isiW('E9F1E8'); ws.getCell(z + 1, i).border = tepi; } ws.getCell(z + 1, 1).value = 'Jumlah'; ws.getCell(z + 1, 1).font = huruf({ bold: true }); t.jumlah.forEach(j => { const i = t.kolom.findIndex(x => x[0] === j), c = ws.getCell(z + 1, i + 1), L = ws.getColumn(i + 1).letter; c.value = { formula: 'SUM(' + L + '6:' + L + z + ')', result: Math.round(t.baris.reduce((a, r) => a + (Number(r[i]) || 0), 0) * 100) / 100 }; c.font = huruf({ bold: true }); c.numFmt = t.kolom[i][2]; }); }
    ws.autoFilter = { from: { row: 5, column: 1 }, to: { row: z, column: n } };
  });
  return wb;
}
async function unduh(nama, buat, b) {
  if (window.DEMO) return pesan('Di versi uji coba, unduhan dimatikan. Di sistem asli tombol ini aktif.');
  if (!window.ExcelJS) await new Promise((ya, tidak) => document.head.append(el('script', { src: 'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js', onload: ya, onerror: () => tidak(new Error('Pembuat Excel gagal dimuat. Periksa koneksi.')) })));
  const u = URL.createObjectURL(new Blob([await buat(b).xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
  const a = el('a', { href: u, download: nama + '.xlsx' }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
}
const tabelUnduh = b => Object.entries(lembar(b)).map(([nama, r]) => { const k = r.length ? Object.keys(r[0]) : ['Tidak ada data']; return { nama, kolom: k, baris: r.map(x => k.map(y => x[y])) }; });
/* Tata letak sama dengan Timesheet_GPA.xlsx, satu tab per timesheet */
function formResmi(b) {
  const L = b.filter(x => x.ts).map(x => x.ts), wb = new ExcelJS.Workbook();
  if (!L.length) throw new Error('Belum ada timesheet pada tanggal dan saringan ini.');
  const G = 'A1:N2 A3:B3 A4:B4 D3:E3 D4:E4 F3:H3 F4:H4 I3:J3 I4:J4 K3:L3 K4:L4 M3:N3 M4:N4 A6:C6 D6:F6 G6:J6 G7:J8 K6:N6 K7:N8 A10:N10 A22:H22 A24:N24 A25:N25 A26:N26 A27:D27 A28:D29 E27:I27 E28:I29 J27:N27 J28:N29 A30:N30'.split(' ');
  for (const t of L) {
    const ws = wb.addWorksheet(t.dok.slice(0, 31), { pageSetup: { orientation: 'landscape', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 1 } });
    [5, 11, 11, 11, 11, 14, 14, 27, 10, 10, 10, 10, 12, 24].forEach((w, i) => { ws.getColumn(i + 1).width = w; });
    const K = new Set(), S = (a, v, kepala) => { ws.getCell(a).value = v; if (kepala) K.add(a); };
    S('A1', 'TIMESHEET KENDARAAN DAN ALAT BERAT', 1);
    Object.entries({ A3: 'Tanggal', C3: 'Shift', D3: 'No. Unit', F3: 'Nama Operator', I3: 'No. Implement', K3: 'Nama Implement', M3: 'No. Dokumen', A6: 'HM / KM', D6: 'BBM (Liter)', G6: 'Lokasi / Divisi', K6: 'Pemeriksaan / Catatan', A7: 'Awal', B7: 'Akhir', C7: 'Total', D7: 'Awal', E7: 'Isi', F7: 'Akhir', A10: 'DETAIL PEKERJAAN', A22: 'TOTAL' }).forEach(([a, v]) => S(a, v, 1));
    ['No.', 'Jam Mulai', 'Jam Selesai', t.meter + ' Awal', t.meter + ' Akhir', 'Lokasi', 'No. WO', 'Pekerjaan', 'Jam Kerja', t.meter + ' Total', 'Output', 'Satuan', 'Status', 'Keterangan'].forEach((v, i) => S(String.fromCharCode(65 + i) + 11, v, 1));
    Object.entries({ A4: tgl(t.tanggal), C4: t.shift, D4: t.unit, F4: t.nama, I4: t.implement, K4: t.namaImplement, M4: t.dok, A8: t.awal, B8: t.akhir, C8: { formula: 'B8-A8', result: t.total }, D8: t.bbmAwal, E8: t.bbmIsi, F8: t.bbmAkhir, G7: t.lokasi + ' / Land Development', K7: t.catatan,
      A24: 'Catatan: ' + t.catatan, A27: 'Operator', E27: 'Mandor / Pengawas', J27: 'Asisten', A28: t.nama + '\n' + t.waktu, E28: t.ttdMandor ? t.ttdMandor + '\n' + t.waktuMandor : 'Belum ditandatangani', J28: t.ttdAsisten ? t.ttdAsisten + '\n' + t.waktuAsisten : 'Belum ditandatangani', A30: 'Status: OP = Operating | ST = Standby | BD = Breakdown | PM = Maintenance' }).forEach(([a, v]) => S(a, v));
    for (let i = 0; i < 10; i++) {
      const r = 12 + i, x = t.detail[i]; S('A' + r, i + 1);
      if (x) [x.mulai, x.selesai, x.awal, x.akhir, x.lokasi, x.wo, x.pekerjaan, x.jam, { formula: 'E' + r + '-D' + r, result: x.total }, x.output, x.satuan, x.status, x.ket].forEach((v, k) => S(String.fromCharCode(66 + k) + r, v));
    }
    const jm = k => Math.round(t.detail.reduce((a, x) => a + x[k], 0) * 100) / 100;
    S('I22', { formula: 'SUM(I12:I21)', result: jm('jam') }, 1); S('J22', { formula: 'SUM(J12:J21)', result: jm('total') }, 1); ['K22', 'L22', 'M22', 'N22'].forEach(a => K.add(a));
    const garis = { style: 'thin', color: { argb: 'FF555555' } }, tanpa = [5, 9, 23, 30];
    for (let r = 1; r <= 30; r++) { ws.getRow(r).height = r > 10 && r < 22 ? 32 : 22; for (let k = 1; k <= 14; k++) { const s = ws.getCell(r, k), kp = K.has(s.address); s.font = { name: 'Arial', size: r < 3 ? 14 : 10, bold: kp }; s.alignment = { vertical: 'middle', horizontal: r === 24 || r === 30 || (r > 11 && r < 22 && k === 14) ? 'left' : 'center', wrapText: true }; if (!tanpa.includes(r)) s.border = { top: garis, left: garis, bottom: garis, right: garis }; if (kp) s.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2E6E4' } }; } }
    G.forEach(m => ws.mergeCells(m));
  }
  return wb;
}

/* Dipakai tombol Approve di dashboard: jumlah yang menunggu, daftarnya, lalu menyetujui tanpa pindah halaman. */
window.GPASetuju = {
  async jumlah() {
    if (!sesi || HAL_INI !== 'monitoring') return null; if (!BISASAH() && sesi.peran !== 'Asisten') return 0;
    const t = sesi.token, [b, r] = await Promise.all([minta0('cekBBM').catch(() => null), minta0('tunggu')]); if (!sesi || sesi.token !== t) return null;
    if (b) { tungguBBM = b.jumlah; izinBBM = b.putus === true; } tungguKini = r; tungguPada = Date.now(); if (kMenu && $('nav').childElementCount) tanda();
    return r.jumlah + (b && PUTUSBBM() ? b.jumlah : 0);
  },
  async daftar() {
    if (!sesi) return []; const hasil = [], beres = s => s && !s.berubah;
    if (PUTUSBBM()) { const d = await minta0('daftarBBM'); d.daftar.filter(x => x.status === 'Menunggu Askep').forEach(x => { const lewat = x.tanggal < d.hariIni; hasil.push({ judul: 'Permintaan BBM', ket: x.id + ' · ' + x.staf, isi: literT(x.total) + ' ' + x.jenis.toLowerCase() + ' untuk ' + x.unit.length + ' unit, ' + tgl(x.tanggal) + ' jam ' + jamT(x.jam), rinci: x.unit.map(u => u.unit + ' ' + literT(u.liter)).join(', ') + (x.catatan ? '. Catatan: ' + x.catatan : ''), awas: lewat ? 'Tanggal pengisian sudah lewat.' : '', tombol: lewat ? '' : 'Setujui', setujui: () => minta0('putusBBM', { id: x.id, versi: x.versi, setuju: true, catatan: '' }), periksa: () => { layarKe++; pesan(''); rinciBBM(x, d.hariIni, d.sambung); } }); }); }
    const r = await minta0('tunggu');
    for (const h of r.hari || []) {
      if (sesi.peran === 'Asisten') { hasil.push({ judul: 'Timesheet operator', ket: tgl(h.tanggal), isi: h.n + ' menunggu persetujuan Anda', periksa: () => buka(setujuStaf) }); continue; }
      const d = await minta0('rekapSah', { tanggal: h.tanggal }), K = d.tingkat, jml = (L, n) => Math.round(L.reduce((a, x) => a + x[n], 0) * 100) / 100, satu = (L, o, staf) => hasil.push({ judul: 'Rekap harian', ket: tgl(d.tanggal) + ' · ' + staf, isi: jml(L, 'selesai') + ' dari ' + jml(L, 'tugas') + ' timesheet selesai, realisasi ' + angka(jml(L, 'realisasi')) + ' dari ' + angka(jml(L, 'rkh')) + ' ha', awas: [jml(L, 'belumReal') > 0 && jml(L, 'belumReal') + ' baris RKH belum diisi realisasinya.', jml(L, 'janggal') > 0 && jml(L, 'janggal') + ' timesheet datanya janggal.', o.sah && o.sah.berubah && 'Data berubah setelah disahkan.'].filter(Boolean).join(' '), tombol: staf === 'Belum ada staf' ? '' : 'Sahkan', setujui: () => minta0('sahkan', { tanggal: d.tanggal, staf, sidik: o.sidik, catatan: '' }), periksa: () => buka(() => sah(d.tanggal)) });
      if (K === 'Kepala') d.staf.filter(x => x.tugas && x.lengkap && !beres(x.sah)).forEach(x => satu([x], x, x.staf)); else if (d.siap[K] && !beres(d[K])) satu(d.staf, d, 'Semua');
    }
    return hasil;
  },
  // Layar yang sedang terbuka di Operator Monitoring ikut diperbarui.
  segar() { if (sesi && kMenu === 'bbm') buka(() => bbm(), true); else if (sesi && kMenu === 'setuju' && BISASAH()) buka(() => sah(), true); }
};
const bukaHalaman = h => { HAL_INI = h; if (sesi && laman().peran.includes(sesi.peran)) return masukkan(sesi); sesi = null; return mulai(); };
window.GPA = { mulai, buka: bukaHalaman, atur: h => { HAL_INI = h; }, masukkan: s => { pesan(''); return masukkan(s).catch(e => pesan(e.message, true)); }, tabelUnduh, formResmi };
if (window.self !== window.top && !window.DEMO) document.body.classList.add('sisip');
if (OPERATOR()) {
  addEventListener('online', () => kirimAntre()); document.addEventListener('visibilitychange', () => { if (!document.hidden) kirimAntre(); });
  setInterval(() => { if (A.daftar.some(x => !x.galat) && !document.hidden) kirimAntre(); }, 60000);
}
if (!window.DEMO) { if (OPERATOR()) A.siap.then(() => { tampilAntre(); mulai(); setTimeout(kirimAntre, 3000); }); else mulai(); }
})();
