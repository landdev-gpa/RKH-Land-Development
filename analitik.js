/* Analitik GPA LD: rencana dan realisasi, laporan per periode, alur kerja operator, serta ringkasan di beranda.
   Semua angka dihitung dari data yang sudah dimuat dashboard. Luas tidak pernah dijumlah antarpekerjaan. */
(function () {
'use strict';
var D = document, $ = function (i) { return D.getElementById(i); }, M = null;
var s = { tab: 'plan', hari: 14, job: '', lap: 'rkh', q: '', thp: '' };
function simpan() { try { localStorage.setItem('gpa-v60-analitik', JSON.stringify({ tab: s.tab, hari: s.hari, lap: s.lap })); } catch (e) {} }
function muat() { try { var o = JSON.parse(localStorage.getItem('gpa-v60-analitik')) || {}; if (TAB[o.tab]) s.tab = o.tab; if ([7, 14, 30].indexOf(o.hari) >= 0) s.hari = o.hari; if (LAP[o.lap]) s.lap = o.lap; } catch (e) {} }
var TAB = { plan: 'Plan vs Actual', laporan: 'Laporan', alur: 'Alur hari ini' }, LAP = { rkh: 'RKH', asisten: 'Asisten', unit: 'Unit' };
function kunci(r) { return M.kn(r.keg) + '|' + (r.opr_code || ''); }
function hari(n, akhir) { var a = []; for (var i = n - 1; i >= 0; i--) a.push(M.plus(akhir, -i)); return a; }
/* baris kegiatan dalam rentang tanggal, mengikuti pilihan shift di dashboard */
function baris(a, b) { var L = []; M.data().rkh.forEach(function (x) { if (x.tgl < a || x.tgl > b || !M.kena(x.shf)) return; x.rows.forEach(function (r) { L.push({ x: x, r: r }); }); }); return L; }
function punyaLuas(r) { return M.has(r.luas) || M.has(r.rluas); }
function pekerjaan(L) { var J = {}; L.forEach(function (b) { var n = String(b.r.keg || '').trim(); if (!n || !punyaLuas(b.r)) return; var c = kunci(b.r), j = J[c] || (J[c] = { c: c, n: n, k: 0 }); j.k++; }); return Object.keys(J).map(function (c) { return J[c]; }).sort(function (a, b) { return b.k - a.k || (a.n < b.n ? -1 : 1); }); }
function jumlah(L, c) { var o = { p: 0, q: 0, n: 0, k: 0, hk: 0 }; L.forEach(function (b) { if (c && kunci(b.r) !== c) return; var d = M.done(b.r); o.n++; o.p += M.num(b.r.luas); if (d) { o.k++; o.q += M.num(b.r.rluas); if (M.has(b.r.rluas)) o.hk += M.num(b.r.rhk); } }); return o; }
function harian(L, T, c) { var P = {}, Q = {}, N = {}, K = {}; T.forEach(function (t) { P[t] = Q[t] = N[t] = K[t] = 0; }); L.forEach(function (b) { if (c && kunci(b.r) !== c) return; var t = b.x.tgl; if (!(t in P)) return; N[t]++; P[t] += M.num(b.r.luas); if (M.done(b.r)) { K[t]++; Q[t] += M.num(b.r.rluas); } }); var v = function (o) { return T.map(function (t) { return Math.round(o[t] * 100) / 100; }); }; return { p: v(P), q: v(Q), n: v(N), k: v(K) }; }
function atas(m) { if (m <= 0) return 1; var p = Math.pow(10, Math.floor(Math.log10(m))), x = [1, 2, 2.5, 5, 10].filter(function (k) { return k * p >= m; })[0]; return x * p; }
function beda(a, b) { if (!b) return ''; var d = Math.round((a - b) / b * 100); return d ? (d > 0 ? '↗ naik ' : '↘ turun ') + Math.abs(d) + '% dari periode sebelumnya' : 'Sama dengan periode sebelumnya'; }

/* ---------- grafik ---------- */
function garis(e, T, S, sat) {
  var W = Math.max(280, e.clientWidth || 600), t = 220, ki = 42, ka = 10, at = 14, bw = 28, mx = atas(Math.max.apply(null, S.reduce(function (a, z) { return a.concat(z.v); }, [0]))), lb = (W - ki - ka) / Math.max(1, T.length - 1),
    X = function (i) { return T.length < 2 ? ki + (W - ki - ka) / 2 : ki + i * lb; }, Y = function (v) { return at + (t - at - bw) * (1 - v / mx); }, tiap = Math.ceil(T.length / Math.max(3, Math.floor(W / 78)));
  var g = [0, .5, 1].map(function (k) { return '<line x1="' + ki + '" x2="' + (W - ka) + '" y1="' + Y(mx * k) + '" y2="' + Y(mx * k) + '" stroke="var(--grid)"/><text x="' + (ki - 7) + '" y="' + (Y(mx * k) + 4) + '" text-anchor="end">' + M.nf(mx * k) + '</text>'; }).join('');
  g += T.map(function (x, i) { return (T.length - 1 - i) % tiap ? '' : '<text x="' + X(i) + '" y="' + (t - 7) + '" text-anchor="' + (i === T.length - 1 && T.length > 1 ? 'end' : 'middle') + '">' + M.tglS(x) + '</text>'; }).join('');
  S.forEach(function (z) { var P = z.v.map(function (v, i) { return X(i).toFixed(1) + ',' + Y(v).toFixed(1); }); if (z.isi && T.length > 1) g += '<path d="M' + P.join('L') + 'L' + X(T.length - 1) + ',' + Y(0) + 'L' + X(0) + ',' + Y(0) + 'Z" fill="' + z.w + '" opacity=".18"/>'; g += '<polyline points="' + P.join(' ') + '" fill="none" stroke="' + z.w + '" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"' + (z.putus ? ' stroke-dasharray="6 5"' : '') + '/>'; if (T.length < 16) g += z.v.map(function (v, i) { return '<circle cx="' + X(i) + '" cy="' + Y(v) + '" r="3" fill="' + z.w + '"/>'; }).join(''); });
  var ket = function (i) { return M.tglP(T[i]) + ': ' + S.map(function (z) { return z.n + ' ' + M.nf(z.v[i]) + sat; }).join(', '); };
  e.innerHTML = '<p class="g60k" aria-live="polite"></p><svg class="g60s" width="100%" height="' + t + '" viewBox="0 0 ' + W + ' ' + t + '" role="img" tabindex="0"><line class="g60j" y1="' + at + '" y2="' + (t - bw) + '" stroke="var(--mut)" stroke-dasharray="3 3" visibility="hidden"/>' + g + '</svg><p class="lg">' + S.map(function (z) { return '<span><i class="g60w' + (z.putus ? ' putus' : '') + '" data-w="' + z.w + '"></i>' + M.E(z.n) + '</span>'; }).join('') + '</p>';
  e.querySelectorAll('[data-w]').forEach(function (i) { i.style.color = i.dataset.w; });
  var k = e.querySelector('.g60k'), sv = e.querySelector('svg'), jr = e.querySelector('.g60j'), di = T.length - 1;
  sv.setAttribute('aria-label', S.map(function (z) { return z.n; }).join(' dan ') + ' per hari. Pakai panah kiri dan kanan untuk membaca tiap hari.');
  var pilih = function (i, tanda) { di = Math.max(0, Math.min(T.length - 1, i)); k.textContent = ket(di); jr.setAttribute('x1', X(di)); jr.setAttribute('x2', X(di)); jr.setAttribute('visibility', tanda ? 'visible' : 'hidden'); };
  sv.addEventListener('pointermove', function (v) { var r = sv.getBoundingClientRect(); pilih(Math.round(((v.clientX - r.left) * W / r.width - ki) / lb), true); }); sv.addEventListener('pointerdown', function (v) { var r = sv.getBoundingClientRect(); pilih(Math.round(((v.clientX - r.left) * W / r.width - ki) / lb), true); });
  sv.addEventListener('keydown', function (v) { var a = { ArrowLeft: -1, ArrowRight: 1 }[v.key]; if (a) { v.preventDefault(); pilih(di + a, true); } }); pilih(di, false);
}
/* batang: [{l: label, v: nilai, k: keterangan, s: sorot}] */
function batang(e, B, awal) {
  var mx = Math.max.apply(null, B.map(function (b) { return b.v; }).concat([0]));
  e.innerHTML = '<p class="g60k" aria-live="polite">' + M.E(awal) + '</p><div class="b60">' + B.map(function (b, i) { return '<button type="button" data-i="' + i + '" class="' + (b.s ? 'so' : '') + '" aria-label="' + M.E(b.k) + '"><em>' + (b.v ? M.nf(b.v, 1) : '') + '</em><i data-t="' + (mx ? Math.max(b.v ? 3 : 0, b.v / mx * 100) : 0) + '"></i><span>' + M.E(b.l) + '</span></button>'; }).join('') + '</div>';
  e.querySelectorAll('[data-t]').forEach(function (i) { i.style.height = (i.dataset.t * 1.2).toFixed(1) + 'px'; });
  var k = e.querySelector('.g60k'); e.querySelectorAll('button').forEach(function (b) { var f = function () { k.textContent = B[b.dataset.i].k; e.querySelectorAll('button').forEach(function (x) { x.classList.toggle('pl', x === b); }); }; b.onpointerenter = b.onfocus = b.onclick = f; });
}
function donat(e, L, tengah, sat) {
  L = L.filter(function (x) { return x.v > 0; }).sort(function (a, b) { return b.v - a.v; }); var j = L.reduce(function (a, x) { return a + x.v; }, 0);
  if (!j) { e.innerHTML = '<p class="kos">Belum ada HK untuk ditampilkan.</p>'; return; }
  if (L.length > 5) L = L.slice(0, 4).concat([{ n: 'Lainnya (' + (L.length - 4) + ')', v: L.slice(4).reduce(function (a, x) { return a + x.v; }, 0) }]);
  var K = 2 * Math.PI * 48, a = 0;
  e.innerHTML = '<div class="d60"><div class="rg"><svg viewBox="0 0 120 120" aria-hidden="true">' + L.map(function (x, i) { var p = x.v / j * K, h = '<circle cx="60" cy="60" r="48" fill="none" stroke="var(--d' + (i + 1) + ')" stroke-width="15" stroke-dasharray="' + Math.max(.5, p - (L.length > 1 ? 1.5 : 0)).toFixed(2) + ' ' + K.toFixed(2) + '" stroke-dashoffset="' + (-a).toFixed(2) + '"/>'; a += p; return h; }).join('') + '</svg><div><b>' + M.nf(j, 1) + '</b><small>' + M.E(tengah) + '</small></div></div><ul>' + L.map(function (x, i) { return '<li><i class="c' + (i + 1) + '"></i><span>' + M.E(x.n) + '</span><b>' + M.nf(x.v, 1) + sat + '</b><small>' + Math.round(x.v / j * 100) + '%</small></li>'; }).join('') + '</ul></div>';
}
function hkPekerjaan(L, rencana) { var J = {}; L.forEach(function (b) { var n = String(b.r.keg || '').trim() || 'Tanpa nama', v = rencana ? M.num(b.r.hk) : M.done(b.r) ? M.num(b.r.rhk) : 0, c = M.kn(n); J[c] = J[c] || { n: n, v: 0 }; J[c].v += v; }); return Object.keys(J).map(function (c) { return J[c]; }); }
function kpi(L) { return '<section class="kpi k4">' + L.map(function (k) { return '<div class="p' + (k[3] ? ' utama' : '') + '"><small>' + M.E(k[0]) + '</small><b>' + M.E(k[1]) + '</b><small>' + M.E(k[2]) + '</small></div>'; }).join('') + '</section>'; }
function sg(nama, O, kini) { return '<div class="sg" role="group" aria-label="' + nama + '">' + Object.keys(O).map(function (k) { return '<button type="button" data-an="' + nama + '" data-k="' + k + '" aria-pressed="' + (String(kini) === k) + '">' + O[k] + '</button>'; }).join('') + '</div>'; }

/* ---------- halaman Analitik ---------- */
function gambar() {
  var e = $('v-analitik'); if (!e || !M.data()) return;
  // isian cari tidak boleh hilang saat data dimuat ulang
  var f = D.activeElement && D.activeElement.id === 'anQ', pos = f ? D.activeElement.selectionStart : 0;
  e.innerHTML = '<div class="an60">' + sg('tab', TAB, s.tab) + '<a class="b kc" href="app.html#rekap" target="_blank" rel="noopener">BBM, biaya, dan dokumen</a></div><div id="anI"></div>';
  ({ plan: plan, laporan: laporan, alur: alur })[s.tab]($('anI'));
  if (f && $('anQ')) { $('anQ').focus(); $('anQ').setSelectionRange(pos, pos); }
}
function pilihan(J, j) { return '<div class="tb"><select id="anJ" aria-label="Pekerjaan">' + (J.length ? J.map(function (x) { return '<option value="' + M.E(x.c) + '"' + (x === j ? ' selected' : '') + '>' + M.E(x.n) + '</option>'; }).join('') : '<option>Belum ada pekerjaan</option>') + '</select>' + sg('hari', { 7: '7 hari', 14: '14 hari', 30: '30 hari' }, s.hari) + '</div>'; }
function siap() {
  var t = M.tgl(), T = hari(s.hari, t), a = T[0], L = baris(a, t), J = pekerjaan(L), j = J.filter(function (x) { return x.c === s.job; })[0] || J[0], la = M.plus(a, -s.hari), lb = M.plus(a, -1), awal = M.data().rkh.reduce(function (m, x) { return x.tgl < m ? x.tgl : m; }, '9999');
  return { t: t, T: T, L: L, J: J, j: j, lama: baris(la, lb), ada: awal <= la, TL: hari(s.hari, lb) };
}
function plan(e) {
  var o = siap(), c = o.j && o.j.c, n = jumlah(c ? o.L : [], c), l = jumlah(c ? o.lama : [], c), d = harian(o.L, o.T, c || '-'), sl = Math.round((n.p - n.q) * 100) / 100, ha = function (v) { return M.nf(v) + ' ha'; };
  e.innerHTML = pilihan(o.J, o.j) + kpi([['Rencana', c ? ha(n.p) : '–', n.n + ' kegiatan'], ['Realisasi', c ? ha(n.q) : '–', o.ada && beda(n.q, l.q) || n.k + ' kegiatan sudah diisi'], [sl < 0 ? 'Lebih dari rencana' : 'Sisa', c ? ha(Math.abs(sl)) : '–', (n.n - n.k) + ' kegiatan belum realisasi'], ['Capaian', n.p ? Math.round(n.q / n.p * 100) + '%' : '–', 'realisasi dibagi rencana', 1]]) +
    '<div class="dua60"><section class="p"><div class="hd"><h2>Rencana dan realisasi per hari</h2><small>' + M.E(o.j ? o.j.n : '') + '</small></div><div id="anG"></div></section><section class="p"><div class="hd"><h2>HK per pekerjaan</h2><small>realisasi, ' + s.hari + ' hari</small></div><div id="anD"></div></section></div>' +
    '<section class="p"><div class="hd"><h2>Angka per hari</h2><button type="button" class="kc" data-unduh="anT" hidden>Unduh</button></div><div id="anT"></div></section>';
  if (c) garis($('anG'), o.T, [{ n: 'Rencana', v: d.p, w: 'var(--plan)', putus: 1 }, { n: 'Realisasi', v: d.q, w: 'var(--real)', isi: 1 }], ' ha'); else $('anG').innerHTML = '<p class="kos">Belum ada kegiatan dengan luas pada periode ini.</p>';
  donat($('anD'), hkPekerjaan(o.L), 'HK', ' HK');
  M.tabel('anT', { judul: 'Plan vs Actual ' + (o.j ? o.j.n : ''), kolom: [['Tanggal'], ['Rencana (ha)', 'r'], ['Realisasi (ha)', 'r'], ['Capaian', 'r'], ['Kegiatan selesai', 'r']], baris: o.T.map(function (t, i) { return { t: t, i: i }; }).filter(function (x) { return d.n[x.i]; }).reverse().map(function (x) { var i = x.i; return [{ h: M.E(M.tglP(x.t)), v: x.t }, d.p[i], d.q[i], d.p[i] ? Math.round(d.q[i] / d.p[i] * 100) + '%' : '–', d.k[i] + ' dari ' + d.n[i]]; }), kosong: 'Belum ada kegiatan pada periode ini.' });
}
function laporan(e) {
  var o = siap(), c = o.j && o.j.c, kep = '<div class="tb">' + sg('lap', LAP, s.lap) + '<button type="button" class="pri" data-v="unduh">Buat laporan</button></div>';
  if (s.lap === 'rkh') {
    var d = harian(o.L, o.T), l = harian(o.lama, o.TL), G = [], lebar = s.hari === 7 ? 1 : s.hari === 14 ? 2 : 5;
    for (var i = 0; i < o.T.length; i += lebar) { var a = o.T[i], b = o.T[Math.min(o.T.length - 1, i + lebar - 1)], z = jumlah(o.L.filter(function (x) { return x.x.tgl >= a && x.x.tgl <= b; }), c || '-'); G.push({ l: M.tglS(a), v: z.hk ? Math.round(z.q / z.hk * 100) / 100 : 0, k: (a === b ? M.tglS(a) : M.tglS(a) + ' sampai ' + M.tglS(b)) + ': ' + (z.hk ? M.nf(z.q / z.hk) + ' ha per HK (' + M.nf(z.q) + ' ha, ' + M.nf(z.hk) + ' HK)' : 'belum ada realisasi') }); }
    var jm = jumlah(o.L, c || '-'), mx = Math.max.apply(null, G.map(function (g) { return g.v; })); G.forEach(function (g) { g.s = g.v && g.v === mx; });
    e.innerHTML = kep + pilihan(o.J, o.j) + '<div class="dua60 rata"><section class="p"><div class="hd"><h2>Kegiatan selesai, dibanding periode sebelumnya</h2><small>semua pekerjaan</small></div><div id="anG"></div></section><section class="p"><div class="hd"><h2>Rata-rata hektar per HK</h2><small>' + M.E(o.j ? o.j.n : '') + '</small></div><div id="anB"></div></section></div>';
    var S = [{ n: 'Periode ini', v: d.k, w: 'var(--d1)', isi: 1 }]; if (o.ada) S.push({ n: 'Periode sebelumnya', v: l.k, w: 'var(--d4)', putus: 1 }); garis($('anG'), o.T, S, ' kegiatan');
    if (!o.ada) $('anG').insertAdjacentHTML('beforeend', '<p class="mut">Data periode sebelumnya belum tersedia, jadi belum ada pembanding.</p>');
    batang($('anB'), G, jm.hk ? 'Rata-rata periode ini: ' + M.nf(jm.q / jm.hk) + ' ha per HK' : 'Belum ada realisasi dengan HK pada periode ini'); return;
  }
  var R = {}, as = s.lap === 'asisten';
  o.L.forEach(function (b) { var d = M.done(b.r), ks = as ? [String(b.x.asl || '').trim()] : M.opr(b.r).map(function (y) { return y.u; }).filter(Boolean); ks.filter(function (k, i) { return k && ks.indexOf(k) === i; }).forEach(function (k) { var z = R[M.kn(k)] || (R[M.kn(k)] = { n: k, j: 0, k: 0, h: 0, T: {}, t: '' }); z.j++; if (d) { z.k++; z.h += M.num(b.r.rhk); } z.T[b.x.tgl] = 1; if (b.x.tgl > z.t) z.t = b.x.tgl; }); });
  var A = Object.keys(R).map(function (k) { return R[k]; }).sort(function (a, b) { return b.k - a.k || b.j - a.j || (a.n < b.n ? -1 : 1); }), tj = A.reduce(function (a, z) { return a + z.j; }, 0), tk = A.reduce(function (a, z) { return a + z.k; }, 0);
  e.innerHTML = kep + '<div class="tb">' + sg('hari', { 7: '7 hari', 14: '14 hari', 30: '30 hari' }, s.hari) + '</div>' + kpi(as ? [['Asisten mengisi RKH', M.nf(A.length), s.hari + ' hari terakhir'], ['Kegiatan', M.nf(tj), 'direncanakan'], ['Sudah realisasi', M.nf(tk), (tj - tk) + ' belum diisi'], ['Capaian', tj ? Math.round(tk / tj * 100) + '%' : '–', 'kegiatan selesai', 1]] : [['Unit dipakai', M.nf(A.length), s.hari + ' hari terakhir'], ['Paling sering', A.length ? A.slice().sort(function (a, b) { return Object.keys(b.T).length - Object.keys(a.T).length; })[0].n : '–', 'menurut hari kerja'], ['Rata-rata hari kerja', A.length ? M.nf(A.reduce(function (a, z) { return a + Object.keys(z.T).length; }, 0) / A.length, 1) : '–', 'hari per unit'], ['Dipakai hari ini', M.nf(A.filter(function (z) { return z.t === o.t; }).length), 'unit ada di RKH', 1]]) +
    '<section class="p"><div class="hd"><h2>' + (as ? 'Capaian per asisten' : 'Pemakaian unit') + '</h2><button type="button" class="kc" data-unduh="anT" hidden>Unduh</button></div><div id="anT"></div></section>';
  M.tabel('anT', { judul: (as ? 'Capaian asisten ' : 'Pemakaian unit ') + s.hari + ' hari', kolom: as ? [['Asisten'], ['Hari mengisi', 'r'], ['Kegiatan', 'r'], ['Selesai', 'r'], ['HK realisasi', 'r'], ['Capaian']] : [['Unit'], ['Hari kerja', 'r'], ['Kegiatan', 'r'], ['Selesai', 'r'], ['Terakhir dipakai'], ['Hari terpakai']], baris: A.map(function (z) { var h = Object.keys(z.T).length, p = as ? z.k / z.j : h / s.hari, v = Math.round(p * 100) + '%', c = { h: '<span class="cp60"><b>' + v + '</b>' + M.bar(p, 1) + '</span>', v: v }; return as ? [z.n, h, z.j, z.k, z.h, c] : [z.n, h, z.j, z.k, { h: M.E(M.tglS(z.t)), v: z.t }, c]; }), kosong: 'Belum ada RKH pada periode ini.' });
}
var TAHAP = [['P2H belum', 'tu'], ['Unit ditahan', 'no'], ['Timesheet belum', 'tu'], ['Menunggu persetujuan', 'sb'], ['Disetujui', 'ok'], ['Pekerjaan manual', 'ok']];
function tahap(x) { var p = M.posisi(x)[1]; return TAHAP.some(function (t) { return t[0] === p; }) ? p : 'Menunggu persetujuan'; }
function alur(e) {
  var op = M.op(), sah = op.B && op.tgl === M.tgl(), L = sah ? M.kerjaOp() : [], N = {}; L.forEach(function (x) { var t = tahap(x); N[t] = (N[t] || 0) + 1; });
  if (!sah) { e.innerHTML = '<section class="p"><p class="kos">' + M.E(op.muat ? 'Memuat data operator…' : op.galat || 'Data operator belum terbaca.') + '</p></section>'; return; }
  var w = N['Menunggu persetujuan'] || 0, sl = (N['Disetujui'] || 0), T = L.filter(function (x) { return x.tugasId; }).length, B = L.filter(function (x) { return (!s.thp || tahap(x) === s.thp) && M.cocok(s.q, [x.nama, x.unit, x.implement, x.pekerjaan, x.manual, x.lokasi, x.mandor, x.asisten].join(' ')); });
  e.innerHTML = '<div class="tb"><input id="anQ" type="search" placeholder="Cari operator, unit, pekerjaan, atau mandor" aria-label="Cari operator, unit, pekerjaan, atau mandor"></div>' + kpi([['Operator bertugas', M.nf(L.length), T + ' memakai unit'], ['Menunggu persetujuan', M.nf(w), 'timesheet sudah masuk'], ['Timesheet disetujui', T ? Math.round(sl / T * 100) + '%' : '–', sl + ' dari ' + T + ' tugas', 1]]).replace('k4', 'k3') +
    '<section class="p"><div class="hd"><h2>Tahap pekerjaan</h2>' + (s.thp ? '<button type="button" class="kc" data-an="thp" data-k="">Tampilkan semua</button>' : '<small>Ketuk untuk menyaring</small>') + '</div><div class="th60">' + TAHAP.map(function (t) { var n = N[t[0]] || 0; return '<button type="button" data-an="thp" data-k="' + t[0] + '" aria-pressed="' + (s.thp === t[0]) + '"><span>' + t[0] + '</span><b>' + n + '</b>' + M.bar(n, L.length || 1, t[1]) + '</button>'; }).join('') + '</div></section>' +
    '<section class="p"><div class="hd"><h2>Daftar pekerjaan hari ini</h2><button type="button" class="kc" data-unduh="anT" hidden>Unduh</button></div><div id="anT"></div></section>';
  $('anQ').value = s.q; $('anQ').oninput = function () { s.q = this.value; gambar(); };
  M.tabel('anT', { judul: 'Alur pekerjaan', kolom: [['Operator'], ['Unit'], ['Pekerjaan'], ['Lokasi'], ['Hasil', 'r'], ['Tahap']], baris: B.map(function (x) { var t = tahap(x), k = TAHAP.filter(function (y) { return y[0] === t; })[0][1]; return [{ h: M.E(x.nama) + '<small>' + M.E(x.mandor || '') + '</small>', v: x.nama }, [x.unit, x.implement].filter(Boolean).join(' + ') || '–', x.pekerjaan || x.manual || '–', x.lokasi || '–', M.hasilOp(x) || '–', { h: M.pil(k, t), v: t }]; }) });
}

/* ---------- ringkasan di beranda ---------- */
function beranda() {
  var o = M.H(), e = $('sp60'); if (!o || !e) return; var d = M.data(), t = o.t, nama = String(d.saya && d.saya.nama || '').trim(), p = o.B.length ? Math.round(o.nd / o.B.length * 100) : 0;
  e.innerHTML = '<span class="av">' + (nama ? M.ini(nama) : 'LD') + '</span><div><small>' + M.sapa() + '</small><h2>' + M.E(nama || 'Tim Land Development') + '</h2></div><span class="tp60"><i></i>' + (o.B.length ? 'Realisasi <b>' + p + '%</b> dari ' + o.B.length + ' kegiatan' : 'Belum ada RKH untuk tanggal ini') + '</span><button type="button" class="pri" data-v="isirkh">Buat RKH</button>';
  var T = hari(7, t), j = o.job, L = baris(T[0], t), h = harian(L, T, j ? j.c : '-'), mx = Math.max.apply(null, h.q), c = h.q.lastIndexOf(mx);
  $('b7J').textContent = j ? j.n : '';
  if (j && mx > 0) batang($('b7'), T.map(function (x, i) { return { l: M.tglS(x).split(' ')[0], v: h.q[i], s: i === c, k: M.tglP(x) + ': realisasi ' + M.nf(h.q[i]) + ' ha dari rencana ' + M.nf(h.p[i]) + ' ha' }; }), 'Tertinggi: ' + M.nf(mx) + ' ha pada ' + M.tglS(T[c])); else $('b7').innerHTML = '<p class="kos">Belum ada realisasi luas dalam 7 hari terakhir.</p>';
  var rl = o.rhk > 0; $('hkS').textContent = rl ? 'realisasi hari ini' : 'rencana hari ini'; donat($('hkD'), hkPekerjaan(o.B, !rl), 'HK', ' HK');
  var bl = baris(t.slice(0, 7) + '-01', t), n = 0, k = 0, hp = 0, hr = 0; bl.forEach(function (b) { n++; hp += M.num(b.r.hk); if (M.done(b.r)) { k++; hr += M.num(b.r.rhk); } });
  $('bl60').innerHTML = '<p class="bs60"><b>' + M.nf(k) + '</b> dari ' + M.nf(n) + ' kegiatan selesai</p>' + [['Kegiatan selesai', k, n], ['HK terealisasi', hr, hp]].map(function (x) { return '<div class="pg60"><span>' + x[0] + '<b>' + (x[2] ? Math.round(x[1] / x[2] * 100) + '%' : '–') + '</b></span>' + M.bar(x[1], x[2]) + '<small>' + M.nf(x[1], 1) + ' dari ' + M.nf(x[2], 1) + '</small></div>'; }).join('');
  var A = d.rkh.filter(function (x) { return x.tgl <= t && x.rows.length; }).sort(function (a, b) { return (+b.diubah || 0) - (+a.diubah || 0) || (a.tgl < b.tgl ? 1 : a.tgl > b.tgl ? -1 : 0); }).slice(0, 5);
  $('ak60').innerHTML = A.map(function (x) { var z = x.rows.filter(M.done).length, w = +x.diubah ? new Date(+x.diubah + 324e5) : null; return '<li><span class="av">' + M.ini(x.asl || '?') + '</span><div><b>' + M.E(x.asl || 'Asisten belum diisi') + '</b><small>RKH ' + M.tglS(x.tgl) + (w ? ', diubah ' + M.tglS(M.iso(w)) + ' ' + ('0' + w.getUTCHours()).slice(-2) + '.' + ('0' + w.getUTCMinutes()).slice(-2) : '') + '</small></div>' + M.pil(z === x.rows.length ? 'ok' : z ? 'tu' : 'sb', z ? z + ' dari ' + x.rows.length + ' realisasi' : x.rows.length + ' kegiatan direncanakan') + '</li>'; }).join('') || '<li class="kos">Belum ada aktivitas.</li>';
}

D.addEventListener('click', function (v) { var b = v.target.closest && v.target.closest('[data-an]'); if (!b) return; var n = b.dataset.an, k = b.dataset.k; if (n === 'hari') s.hari = +k; else if (n === 'thp') s.thp = s.thp === k ? '' : k; else s[n] = k; simpan(); gambar(); var f = D.querySelector('[data-an="' + n + '"][data-k="' + k + '"]'); if (f) f.focus({ preventScroll: true }); });
D.addEventListener('change', function (v) { if (v.target.id === 'anJ') { s.job = v.target.value; gambar(); $('anJ').focus({ preventScroll: true }); } });
var tr, lw = innerWidth; addEventListener('resize', function () { if (innerWidth === lw) return; lw = innerWidth; clearTimeout(tr); tr = setTimeout(function () { if (M && $('v-analitik') && !$('v-analitik').hidden) gambar(); }, 200); });
window.GPAAnalitik = { pasang: function (m) { M = m; muat(); }, gambar: gambar, beranda: beranda };
})();
