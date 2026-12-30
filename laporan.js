/* Unduh & Cetak: satu tempat untuk semua laporan Land Development (Excel, PDF, cetak).
   Dipasang oleh halaman Monitoring lewat GPALaporan.pasang(M). M berisi data RKH dan alat hitung halaman itu. */
window.GPALaporan = (() => {
  'use strict';
  const ALAMAT = 'https://landdev-gpa.github.io/RKH-Land-Development/', D = document;
  let M, akar, F, S, op = { kunci: '', data: null, galat: '', muat: false }, urutMuat = 0;
  const $ = i => D.getElementById(i), E = s => M.E(s), hari = () => M.iso(M.wit()), unik = L => [...new Set(L.filter(Boolean))], bulat = (n, d = 2) => Math.round(n * 10 ** d) / 10 ** d;
  const ingat = { baca() { try { return JSON.parse(localStorage.getItem('gpa-laporan')) || {}; } catch (e) { return {}; } }, tulis(o) { try { localStorage.setItem('gpa-laporan', JSON.stringify(o)); } catch (e) {} } };
  const tgl = t => t ? M.tglS(t.slice(0, 10)) + ' ' + t.slice(0, 4) : '', jam = s => s ? (s.length > 5 ? s.slice(11, 16) : s) : '';

  /* ---------- sumber data ---------- */
  const isiN = v => M.has(v) ? M.num(v) : '';
  const daftar = (L, k) => unik((L || []).map(x => x[k])).join(', ');
  const nmPad = v => { const p = M.petaPad()[M.kn(v)]; return p ? p.n : String(v || '').trim(); };
  const tanggalan = f => { const L = []; for (let t = f.dari; t <= f.sampai && L.length < 400; t = M.plus(t, 1)) L.push(t); return L; };
  function kegiatan(f) {
    const L = [];
    M.data().rkh.forEach(x => {
      if (x.tgl < f.dari || x.tgl > f.sampai || (f.asl && x.asl !== f.asl)) return;
      x.rows.forEach((r, i) => { const pad = nmPad(r.lok), keg = String(r.keg || '').trim(); if ((f.lok && pad !== f.lok) || (f.keg && M.kn(keg) !== M.kn(f.keg)) || (f.jn && M.jns(r) !== f.jn)) return; L.push({ x, r, i, pad, keg, d: M.done(r), kode: /^\d{8}$/.test(String(r.opr_code || '')) ? String(r.opr_code) : '' }); });
    });
    return L.sort((a, b) => a.x.tgl.localeCompare(b.x.tgl) || a.x.asl.localeCompare(b.x.asl) || String(a.x.shf || '').localeCompare(String(b.x.shf || '')) || a.i - b.i);
  }
  const kumpul = (L, kunci, awal, tambah) => { const G = new Map(); L.forEach(z => { const k = kunci(z); if (!G.has(k)) G.set(k, awal(z)); tambah(G.get(k), z); }); return [...G.values()]; };
  const jumlahkan = (g, z) => { g.p += M.num(z.r.luas); g.hk += M.num(z.r.hk); g.n++; if (z.d) { g.q += M.num(z.r.rluas); g.rhk += M.num(z.r.rhk); g.k++; } };
  const nol = () => ({ p: 0, q: 0, hk: 0, rhk: 0, n: 0, k: 0 });
  const bagi = (a, b) => b ? a / b : '';
  const alatM = L => (L || []).filter(y => y.u || y.m);

  /* Pilihan data RKH dan Realisasi. Dipakai juga oleh halaman RKH & Realisasi. */
  const DATA = [['semua', 'RKH + Realisasi'], ['rkh', 'RKH saja'], ['real', 'Realisasi saja'], ['belum', 'Belum realisasi'], ['beda', 'Berbeda dari RKH']];
  const pilihData = (d, z) => d === 'real' ? z.d : d === 'belum' ? !z.d : d === 'beda' ? z.d && M.beda(z.r) : true;
  const tanpaSisi = { rkh: ['REALISASI', 'PERBANDINGAN'], belum: ['REALISASI', 'PERBANDINGAN'], real: ['RKH', 'PERBANDINGAN'] };

  /* kolom: n judul, s judul pendek di bawah kelompoknya, w lebar Excel, f format, g kelompok, u ikut di pilihan ringkas, k peran rumus, j dijumlahkan */
  const c = (n, w, f, o) => Object.assign({ n, w, f: f || '' }, o);
  const U = { u: 1 }, P1 = 'PEKERJAAN', P2 = 'RKH', P3 = 'REALISASI', P4 = 'KONDISI DAN CATATAN', P5 = 'PERBANDINGAN';
  const LAP = [
    { id: 'lokasi', g: 'Pekerjaan', nama: 'Realisasi per lokasi', guna: 'Rencana, realisasi, dan capaian setiap paddock dan pekerjaan', harian: 1, rekap: 1,
      kolom: [c('Lokasi', 18, '', U), c('Opr Code', 11, '', U), c('Pekerjaan', 30, '', U), c('Jenis', 11), c('Rencana (ha)', 12, 'ha', { u: 1, k: 'p' }), c('Realisasi (ha)', 12, 'ha', { u: 1, k: 'q' }), c('Selisih (ha)', 11, 'ha', { k: 's' }), c('Capaian', 10, 'pct', { u: 1, k: 'c' }), c('HK rencana', 10, 'n'), c('HK realisasi', 10, 'n'), c('Kegiatan', 9, 'n'), c('Asisten', 28)],
      baris: f => kumpul(kegiatan(f), z => z.pad + '|' + M.kn(z.keg) + '|' + z.kode, z => ({ z, a: new Set(), ...nol() }), (g, z) => { g.a.add(z.x.asl); jumlahkan(g, z); }).sort((a, b) => a.z.pad.localeCompare(b.z.pad) || a.z.keg.localeCompare(b.z.keg)).map(g => [g.z.pad, g.z.kode, g.z.keg, M.jns(g.z.r), g.p, g.q, g.q - g.p, bagi(g.q, g.p), g.hk, g.rhk, g.n, [...g.a].join(', ')]) },
    { id: 'rkh', g: 'Pekerjaan', nama: 'RKH dan Realisasi', guna: 'Luas baku, RKH, realisasi, dan sisa setiap paddock menurut staf', harian: 1, rekap: 1, ttd: 1, staf: 1,
      kolom: [c('Tanggal', 12, 'tgl', { g: P1 }), c('Asisten', 20, '', { g: P1, u: 1 }), c('Shift', 10, '', { g: P1 }), c('No WO', 16, '', { g: P1 }), c('Paddock', 16, '', { g: P1, u: 1 }), c('Luas baku (ha)', 10, 'ha', { g: P1, u: 1 }), c('Opr Code', 11, '', { g: P1, u: 1 }), c('Pekerjaan', 24, '', { g: P1, u: 1 }), c('Jenis', 10, '', { g: P1 }),
        c('RKH luas (ha)', 10, 'ha', { g: P2, s: 'Luas (ha)', u: 1, k: 'p' }), c('RKH HK', 8, 'n', { g: P2, s: 'HK', u: 1 }), c('RKH unit + implement', 20, '', { g: P2, s: 'Unit + implement', u: 1, x: 1 }), c('RKH unit', 13, '', { g: P2, s: 'Unit' }), c('RKH implement', 13, '', { g: P2, s: 'Implement' }), c('RKH material', 14, '', { g: P2, s: 'Material' }),
        c('Realisasi luas (ha)', 10, 'ha', { g: P3, s: 'Luas (ha)', u: 1, k: 'q' }), c('Realisasi HK', 8, 'n', { g: P3, s: 'HK', u: 1 }), c('Realisasi unit + implement', 20, '', { g: P3, s: 'Unit + implement', u: 1, x: 1 }), c('Realisasi unit', 13, '', { g: P3, s: 'Unit' }), c('Realisasi implement', 13, '', { g: P3, s: 'Implement' }), c('Realisasi material', 14, '', { g: P3, s: 'Material' }),
        c('Selisih (ha)', 10, 'ha', { g: P5, u: 1, k: 's' }), c('Capaian', 10, 'pct', { g: P5, u: 1, k: 'c' }), c('Sisa (ha)', 10, 'ha', { g: 'AREAL', u: 1 }), c('Breakdown', 16, '', { g: P4 }), c('Standby', 16, '', { g: P4 }), c('Status', 17, '', { g: P4, u: 1 }), c('Keterangan', 28, '', { g: P4, u: 1 }), c('Atasan',22,'',{g:P4}), c('Jam kerja',17,'',{g:P4}), c('Jam aktual',17,'',{g:P4}), c('Unit support',20,'',{g:P4})],
      baris: f => kegiatan(f).filter(z => pilihData(S.data, z)).sort((a, b) => a.x.asl.localeCompare(b.x.asl)).map(z => { const r = z.r, a = alatM(r.us), b = alatM(r.rus || []), q = z.d ? isiN(r.rluas) : '', p = isiN(r.luas), um = L => L.map(y => [y.u, y.m].filter(Boolean).join(' + ')).join(', '); const lu = M.luas ? M.luas(z.x, r) : { b: '', s: '' }; return [z.x.tgl, z.x.asl, z.x.shf, r.wo, z.pad, lu.b, z.kode, z.keg, M.jns(r), p, isiN(r.hk), um(a), daftar(a, 'u'), daftar(a, 'm'), r.mat, q, z.d ? isiN(r.rhk) : '', z.d ? um(b) : '', z.d ? daftar(b, 'u') : '', z.d ? daftar(b, 'm') : '', z.d ? r.rmat : '', q === '' || p === '' ? '' : q - p, q === '' ? '' : bagi(q, p), lu.s, z.d && M.has(r.rbd) ? r.rbd : r.bd, z.d && M.has(r.rsb) ? r.rsb : r.sb, z.d ? 'Sudah realisasi' : 'Belum realisasi', r.ket,z.x.ask||z.x.atasan||'',[z.x.msk,z.x.sls].filter(Boolean).join(' – ')||z.x.jam_kerja||'',[z.x.rmsk,z.x.rsls].filter(Boolean).join(' – '),r.sup]; }) },
    { id: 'kerja', g: 'Pekerjaan', nama: 'Rekap pekerjaan', guna: 'Hektar dan HK setiap Opr Code, tidak dijumlah antarpekerjaan',
      kolom: [c('Opr Code', 11, '', U), c('Pekerjaan', 34, '', U), c('Grup', 24), c('Jenis', 11, '', U), c('Rencana (ha)', 12, 'ha', { u: 1, k: 'p' }), c('Realisasi (ha)', 12, 'ha', { u: 1, k: 'q' }), c('Selisih (ha)', 11, 'ha', { k: 's' }), c('Capaian', 10, 'pct', { u: 1, k: 'c' }), c('HK rencana', 10, 'n'), c('HK realisasi', 10, 'n', U), c('Hektar per HK', 10, 'ha'), c('Kegiatan', 9, 'n'), c('Sudah realisasi', 10, 'n')],
      baris: f => kumpul(kegiatan(f), z => z.kode + '|' + M.kn(z.keg), z => ({ z, ...nol() }), jumlahkan).sort((a, b) => b.q + b.p - a.q - a.p).map(g => [g.z.kode, g.z.keg, g.z.r.opr_group || '', M.jns(g.z.r), g.p, g.q, g.q - g.p, bagi(g.q, g.p), g.hk, g.rhk, bagi(g.q, g.rhk), g.n, g.k]) },
    { id: 'paddock', g: 'Pekerjaan', nama: 'Progres paddock', guna: 'Luas baku, sudah dikerjakan, dan sisa sampai tanggal akhir', sampai: 1,
      kolom: [c('Paddock', 18, '', U), c('Pekerjaan', 30, '', U), c('Pengerjaan ke', 11, 'n'), c('Luas baku (ha)', 12, 'ha', U), c('Dikerjakan (ha)', 12, 'ha', U), c('Direncanakan (ha)', 13, 'ha', U), c('Sisa (ha)', 11, 'ha', U), c('Terakhir', 12, 'tgl', U), c('Asisten terakhir', 24), c('Status', 24, '', U)],
      baris: f => { const G = {}, P = M.petaPad(); kegiatan({ ...f, dari: '0000-01-01', asl: '' }).forEach(z => { const r = z.r; if (M.TANPA.test(z.keg) || (!M.has(r.luas) && !M.has(r.rluas))) return; const ke = Math.max(1, Math.round(M.num(r.ul)) || 1), k = z.pad + '|' + M.kn(z.keg), p = P[M.kn(r.lok)]; let g = G[k]; if (!g || ke > g.ke) g = G[k] = { pad: z.pad, keg: z.keg, ke, ha: p ? p.ha : 0, d: 0, r: 0, t: '', w: '' }; if (ke < g.ke) return; if (z.d && M.has(r.rluas)) g.d += M.num(r.rluas); else g.r += M.num(r.luas); if (z.x.tgl >= g.t) { g.t = z.x.tgl; g.w = z.x.asl; } });
        return Object.values(G).filter(g => !f.asl || g.w === f.asl).sort((a, b) => a.pad.localeCompare(b.pad) || a.keg.localeCompare(b.keg)).map(g => { const s = g.ha - g.d - g.r, tol = Math.max(.05, g.ha * .005); return [g.pad, g.keg, g.ke, g.ha || '', g.d, g.r, g.ha ? s : '', g.t, g.w, !g.ha ? 'Luas baku belum ada' : s < -tol ? 'Melebihi luas baku' : s <= tol ? g.r ? 'Terencana semua' : 'Selesai' : 'Berjalan']; }); } },
    { id: 'harian', g: 'Pekerjaan', nama: 'Rekap harian dan asisten', guna: 'Siapa mengisi RKH setiap tanggal dan berapa capaiannya',
      kolom: [c('Tanggal', 12, 'tgl', U), c('Asisten', 26, '', U), c('Kegiatan', 9, 'n', U), c('Sudah realisasi', 10, 'n', U), c('Rencana (ha)', 12, 'ha', { u: 1, k: 'p' }), c('Realisasi (ha)', 12, 'ha', { u: 1, k: 'q' }), c('Capaian', 10, 'pct', { u: 1, k: 'c' }), c('HK rencana', 10, 'n'), c('HK realisasi', 10, 'n', U), c('Status', 18, '', U)],
      baris: f => { const L = kegiatan(f), ada = {}, B = kumpul(L, z => z.x.tgl + '|' + M.kn(z.x.asl), z => ({ t: z.x.tgl, a: z.x.asl, ...nol() }), jumlahkan); B.forEach(g => ada[g.t + '|' + M.kn(g.a)] = 1);
        if (!f.lok && !f.keg && !f.jn) tanggalan(f).filter(t => t <= hari()).forEach(t => (M.data().induk.asl || []).filter(a => !f.asl || a === f.asl).forEach(a => { if (!ada[t + '|' + M.kn(a)]) B.push({ t, a, ...nol(), kosong: 1 }); }));
        return B.sort((a, b) => a.t.localeCompare(b.t) || a.a.localeCompare(b.a)).map(g => [g.t, g.a, g.n, g.k, g.p, g.q, bagi(g.q, g.p), g.hk, g.rhk, g.kosong ? 'Belum ada RKH' : !g.k ? 'Belum realisasi' : g.k < g.n ? 'Sebagian realisasi' : 'Sudah realisasi']); } },
    { id: 'unit', g: 'Unit', nama: 'Unit dan implement', guna: 'Operasional, breakdown, dan standby menurut RKH', harian: 1,
      kolom: [c('Tanggal', 12, 'tgl', U), c('Status', 14, '', U), c('Unit', 12, '', U), c('Implement', 14, '', U), c('Jenis unit', 26), c('Asisten', 24, '', U), c('Paddock', 16, '', U), c('Pekerjaan', 28, '', U)],
      baris: f => { const L = [], jn = {}; (M.data().induk.unit || []).forEach(a => { jn[String(a[0]).toLowerCase()] = [a[2], a[3]].filter(Boolean).join(' '); }); kegiatan(f).forEach(z => { const r = z.r; [['Breakdown', M.bd(z.d ? r.rbd : r.bd)], ['Standby', M.bd(z.d ? r.rsb : r.sb)], ['Operasional', M.opr(r)]].forEach(([s, A]) => A.forEach(y => L.push([z.x.tgl, s, y.u, y.m, jn[String(y.u || y.m).toLowerCase()] || '', z.x.asl, z.pad, z.keg]))); }); const o = { Breakdown: 0, Standby: 1, Operasional: 2 }; return L.sort((a, b) => a[0].localeCompare(b[0]) || o[a[1]] - o[b[1]] || String(a[2]).localeCompare(b[2])); } },
    { id: 'gps', g: 'Unit', nama: 'RKH dibanding GPS JD Ops', guna: 'Luas menurut GPS dan RKH pada bulan yang dibuka di Monitoring', lepas: 1,
      kolom: [c('Paddock', 18, '', U), c('Pekerjaan JD', 24, '', U), c('Pekerjaan RKH', 28, '', U), c('GPS (ha)', 12, 'ha', U), c('Realisasi RKH (ha)', 13, 'ha', U), c('Terakhir', 12, 'tgl', U), c('Status', 24, '', U)],
      baris: () => M.gps().map(o => [o.l, o.k, o.pk, o.g, o.r || '', o.t, o.s[1]]) },
    { id: 'p2h', g: 'Unit', nama: 'P2H dan temuan', guna: 'Hasil periksa unit, kerusakan, foto, dan greasing', op: 'kerja', harian: 1,
      kolom: [c('Tanggal', 12, 'tgl', U), c('Operator', 26, '', U), c('Mandor', 24), c('Unit', 11, '', U), c('Implement', 13, '', U), c('Mulai', 8), c('Kirim', 8, '', U), c('HM/KM awal', 11, 'ha', U), c('Keputusan unit', 24, '', U), c('Keputusan implement', 22), c('Temuan', 9, 'n', U), c('Rincian temuan', 46, '', U), c('Foto', 7, 'n'), c('Greasing', 16, '', U), c('Pemeriksaan mandor', 20), c('Diperiksa oleh', 24), c('Catatan', 32)],
      baris: f => opB(f).filter(x => x.p2h).map(x => { const p = x.p2h; return [x.tanggal, x.nama, x.mandor, x.unit, x.implement, jam(p.mulai), jam(p.kirim), p.hm, p.keputusan, p.keputusanImp, p.jumlah, p.temuan, (p.foto || []).length, p.greasing, p.status, p.pemeriksa, [p.catatan, p.catatanPemeriksa].filter(Boolean).join('; ')]; }) },
    { id: 'bbm', g: 'Unit', nama: 'BBM dan jam unit', guna: 'BBM terisi, HM, dan jam kerja setiap unit dari timesheet', op: 'kerja',
      kolom: [c('Unit', 12, '', U), c('Meter', 8), c('Timesheet', 10, 'n', U), c('HM/KM total', 12, 'ha', U), c('Jam kerja', 10, 'ha', U), c('Jam standby', 10, 'ha', U), c('Jam breakdown', 11, 'ha', U), c('Jam servis', 10, 'ha'), c('BBM isi (liter)', 12, 'ha', { u: 1, j: 1 }), c('Liter per jam kerja', 12, 'ha', U)],
      baris: f => kumpul(opB(f).filter(x => x.ts), x => x.unit, x => ({ u: x.unit, m: x.ts.meter, n: 0, t: 0, OP: 0, ST: 0, BD: 0, PM: 0, b: 0 }), (g, x) => { g.n++; g.t += +x.ts.total || 0; ['OP', 'ST', 'BD', 'PM'].forEach(k => { g[k] += +x.ts.jam[k] || 0; }); g.b += +x.ts.bbmIsi || 0; }).sort((a, b) => a.u.localeCompare(b.u)).map(g => [g.u, g.m, g.n, g.t, g.OP, g.ST, g.BD, g.PM, g.b, bagi(g.b, g.OP)]) },
    { id: 'mandoran', g: 'Operator', nama: 'Kegiatan mandoran', guna: 'Staf, mandor, siapa yang hadir, dan pekerjaannya, dari RKH maupun di luar RKH', op: 'mandoran', harian: 1,
      kolom: [c('Tanggal', 12, 'tgl', U), c('Staf', 24, '', U), c('Mandor', 24, '', U), c('NIK', 14), c('Nama', 28, '', U), c('Jabatan', 22), c('Shift', 9), c('Kehadiran', 14, '', U), c('Sumber', 13, '', U), c('Jenis', 10), c('Opr Code', 11), c('Pekerjaan', 26, '', U), c('Paddock', 16, '', U), c('Unit', 11, '', U), c('Implement', 13, '', U), c('Alat bantu', 20), c('Mulai', 8), c('Selesai', 8), c('Jam kerja', 9, 'ha', U), c('Hasil', 18, '', U), c('Status', 18, '', U)],
      baris: f => ((op.data || {}).baris || []).filter(x => (!f.asl || M.kn(x.staf) === M.kn(f.asl)) && (!f.jn || x.jenis === f.jn) && (!f.lok || nmPad(x.lokasi) === f.lok) && (!f.keg || M.kn(x.pekerjaan).includes(M.kn(f.keg))) && x.tanggal >= f.dari && x.tanggal <= f.sampai).map(x => [x.tanggal, x.staf, x.mandor, x.nik, x.nama, x.jabatan, x.shift, x.absen, x.sumber, x.jenis, x.kode, x.pekerjaan, x.lokasi, x.unit, x.implement, x.alat, x.mulai, x.selesai, x.jam, x.hasil, x.status]) },
    { id: 'hadir', g: 'Operator', nama: 'Kehadiran', guna: 'Absensi operator setiap tanggal menurut mandor', op: 'hadir', harian: 1, tanpaKerja: 1,
      kolom: [c('Tanggal', 12, 'tgl', U), c('NIK', 15), c('Nama', 30, '', U), c('Jabatan', 20), c('Mandor', 26, '', U), c('Asisten', 24), c('Shift', 10, '', U), c('Absensi', 18, '', U), c('Verifikasi surat', 16)],
      baris: f => (op.data || []).filter(x => x.tanggal >= f.dari && x.tanggal <= f.sampai && (!f.asl || M.kn(x.asisten) === M.kn(f.asl))).map(x => [x.tanggal, x.nik, x.nama, x.jabatan, x.mandor, x.asisten, x.shift, x.absen, x.verifikasi]) },
    { id: 'ts', g: 'Operator', nama: 'Timesheet', guna: 'Jam, HM, BBM, hasil kerja, dan tanda tangan', op: 'kerja', harian: 1,
      kolom: [c('Tanggal', 12, 'tgl', { g: 'PENUGASAN', u: 1 }), c('No. Dokumen', 26, '', { g: 'PENUGASAN' }), c('Operator', 26, '', { g: 'PENUGASAN', u: 1 }), c('Mandor', 24, '', { g: 'PENUGASAN' }), c('Shift', 9, '', { g: 'PENUGASAN' }), c('Unit', 11, '', { g: 'PENUGASAN', u: 1 }), c('Implement', 13, '', { g: 'PENUGASAN', u: 1 }), c('Paddock', 16, '', { g: 'PENUGASAN', u: 1 }), c('Pekerjaan', 28, '', { g: 'PENUGASAN', u: 1 }),
        c('Mulai', 8, '', { g: 'JAM', u: 1 }), c('Selesai', 8, '', { g: 'JAM', u: 1 }), c('Jam kerja', 9, 'ha', { g: 'JAM', u: 1, j: 1 }), c('Jam standby', 9, 'ha', { g: 'JAM', j: 1 }), c('Jam breakdown', 10, 'ha', { g: 'JAM', j: 1 }), c('Jam servis', 9, 'ha', { g: 'JAM', j: 1 }),
        c('Awal', 10, 'ha', { g: 'HM/KM DAN BBM' }), c('Akhir', 10, 'ha', { g: 'HM/KM DAN BBM' }), c('Total HM/KM', 9, 'ha', { g: 'HM/KM DAN BBM', u: 1 }), c('BBM isi (liter)', 10, 'ha', { g: 'HM/KM DAN BBM', u: 1, j: 1 }), c('Hasil kerja', 18, '', { g: 'HASIL', u: 1 }), c('Status', 18, '', { g: 'HASIL', u: 1 }), c('TTD mandor', 22, '', { g: 'HASIL' }), c('TTD asisten', 22, '', { g: 'HASIL' }), c('Catatan', 34, '', { g: 'HASIL' })],
      baris: f => opB(f).filter(x => x.ts).map(x => { const s = x.ts, d = s.detail || [], O = {}; d.filter(b => b.status === 'OP' && b.output).forEach(b => { O[b.satuan] = (O[b.satuan] || 0) + b.output; }); return [x.tanggal, s.dok, x.nama, x.mandor, x.shift, x.unit, x.implement, x.lokasi, x.pekerjaan, d.length ? d[0].mulai : '', d.length ? d[d.length - 1].selesai : '', s.jam.OP, s.jam.ST, s.jam.BD, s.jam.PM, s.awal, s.akhir, s.total, s.bbmIsi, Object.entries(O).map(([k, v]) => M.nf(v) + ' ' + k).join(', '), s.persetujuan, s.ttdMandor, s.ttdAsisten, [s.catatan, ...d.map(b => b.ket)].filter(Boolean).join('; ')]; }) },
    { id: 'manual', g: 'Operator', nama: 'Pekerjaan manual', guna: 'Pekerja, jam, alat bantu, dan hasil dari mandor', op: 'kerja', harian: 1,
      kolom: [c('Tanggal', 12, 'tgl', U), c('Nama', 28, '', U), c('Mandor', 24, '', U), c('Opr Code', 11), c('COA', 26), c('Pekerjaan', 28, '', U), c('Paddock', 16, '', U), c('Alat bantu', 22, '', U), c('Mulai', 8, '', U), c('Selesai', 8, '', U), c('Jam', 8, 'ha', U), c('Status', 15, '', U), c('Hasil kelompok', 26, '', U), c('Keterangan mandor', 34)],
      baris: f => ((op.data || {}).manual || []).filter(x => cocokOp(f, x)).sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.nama.localeCompare(b.nama)).map(x => [x.tanggal, x.nama, x.mandor, x.kode, x.coa, x.pekerjaan, x.lokasi, x.alat, jam(x.mulai), jam(x.selesai), x.selesai ? bulat((Date.parse(x.selesai.replace(' ', 'T')) - Date.parse(x.mulai.replace(' ', 'T'))) / 36e5) : '', x.status, x.hasil ? M.nf(x.hasil.hasil) + ' ' + x.hasil.satuan + ' oleh ' + x.hasil.orang + ' orang' : '', x.hasil ? x.hasil.ket : '']) },
    { id: 'histori', g: 'Operator', nama: 'Histori progres', guna: 'Posisi terakhir setiap tugas, dipilih menurut tanggal update', op: 'update',
      kolom: [c('Update terakhir', 17, '', U), c('Tanggal kerja', 12, 'tgl', U), c('Operator', 26, '', U), c('Mandor', 24), c('Asisten', 24), c('Unit', 11, '', U), c('Implement', 13), c('Paddock', 16, '', U), c('Pekerjaan', 28, '', U), c('P2H', 9), c('Timesheet', 10), c('Tahap', 8, 'pct', U), c('Status', 20, '', U)],
      baris: f => ((op.data || {}).baris || []).filter(x => cocokOp({ ...f, dari: '', sampai: '9999' }, x)).map(x => [tgl(x.update) + (x.update.length > 10 ? ' ' + jam(x.update) : ''), x.tanggal, x.nama, x.mandor, x.asisten, x.unit, x.implement, x.lokasi, x.pekerjaan, x.p2h ? 'Sudah' : 'Belum', x.ts ? 'Sudah' : 'Belum', x.tahap / 5, x.posisi]) },
    { id: 'sah', g: 'Operator', nama: 'Pengesahan harian', guna: 'Rekap setiap staf serta pengesahan kepala, KTU, dan Manager', op: 'sah', harian: 1, tanpaKerja: 1,
      kolom: [c('Tanggal', 12, 'tgl', U), c('Staf', 26, '', U), c('Tugas unit', 9, 'n', U), c('Timesheet disetujui', 11, 'n', U), c('RKH (ha)', 10, 'ha', U), c('Realisasi (ha)', 11, 'ha', U), c('Jam kerja', 10, 'ha', U), c('BBM (liter)', 10, 'ha'), c('Data janggal', 9, 'n'), c('Orang manual', 9, 'n'), c('Manual ada hasil', 10, 'n'), c('Operator hadir', 10, 'n'), c('Kepala', 30, '', U), c('KTU', 30, '', U), c('Manager', 30, '', U), c('Catatan', 30)],
      baris: f => (op.data || []).filter(b => b[0] >= f.dari && b[0] <= f.sampai && (!f.asl || M.kn(b[1]) === M.kn(f.asl))) },
    { id: 'coa', g: 'Data induk', nama: 'Daftar Opr Code', guna: 'Semua kode operasi yang dipakai', lepas: 1, kolom: [c('Grup', 26, '', U), c('Opr Code', 12, '', U), c('Pekerjaan', 40, '', U), c('Jenis', 13, '', U)], baris: () => (M.data().induk.opr || []).map(a => a.slice(0, 4)) },
    { id: 'aset', g: 'Data induk', nama: 'Daftar unit dan implement', guna: 'Kode, model, brand, dan kondisi aset', lepas: 1, kolom: [c('Kode', 13, '', U), c('Kelompok', 12, '', U), c('Jenis', 26, '', U), c('Model', 20, '', U), c('Brand', 18, '', U), c('Kondisi', 16, '', U), c('Deskripsi', 34)], baris: () => (M.data().induk.unit || []).map(a => [a[0], /^(I|Implement)$/i.test(a[1]) ? 'Implement' : 'Unit', a[2], a[3], a[4], a[5], a[6]]) },
    { id: 'luas', g: 'Data induk', nama: 'Daftar paddock', guna: 'Luas baku dan blok LC setiap paddock', lepas: 1, kolom: [c('Paddock', 20, '', U), c('Luas baku (ha)', 14, 'ha', U), c('Blok LC', 40, '', U)], baris: () => (M.data().induk.pad || []).map(a => [a[0], M.num(a[1]) || '', a[2]]) }
  ];
  const lap = id => LAP.find(l => l.id === id);
  const cocokOp = (f, x) => x.tanggal >= f.dari && x.tanggal <= f.sampai && (!f.asl || M.kn(x.asisten) === M.kn(f.asl)) && (!f.lok || String(x.lokasi || '').split(/[,;]/).some(v => nmPad(v) === f.lok)) && (!f.keg || M.kn(x.pekerjaan + ' ' + (x.coa || '')).includes(M.kn(f.keg)));
  const opB = f => ((op.data || {}).baris || []).filter(x => cocokOp(f, x)).sort((a, b) => a.tanggal.localeCompare(b.tanggal) || a.nama.localeCompare(b.nama));

  /* ---------- data Operator Monitoring ---------- */
  let token = '';
  const skrip = u => new Promise((ya, tidak) => { const s = D.createElement('script'); s.src = u; s.onload = ya; s.onerror = () => tidak(new Error('Alat laporan gagal dimuat. Periksa koneksi, lalu coba lagi.')); D.head.append(s); });
  const kirim = async q => { let r; try { r = await (await fetch(window.OPERATOR_API, { method: 'POST', body: JSON.stringify(q) })).json(); } catch (e) { throw new Error('Koneksi ke data operator terputus. Coba lagi.'); } if (!r || !r.ok) { const e = new Error(r && r.pesan || 'Server operator tidak menjawab.'); e.habis = r && r.habis; throw e; } return r.data; };
  async function panggilOp(aksi, data) {
    if (!window.OPERATOR_API) await skrip(ALAMAT + 'operator-config.js?v=2');
    for (let i = 0; i < 2; i++) {
      if (!token) {
        let K = []; try { K = [localStorage.getItem('gpa_kode_staf'), JSON.parse(localStorage.getItem('rkh-gpa-kode') || '""')]; } catch (e) {}
        let galat = null; for (const kode of unik(K)) { try { token = (await kirim({ aksi: 'masuk', data: { kode, halaman: 'monitoring' } })).token; break; } catch (e) { galat = e; } }
        if (!token) throw new Error('Laporan operator memakai akun Operator Monitoring. ' + (galat ? galat.message : 'Masuk dulu di menu Operator Monitoring.'));
      }
      try { return await kirim({ aksi, data, token }); } catch (e) { token = ''; if (!e.habis || i) throw e; }
    }
  }
  const hariMax = { kerja: 93, update: 93, hadir: 14, mandoran: 31, sah: 31 };
  async function ambilOp(jenis, f) {
    if (tanggalan(f).length > hariMax[jenis]) throw new Error('Laporan ini paling lama ' + hariMax[jenis] + ' hari sekali ambil. Persempit periodenya.');
    if (jenis === 'hadir') { const L = []; for (const t of tanggalan(f)) { if (t > hari()) continue; const d = await panggilOp('monitoring', { tanggal: t }), ada = new Set(); d.baris.forEach(x => { if (!ada.has(x.nik)) { ada.add(x.nik); L.push({ ...x, tanggal: t }); } }); } return L; }
    if (jenis === 'mandoran') return panggilOp('laporanMandoran', { dari: f.dari, sampai: f.sampai });
    if (jenis === 'sah') return panggilOp('laporanSah', { dari: f.dari, sampai: f.sampai });
    return panggilOp('histori', { dari: f.dari, sampai: f.sampai, dasar: jenis });
  }
  const SIMPAN = new Map();
  async function siapkan(l, f) { // memuat data operator bila laporan memerlukannya
    if (!l.op) return; const k = l.op + f.dari + f.sampai, s = SIMPAN.get(k);
    if (!s || Date.now() - s.pada > 120000) SIMPAN.set(k, { pada: Date.now(), data: await ambilOp(l.op, f) });
    op.data = SIMPAN.get(k).data;
  }

  /* ---------- menyusun tabel ---------- */
  function kolomDipakai(l, tujuan, perTgl) {
    const m = S.kolom, pil = (S.pilih || {})[l.id], semua = m === 'lengkap' || (m === 'otomatis' && tujuan === 'excel');
    return l.kolom.map((k, i) => i).filter(i => { const k = l.kolom[i]; if (l.staf && (tanpaSisi[S.data] || []).includes(k.g)) return false; if (k.n === 'Tanggal' && m !== 'pilih') return !perTgl; if (m === 'pilih') return pil ? pil.includes(k.n) : k.u; if(tujuan==='detail'&&l.staf&&m==='otomatis')return !['RKH unit','RKH implement','Realisasi unit','Realisasi implement'].includes(k.n); return semua ? !k.x : k.u; });
  }
  const periode = f => f.dari === f.sampai ? M.tglP(f.dari) : tgl(f.dari) + ' sampai ' + tgl(f.sampai);
  function tabel(l, f, tujuan, t) {
    const g = t ? { ...f, dari: t, sampai: t } : f, satu = l.harian && g.dari === g.sampai, I = kolomDipakai(l, tujuan, satu), K = I.map(i => l.kolom[i]);
    const asal = l.baris(g), info = [l.lepas ? '' : l.sampai ? 'Sampai ' + M.tglP(g.sampai) : (l.op === 'update' ? 'Tanggal update: ' : 'Tanggal: ') + periode(g), l.lepas || l.tanpaKerja ? '' : 'Lokasi: ' + (f.lok || 'Semua'), l.lepas || l.tanpaKerja ? '' : 'Pekerjaan: ' + (f.keg || 'Semua'), f.jn && !l.op && !l.lepas ? 'Jenis: ' + f.jn : '', f.asl && !l.lepas ? 'Asisten: ' + f.asl : '', l.staf && S.data !== 'semua' ? 'Data: ' + DATA.find(x => x[0] === S.data)[1] : ''].filter(Boolean);
    let R = []; if (l.rekap) { const ip = l.kolom.findIndex(k => k.k === 'p'), iq = l.kolom.findIndex(k => k.k === 'q'), ic = l.kolom.findIndex(k => k.n === 'Opr Code'), ik = l.kolom.findIndex(k => k.n === 'Pekerjaan'); R = kumpul(asal, b => b[ic] + '|' + M.kn(b[ik]), b => [b[ic], b[ik], 0, 0], (o, b) => { o[2] += +b[ip] || 0; o[3] += +b[iq] || 0; }); }
    let RS = []; if (l.staf) RS = kumpul(asal, b => b[1], b => ({ a: b[1], sh: new Set(), n: 0, k: 0, p: 0, q: 0 }), (o, b) => { if (M.has(b[2])) o.sh.add(b[2]); o.n++; if (b[26] === 'Sudah realisasi') o.k++; o.p += +b[9] || 0; o.q += +b[15] || 0; });
    return { l, t, staf: RS, asalStaf: l.staf ? asal.map(b => b[1]) : null, judul: l.staf ? { rkh: 'Rencana Kerja Harian (RKH)', real: 'Realisasi Kerja Harian', belum: 'RKH Belum Realisasi', beda: 'Realisasi Berbeda dari RKH' }[S.data] || 'RKH dan Realisasi' : l.nama, lembar: t ? (S.gabung.length ? l.nama.slice(0, 18) + ' ' : '') + M.tglS(t) : l.nama, info, kolom: K, baris: asal.map(b => I.map(i => { const v = b[i]; return v === undefined || v === null ? '' : typeof v === 'number' ? bulat(v, l.kolom[i].f === 'pct' ? 4 : 2) : v; })), rekap: R, ttd: l.ttd };
  }
  const pakaiTgl = f => S.perTgl && f.dari < f.sampai;
  async function susun(tujuan) {
    const f = { ...F }, L = [lap(S.id), ...S.gabung.filter(i => i !== S.id).map(lap)], T = [], kosong = [];
    for (const l of L) {
      await siapkan(l, f);
      if (l.harian && pakaiTgl(f)) { const H = tanggalan(f).map(t => tabel(l, f, tujuan, t)).filter(x => x.baris.length); if (H.length) T.push(...H); else kosong.push(l.nama); }
      else { const x = tabel(l, f, tujuan); if (x.baris.length) T.push(x); else kosong.push(l.nama); }
    }
    if (!T.length) throw new Error('Tidak ada data untuk tanggal dan saringan ini.');
    if (T.length > 60) throw new Error('Terlalu banyak lembar (' + T.length + '). Persempit periode atau matikan satu lembar per tanggal.');
    return { T, kosong };
  }
  const namaBerkas = T => (S.gabung.length ? 'Laporan LD' : (T[0].l.staf ? T[0].judul.replace(/ \(RKH\)/, '') : T[0].l.nama) + ' LD') + (T.every(x => x.l.lepas) ? '' : ' ' + F.dari + (F.dari === F.sampai ? '' : ' sampai ' + F.sampai));

  /* ---------- tampilan nilai ---------- */
  const teks = (k, v) => v === '' ? '' : k.f === 'tgl' ? (/^\d{4}-/.test(v) ? tgl(v) : v) : typeof v === 'number' ? k.f === 'pct' ? M.nf(v * 100, 1) + '%' : M.nf(v, 2) : String(v);
  const HIJAU = /^(Sudah realisasi|Selesai|Operasional|Disetujui|Hadir|Cocok|Hasil masuk|Layak operasi|Boleh operasi|Baik)$/i, MERAH = /^(Breakdown|Melebihi luas baku|Mangkir|Dikembalikan|Unit ditahan|Tidak layak.*|Ditahan|P2H belum|Belum ada RKH|Tidak ada di RKH|Rusak)$/i, KUNING = /^(Belum.*|Sebagian.*|Standby|Berjalan|Menunggu.*|Timesheet belum|Tahan.*|Terencana semua|Izin|Sakit|RKH (lebih|kurang).*)$/i;
  const nada = (k, v) => k.k === 'c' && v !== '' ? v >= .95 ? 'h' : v >= .75 ? 'k' : 'm' : /Status|Absensi|Keputusan|Pemeriksaan/.test(k.n) ? HIJAU.test(v) ? 'h' : MERAH.test(v) ? 'm' : KUNING.test(v) ? 'k' : '' : '';
  const kanan = k => ['ha', 'n', 'pct'].includes(k.f);

  /* ---------- Excel ---------- */
  const KERTAS = { A4: [210, 297, 9], F4: [215, 330, 14], A3: [297, 420, 8] };
  function arah(x) { return S.arah === 'otomatis' ? x.kolom.length > 7 ? 'landscape' : 'portrait' : S.arah; }
  const hurufK = i => { let s = ''; while (i > 0) { s = String.fromCharCode(65 + (i - 1) % 26) + s; i = Math.floor((i - 1) / 26); } return s; };
  function excel(T) {
    const wb = new ExcelJS.Workbook(), isi = w => ({ type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + w } }), g = { style: 'thin', color: { argb: 'FFBCD0C0' } }, tepi = { top: g, left: g, bottom: g, right: g }, hr = o => ({ name: 'Arial', size: 10, ...o }), W = { h: 'DCEFDC', k: 'FFF1C4', m: 'FDE0DC' }, FMT = { ha: '#,##0.00', n: '#,##0.##', pct: '0.0%', tgl: 'dd/mm/yyyy' };
    wb.creator = 'Land Development GPA'; wb.created = new Date();
    const pakai = new Set(), nama = s => { s = s.replace(/[\\/*?:[\]]/g, ' ').slice(0, 31); let n = s, i = 2; while (pakai.has(n.toLowerCase())) n = s.slice(0, 28) + ' ' + i++; pakai.add(n.toLowerCase()); return n; };
    const atas = (ws, judul, info) => { [['A1', 'PT GLOBAL PAPUA ABADI · LAND DEVELOPMENT', hr({ bold: true, color: { argb: 'FF4D6356' } })], ['A2', judul, hr({ size: 16, bold: true, color: { argb: 'FF12372A' } })], ['A3', info, hr()]].forEach(([a, v, f]) => { ws.getCell(a).value = v; ws.getCell(a).font = f; }); ws.getRow(2).height = 24; };
    const kepala = (s, v, w) => { s.value = v; s.font = hr({ bold: true, color: { argb: 'FFFFFFFF' } }); s.fill = isi(w); s.border = tepi; s.alignment = { wrapText: true, vertical: 'middle', horizontal: 'center' }; };
    const cetak = (x, judulB) => ({ orientation: arah(x), paperSize: KERTAS[S.kertas][2], fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: judulB, margins: { left: .4, right: .4, top: .5, bottom: .6, header: .2, footer: .3 } });
    const kaki = j => ({ oddFooter: '&L' + j.replace(/&/g, '&&') + '&RHalaman &P dari &N' });
    const tglX = v => /^\d{4}-\d{2}-\d{2}/.test(v) ? new Date(v.slice(0, 10) + 'T00:00:00Z') : v, taut = [];
    const banyak = T.length > 1, depan = banyak ? wb.addWorksheet(nama('Daftar isi'), { views: [{ state: 'frozen', ySplit: 5, showGridLines: false }], pageSetup: { orientation: 'landscape', paperSize: KERTAS[S.kertas][2], fitToPage: true, fitToWidth: 1, fitToHeight: 0 } }) : null;
    T.forEach(x => {
      const ber = x.kolom.some(k => k.g), n = x.kolom.length + 1, H = ber ? 6 : 5, nm = nama(x.lembar);
      const ws = wb.addWorksheet(nm, { views: [{ state: 'frozen', ySplit: H, xSplit: n > 9 ? 2 : 0, showGridLines: false }], pageSetup: cetak(x, (ber ? '5:' : H + ':') + H), headerFooter: kaki(x.judul + (x.t ? ' ' + tgl(x.t) : '')) });
      atas(ws, x.judul, x.info.join('   |   '));
      if (ber) { let k = 1; const warna = { RKH: '1B6B3E', REALISASI: '8A6200', PERBANDINGAN: '1C4F82' }; while (k <= n) { const gr = k === 1 ? x.kolom[0].g || '' : x.kolom[k - 2].g || ''; let z = k; while (z < n && (x.kolom[z - 1].g || '') === gr) z++; for (let i = k; i <= z; i++) { kepala(ws.getCell(5, i), i === k ? gr : null, warna[gr] || '12372A'); if (i > 1 || k > 1) kepala(ws.getCell(6, i), x.kolom[i - 2].s || x.kolom[i - 2].n, warna[gr] || '12372A'); } if (z > k) ws.mergeCells(5, k, 5, z); k = z + 1; } kepala(ws.getCell(6, 1), 'No', '12372A'); }
      else ['No', ...x.kolom.map(k => k.n)].forEach((v, i) => kepala(ws.getCell(H, i + 1), v, '12372A'));
      ws.getRow(H).height = 32; ws.getColumn(1).width = 6; x.kolom.forEach((k, i) => { ws.getColumn(i + 2).width = k.w; });
      const L = {}; x.kolom.forEach((k, i) => { if (k.k) L[k.k] = hurufK(i + 2); if (k.n === 'Opr Code') L.kode = hurufK(i + 2); if (k.n === 'Pekerjaan') L.keg = hurufK(i + 2); if (k.n === 'Asisten') L.asl = hurufK(i + 2); if (k.n === 'Status') L.st = hurufK(i + 2); });
      x.baris.forEach((b, r) => { const y = H + 1 + r; [r + 1, ...b].forEach((v, i) => {
        const s = ws.getCell(y, i + 1), k = i ? x.kolom[i - 1] : { n: 'No', f: 'n' }; s.font = hr(k.n === 'Asisten' && x.staf.length ? { bold: true } : {}); s.border = r && x.asalStaf && x.asalStaf[r] !== x.asalStaf[r - 1] ? { ...tepi, top: { style: 'medium', color: { argb: 'FF12372A' } } } : tepi; s.alignment = { vertical: 'middle', wrapText: true, horizontal: !i || k.f === 'tgl' ? 'center' : kanan(k) ? 'right' : 'left' };
        if (v === '') s.value = null; else if (k.k === 's' && L.p && L.q) s.value = { formula: L.q + y + '-' + L.p + y, result: v }; else if (k.k === 'c' && L.p && L.q) s.value = { formula: `IF(${L.p}${y}=0,"",${L.q}${y}/${L.p}${y})`, result: v }; else s.value = k.f === 'tgl' ? tglX(v) : v;
        if (k.f && (typeof v === 'number' || k.f === 'tgl')) s.numFmt = i ? k.f === 'ha' && k.k === 's' ? '+#,##0.00;-#,##0.00;0.00' : k.f === 'n' && Number.isInteger(v) ? '#,##0' : FMT[k.f] : '0';
        const w = i && nada(k, v); if (w) { s.fill = isi(W[w]); s.font = hr({ bold: true }); }
      }); });
      const z = H + x.baris.length; ws.autoFilter = { from: { row: H, column: 1 }, to: { row: z, column: n } }; let y = z + 1;
      if (x.kolom.some(k => k.j)) { for (let i = 1; i <= n; i++) { const s = ws.getCell(y, i), k = x.kolom[i - 2]; s.fill = isi('E6EFE6'); s.border = tepi; s.font = hr({ bold: true }); if (i === 1) s.value = 'Σ'; if (k && k.j) { const a = hurufK(i); s.value = { formula: `SUBTOTAL(109,${a}${H + 1}:${a}${z})`, result: bulat(x.baris.reduce((q, b) => q + (+b[i - 2] || 0), 0)) }; s.numFmt = FMT.ha; } } y++; }
      if (x.staf.length && L.asl && L.st) {
        y++; ws.getCell(y, 2).value = 'Ringkasan per staf'; ws.getCell(y, 2).font = hr({ bold: true, size: 12, color: { argb: 'FF12372A' } }); y++;
        const no = a => ws.getColumn(a).number, i0 = no(L.asl), rg = a => `${a}$${H + 1}:${a}$${z}`, kl = [[i0, 'Asisten'], [i0 + 1, 'Kegiatan'], [i0 + 2, 'Sudah realisasi'], [i0 + 3, 'Belum realisasi']]; if (L.p) kl.push([no(L.p), 'RKH (ha)']); if (L.q) kl.push([no(L.q), 'Realisasi (ha)']); if (L.p && L.q && L.c) kl.push([no(L.c), 'Capaian']);
        kl.forEach(([i, v]) => kepala(ws.getCell(y, i), v, '12372A')); ws.getRow(y).height = 28; y++;
        x.staf.forEach(o => { const A = L.asl + y, V = { Asisten: o.a, Kegiatan: { formula: `COUNTIF(${rg(L.asl)},${A})`, result: o.n }, 'Sudah realisasi': { formula: `COUNTIFS(${rg(L.asl)},${A},${rg(L.st)},"Sudah realisasi")`, result: o.k }, 'Belum realisasi': { formula: `COUNTIFS(${rg(L.asl)},${A},${rg(L.st)},"Belum realisasi")`, result: o.n - o.k }, 'RKH (ha)': L.p && { formula: `SUMIFS(${rg(L.p)},${rg(L.asl)},${A})`, result: bulat(o.p) }, 'Realisasi (ha)': L.q && { formula: `SUMIFS(${rg(L.q)},${rg(L.asl)},${A})`, result: bulat(o.q) }, Capaian: L.p && L.q && { formula: `IF(${L.p}${y}=0,"",${L.q}${y}/${L.p}${y})`, result: o.p ? bulat(o.q / o.p, 4) : '' } };
          kl.forEach(([i, v]) => { const q = ws.getCell(y, i); q.value = V[v]; q.font = hr({ bold: true }); q.border = tepi; q.fill = isi('F2F8F2'); q.numFmt = v === 'Capaian' ? FMT.pct : /ha/.test(v) ? FMT.ha : '0'; q.alignment = { vertical: 'middle', wrapText: true, horizontal: v === 'Asisten' ? 'left' : 'right' }; }); y++; });
      }
      if (x.rekap.length && L.p && L.q && L.keg) {
        y++; ws.getCell(y, 2).value = 'Jumlah per pekerjaan'; ws.getCell(y, 2).font = hr({ bold: true, size: 12, color: { argb: 'FF12372A' } }); y++;
        // Ditaruh di kolom yang sudah ada supaya lebar tabel utama tidak berubah.
        const kol = { kode: L.kode, keg: L.keg, p: L.p, q: L.q }, no = a => ws.getColumn(a).number; const cap = L.c || hurufK(no(L.q) + 1);
        [[kol.kode, 'Opr Code'], [kol.keg, 'Pekerjaan'], [kol.p, x.staf.length ? 'RKH (ha)' : 'Rencana (ha)'], [kol.q, 'Realisasi (ha)'], [cap, 'Capaian']].forEach(([a, v]) => a && kepala(ws.getCell(a + y), v, '12372A')); ws.getRow(y).height = 28; y++;
        x.rekap.forEach(([kd, kg, p, q]) => { const rg = a => `${a}$${H + 1}:${a}$${z}`, sy = kol.kode && kd ? `${rg(kol.kode)},${kol.kode}${y},` : '', jm = (a, v) => ({ formula: `SUMIFS(${rg(a)},${sy}${rg(kol.keg)},${kol.keg}${y})`, result: bulat(v) });
          [[kol.kode, kd || null], [kol.keg, kg], [kol.p, jm(kol.p, p), FMT.ha], [kol.q, jm(kol.q, q), FMT.ha], [cap, { formula: `IF(${kol.p}${y}=0,"",${kol.q}${y}/${kol.p}${y})`, result: p ? bulat(q / p, 4) : '' }, FMT.pct]].forEach(([a, v, m]) => { if (!a) return; const s = ws.getCell(a + y); s.value = v; s.font = hr({ bold: true }); s.border = tepi; s.fill = isi('F2F8F2'); if (m) s.numFmt = m; s.alignment = { vertical: 'middle', wrapText: true, horizontal: m ? 'right' : 'left' }; }); y++; });
      }
      if (x.ttd) { y++; const a = Math.max(2, Math.floor(n / 3)); TTD.forEach(([p, j], i) => { const k = 2 + i * a, l = Math.min(n, k + Math.max(0, Math.min(2, a - 1))); [[0, p], [4, '(..............................)'], [5, j]].forEach(([d, v]) => { if (l > k) ws.mergeCells(y + d, k, y + d, l); const s = ws.getCell(y + d, k); s.value = v; s.font = hr(); s.alignment = { horizontal: 'center' }; }); }); }
      taut.push([x, nm]);
    });
    if (depan) {
      atas(depan, 'Daftar Isi Laporan', 'Dibuat ' + M.tglP(hari()) + '. Tekan nama lembar untuk membukanya.'); [['Lembar', 30], ['Laporan', 34], ['Tanggal', 30], ['Baris', 10]].forEach(([v, w], i) => { depan.getColumn(i + 1).width = w; kepala(depan.getCell(5, i + 1), v, '12372A'); }); depan.getRow(5).height = 26;
      taut.forEach(([x, nm], i) => [{ text: nm, hyperlink: `#'${nm.replace(/'/g, "''")}'!A1` }, x.judul, x.t ? M.tglP(x.t) : x.l.lepas ? '' : periode(F), x.baris.length].forEach((v, j) => { const s = depan.getCell(6 + i, j + 1); s.value = v; s.font = hr(j ? {} : { underline: true, color: { argb: 'FF1C5FA8' } }); s.border = tepi; }));
    }
    return wb;
  }
  const TTD = [['Dibuat oleh,', 'Asisten'], ['Diperiksa oleh,', 'Askep'], ['Mengetahui,', 'Manager']];
  const unduhBlob = (b, n) => { const u = URL.createObjectURL(b), a = D.createElement('a'); a.href = u; a.download = n; a.target = '_self'; D.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); };

  /* Layar, cetak, dan PDF: judul staf menjadi baris pemisah, dan RKH berdampingan dengan realisasi. */
  function perStaf(x) {
    const ia = x.staf.length ? x.kolom.findIndex(k => k.n === 'Asisten') : -1; if (ia < 0) return { K: x.kolom, B: x.baris.map((b, i) => ({ no: i + 1, b })) };
    const buang = b => b.filter((v, j) => j !== ia), B = []; let akhir = null;
    x.baris.forEach((b, i) => { const a = x.asalStaf[i]; if (a !== akhir) { akhir = a; const o = x.staf.find(q => q.a === a); B.push({ staf: a, ket: (o.sh.size ? 'Shift ' + [...o.sh].join(', ') + ', ' : '') + o.n + ' kegiatan, ' + o.k + ' sudah realisasi' + (o.n > o.k ? ', ' + (o.n - o.k) + ' belum' : '') }); } B.push({ no: i + 1, b: buang(b) }); });
    return { K: buang(x.kolom), B };
  }
  const pita = K => { const L = []; K.forEach(k => { const g = k.g || ''; if (L.length && L[L.length - 1][0] === g) L[L.length - 1][1]++; else L.push([g, 1]); }); return L.some(q => q[0]) ? L : null; };

  // Bentuk umum untuk Word, PowerPoint, dan WhatsApp. SLIDE: kolom yang dipakai di PowerPoint.
  const SLIDE = { rkh: ['Paddock', 'Luas baku (ha)', 'Pekerjaan', 'RKH luas (ha)', 'RKH unit + implement', 'Realisasi luas (ha)', 'Capaian', 'Sisa (ha)', 'Status'], mandoran: ['Mandor', 'Nama', 'Kehadiran', 'Sumber', 'Pekerjaan', 'Paddock', 'Unit', 'Jam kerja', 'Hasil', 'Status'] };
  function netral(x) {
    const { K, B } = perStaf(x), jm = x.kolom.map((k, j) => k.j ? k.n + ': ' + M.nf(x.baris.reduce((p, q) => p + (+q[j] || 0), 0)) : '').filter(Boolean);
    return { rkh:!!x.l.staf, judul: x.judul, info: x.info, kolom: K.map(k => ({ n: k.n, r: kanan(k) })), baris: B.map(r => r.staf ? { judul: r.staf + '   (' + r.ket + ')' } : { no: r.no, b: r.b.map((v, j) => teks(K[j], v)), w: r.b.map((v, j) => nada(K[j], v)) }), jumlah: jm,
      rekap: x.rekap.length ? { kolom: ['Opr Code', 'Pekerjaan', x.staf.length ? 'RKH (ha)' : 'Rencana (ha)', 'Realisasi (ha)', 'Capaian'], baris: x.rekap.map(([k, g, p, q]) => [k, g, M.nf(p), M.nf(q), p ? M.nf(q / p * 100, 1) + '%' : '']) } : null, ttd: x.ttd ? TTD : null, slide: SLIDE[x.l.id], lanskap: arah(x) === 'landscape', kertas: KERTAS[S.kertas] };
  }

  /* ---------- PDF ---------- */
  function pdf(T) {
    const [a, b] = KERTAS[S.kertas], ukur = x => arah(x) === 'landscape' ? [b, a] : [a, b], d = new window.jspdf.jsPDF({ unit: 'mm', format: [a, b], orientation: arah(T[0]) }), HJ = [18, 55, 42], W = { h: [220, 239, 220], k: [255, 241, 196], m: [253, 224, 220] };
    const bersih = s => String(s).replace(/[\u2212\u2013\u2014]/g, '-').replace(/[^\x00-\xff]/g, ' ');
    T.forEach((x, i) => {
      if (i) d.addPage([a, b], arah(x)); const { K, B } = perStaf(x), pt = pita(K), w = ukur(x)[0], n = K.length, fs = S.kertas === 'A3' ? n > 20 ? 6.5 : 9 : n > 16 ? 5.2 : n > 12 ? 7 : n > 9 ? 7.6 : 8.6, awal = d.getNumberOfPages();
      const lebar = K.map(k => Math.max(k.w, Math.max(...(pt && k.s || k.n).split(' ').map(q => q.length)) * 1.45 + 2)), tot = lebar.reduce((p, q) => p + q, 5), sk = (w - 20) / tot;
      const judul = () => { d.setTextColor(77, 99, 86); d.setFont('helvetica', 'bold'); d.setFontSize(8.5); d.text('PT GLOBAL PAPUA ABADI · LAND DEVELOPMENT', 10, 11); d.setTextColor(...HJ); d.setFontSize(15); d.text(bersih(x.judul), 10, 18); d.setTextColor(40); d.setFont('helvetica', 'normal'); d.setFontSize(9); const L = d.splitTextToSize(bersih(x.info.join('   |   ')), w - 20); d.text(L, 10, 23.5); return 23.5 + L.length * 4; };
      d.autoTable({ startY: judul(), margin: { left: 10, right: 10, top: 12, bottom: 13 }, head: pt ? [[{ content: 'No', rowSpan: 2 }, ...pt.map(([q, m]) => ({ content: q, colSpan: m, styles: { fillColor: { RKH: [27, 107, 62], REALISASI: [138, 98, 0], PERBANDINGAN: [28, 79, 130] }[q] || HJ } }))], K.map(k => ({ content: k.s || k.n, styles: { fillColor: { RKH: [27, 107, 62], REALISASI: [138, 98, 0], PERBANDINGAN: [28, 79, 130] }[k.g] || HJ } }))] : [['No', ...K.map(k => k.n)]], body: B.map(r => r.staf ? [{ content: bersih(r.staf + '   (' + r.ket + ')'), colSpan: n + 1, styles: { fontStyle: 'bold', fillColor: [230, 239, 230], halign: 'left', textColor: HJ } }] : [r.no, ...r.b.map((v, j) => bersih(teks(K[j], v)))]), theme: 'grid', styles: { font: 'helvetica', fontSize: fs, cellPadding: fs > 7 ? 1.4 : .9, lineColor: [188, 208, 192], lineWidth: .15, textColor: 20, valign: 'middle', overflow: 'linebreak' }, headStyles: { fillColor: HJ, textColor: 255, halign: 'center', valign: 'middle', fontStyle: 'bold' }, rowPageBreak: 'avoid',
        columnStyles: Object.fromEntries([[0, { halign: 'center', cellWidth: 5 * sk }], ...K.map((k, j) => [j + 1, { halign: kanan(k) ? 'right' : 'left', cellWidth: lebar[j] * sk }])]),
        didParseCell: h => { if (h.section === 'body' && h.column.index) { const rw = B[h.row.index]; if (rw.staf) return; const w2 = nada(K[h.column.index - 1], rw.b[h.column.index - 1]); if (w2) { h.cell.styles.fillColor = W[w2]; h.cell.styles.fontStyle = 'bold'; } } } });
      let y = d.lastAutoTable.finalY + 7; const tinggi = ukur(x)[1];
      const jm = x.kolom.map((k, j) => k.j ? k.n + ': ' + M.nf(x.baris.reduce((p, q) => p + (+q[j] || 0), 0)) : '').filter(Boolean); if (jm.length) { if (y > tinggi - 16) { d.addPage([a, b], arah(x)); y = 16; } d.setFont('helvetica', 'bold'); d.setFontSize(9); d.setTextColor(20); d.text(bersih('Jumlah   ' + jm.join('   |   ')), 10, y); y += 7; }
      if (x.rekap.length) { if (y > tinggi - 32) { d.addPage([a, b], arah(x)); y = 16; } d.setFont('helvetica', 'bold'); d.setFontSize(10.5); d.setTextColor(...HJ); d.text('Jumlah per pekerjaan', 10, y); d.autoTable({ startY: y + 2, margin: { left: 10, bottom: 13 }, tableWidth: Math.min(150, w - 20), head: [['Opr Code', 'Pekerjaan', x.staf.length ? 'RKH (ha)' : 'Rencana (ha)', 'Realisasi (ha)', 'Capaian']], body: x.rekap.map(([k, g, p, q]) => [k, bersih(g), M.nf(p), M.nf(q), p ? M.nf(q / p * 100, 1) + '%' : '']), theme: 'grid', styles: { font: 'helvetica', fontSize: 8, cellPadding: 1.2, lineColor: [188, 208, 192], lineWidth: .15, textColor: 20 }, headStyles: { fillColor: HJ, textColor: 255, halign: 'center' }, columnStyles: { 2: { halign: 'right' }, 3: { halign: 'right' }, 4: { halign: 'right' } } }); y = d.lastAutoTable.finalY + 8; }
      if (x.ttd) { if (y > tinggi - 42) { d.addPage([a, b], arah(x)); y = 18; } d.setFont('helvetica', 'normal'); d.setFontSize(9); d.setTextColor(20); TTD.forEach(([p, j], q) => { const X = 10 + (w - 20) * (q + .5) / 3; d.text(p, X, y, { align: 'center' }); d.text('(..............................)', X, y + 21, { align: 'center' }); d.text(j, X, y + 26, { align: 'center' }); }); }
      const akhir = d.getNumberOfPages(); for (let p = awal; p <= akhir; p++) { d.setPage(p); d.setFont('helvetica', 'normal'); d.setFontSize(8); d.setTextColor(90); d.text(bersih(x.judul + (x.t ? ', ' + tgl(x.t) : '')), 10, tinggi - 6); d.text('Halaman ' + (p - awal + 1) + ' dari ' + (akhir - awal + 1), w - 10, tinggi - 6, { align: 'right' }); }
    });
    return d;
  }

  /* ---------- cetak: hanya laporan, tanpa menu dashboard ---------- */
  const kelasG = { RKH: 'gp', REALISASI: 'gq', PERBANDINGAN: 'gb' };
  function tabelHtml(x, batas) {
    const { K, B } = perStaf(x), pt = pita(K), kg = k => pt && kelasG[k.g] || '';
    const sel = r => '<tr><td class="n">' + r.no + '</td>' + r.b.map((v, j) => { const k = K[j], w = nada(k, v); return '<td class="' + (kanan(k) ? 'r' : k.f === 'tgl' || v.length < 14 ? 't' : '') + ' ' + kg(k) + '">' + (w ? '<span class="nd ' + w + '">' + E(teks(k, v)) + '</span>' : E(teks(k, v))) + '</td>'; }).join('') + '</tr>';
    return '<table><thead>' + (pt ? '<tr class="pt"><th class="n" rowspan="2">No</th>' + pt.map(([g, m]) => '<th colspan="' + m + '" class="' + (kelasG[g] || '') + '">' + E(g) + '</th>').join('') + '</tr><tr>' : '<tr><th class="n">No</th>') + K.map(k => '<th class="' + (kanan(k) ? 'r ' : '') + kg(k) + '">' + E(pt && k.s || k.n) + '</th>').join('') + '</tr></thead><tbody>' + B.slice(0, batas).map(r => r.staf ? '<tr class="st"><td colspan="' + (K.length + 1) + '"><b>' + E(r.staf) + '</b> <span>' + E(r.ket) + '</span></td></tr>' : sel(r)).join('') + '</tbody></table>';
  }
  const rekapHtml = x => x.rekap.length ? '<h2>Jumlah per pekerjaan</h2><table class="rk"><thead><tr><th>Opr Code</th><th>Pekerjaan</th><th>' + (x.staf.length ? 'RKH' : 'Rencana') + ' (ha)</th><th>Realisasi (ha)</th><th>Capaian</th></tr></thead><tbody>' + x.rekap.map(([k, g, p, q]) => '<tr><td>' + E(k) + '</td><td>' + E(g) + '</td><td class="r">' + M.nf(p) + '</td><td class="r">' + M.nf(q) + '</td><td class="r">' + (p ? M.nf(q / p * 100, 1) + '%' : '') + '</td></tr>').join('') + '</tbody></table>' : '';
  function cetak(T) {
    let W = window; try { while (W.parent !== W && W.parent.document) W = W.parent; } catch (e) {}
    const O = W.document, [a, b] = KERTAS[S.kertas], ar = T.some(x => arah(x) === 'landscape') ? 'landscape' : 'portrait', n = Math.max(...T.map(x => x.kolom.length)), fs = S.kertas === 'A3' ? n > 20 ? 7.5 : 10 : n > 16 ? 6 : n > 12 ? 7.6 : n > 9 ? 8.4 : 9.5;
    O.getElementById('gpa-cetak')?.remove(); O.getElementById('gpa-cetak-gaya')?.remove();
    const g = O.createElement('style'); g.id = 'gpa-cetak-gaya';
    g.textContent = `#gpa-cetak{display:none}@page{size:${ar === 'landscape' ? b : a}mm ${ar === 'landscape' ? a : b}mm;margin:9mm 9mm 11mm}@media print{html,body{height:auto!important;overflow:visible!important;background:#fff!important;margin:0!important;padding:0!important}body:before{display:none!important}body>*:not(#gpa-cetak){display:none!important}#gpa-cetak{display:block;color:#111;font:${fs}pt/1.3 Arial,"Liberation Sans",sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}#gpa-cetak section+section{break-before:page}#gpa-cetak small{font-weight:700;color:#4d6356;font-size:8.5pt}#gpa-cetak h1{font:700 15pt/1.2 Arial,sans-serif;color:#12372a;margin:2pt 0;letter-spacing:0}#gpa-cetak h2{font:700 10.5pt/1.2 Arial,sans-serif;color:#12372a;margin:10pt 0 4pt}#gpa-cetak p{margin:0 0 7pt;font-size:9pt}#gpa-cetak table{border-collapse:collapse;width:calc(100% - 1pt)}#gpa-cetak .rk{width:auto;min-width:55%}#gpa-cetak thead{display:table-header-group}#gpa-cetak tr{break-inside:avoid}#gpa-cetak th,#gpa-cetak td{border:.5pt solid #b4c9b9;padding:2.4pt 3pt;text-align:left;vertical-align:middle;overflow-wrap:anywhere}#gpa-cetak th,#gpa-cetak th.r{background:#12372a;color:#fff;text-align:center;overflow-wrap:normal;white-space:normal}#gpa-cetak th.gp{background:#1b6b3e}#gpa-cetak th.gq{background:#8a6200}#gpa-cetak th.gb{background:#1c4f82}#gpa-cetak .st td{background:#e6efe6;color:#12372a}#gpa-cetak .r{text-align:right;white-space:nowrap}#gpa-cetak .t{white-space:nowrap}#gpa-cetak .n{text-align:center}#gpa-cetak .nd{font-weight:700}#gpa-cetak td:has(.h){background:#dcefdc}#gpa-cetak td:has(.k){background:#fff1c4}#gpa-cetak td:has(.m){background:#fde0dc}#gpa-cetak .td{display:flex;justify-content:space-around;margin-top:16pt;text-align:center;font-size:9pt;break-inside:avoid}#gpa-cetak .td i{display:block;height:44pt}}`;
    const k = O.createElement('div'); k.id = 'gpa-cetak';
    k.innerHTML = T.map(x => { const jm = x.kolom.map((c2, j) => c2.j ? E(c2.n) + ': <b>' + M.nf(x.baris.reduce((p, q) => p + (+q[j] || 0), 0)) + '</b>' : '').filter(Boolean); return '<section><small>PT GLOBAL PAPUA ABADI · LAND DEVELOPMENT</small><h1>' + E(x.judul) + '</h1><p>' + x.info.map(E).join(' &nbsp;|&nbsp; ') + '</p>' + tabelHtml(x, 1e6) + (jm.length ? '<p style="margin-top:7pt">Jumlah &nbsp; ' + jm.join(' &nbsp;|&nbsp; ') + '</p>' : '') + rekapHtml(x) + (x.ttd ? '<div class="td">' + TTD.map(([p, j]) => '<div>' + p + '<i></i>(..............................)<br>' + j + '</div>').join('') + '</div>' : '') + '</section>'; }).join('');
    O.head.append(g); O.body.append(k); const jd = O.title; O.title = namaBerkas(T); W.addEventListener('afterprint', () => { O.title = jd; }, { once: true });
    W.focus(); W.print();
  }

  /* ---------- halaman ---------- */
  const CSS = `.lp-wa{grid-column:1/-1}.lp-wa button{width:100%}#h-laporan{align-content:start}.lp-s{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.7rem}.lp-s label{display:block;font-size:.88rem;font-weight:600;color:var(--mut)}.lp-s input,.lp-s select{display:block;width:100%;margin-top:.25rem;color:var(--ink);min-height:2.9rem}.lp-s input[type=date]{-webkit-appearance:none;appearance:none;text-align:left}
.lp-c{display:flex;flex-wrap:wrap;gap:.5rem}.lp-c button[aria-pressed=true]{background:var(--act);color:var(--on);border-color:transparent}.lp-t{display:grid;grid-template-columns:1fr 1fr;gap:.6rem;position:relative}.lp-t>*{position:relative}.lp-a{display:grid;gap:.8rem}.lp-t button{width:100%;min-height:3.1rem;display:flex;align-items:center;justify-content:center;gap:.45rem;padding:.3rem .5rem;white-space:nowrap}.lp-t svg{width:1.2rem;height:1.2rem}.lp-m{position:absolute;z-index:9;left:0;right:0;top:3.4rem;background:var(--pop);border:1px solid var(--bd);border-radius:.8rem;padding:.4rem;box-shadow:0 1rem 2.4rem rgba(0,0,0,.28);width:max-content;min-width:100%}.lp-m button{justify-content:flex-start;background:none;border:0}.lp-m button:hover{background:var(--pan2)}.lp-m i{font:700 .72rem/1 Arial,sans-serif;color:#fff;padding:.35rem .4rem;border-radius:.3rem}
.lp-k{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.7rem}.lp-k div{border-radius:.9rem;padding:.75rem .9rem;border:1px solid var(--bd);background:var(--k,var(--pan))}.lp-k div:last-child{grid-column:1/-1}.lp-k span{display:block;font-size:.88rem;font-weight:600;color:var(--mut)}.lp-k b{font-size:1.55rem;letter-spacing:-.02em}.lp-k small{font-weight:600;color:var(--mut)}
.lp-o{margin-top:.7rem;border-top:1px solid var(--bd);padding-top:.2rem}.lp-o summary{cursor:pointer;font-weight:600;min-height:2.75rem;display:flex;align-items:center}.lp-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(14rem,1fr));gap:0 1rem}.lp-g label,.lp-cek{display:flex;align-items:center;gap:.65rem;min-height:2.75rem;cursor:pointer}.lp-g input,.lp-cek input{width:1.35rem;height:1.35rem;min-height:0;flex:none;accent-color:var(--ac)}
.lp-w{overflow:auto;max-height:34rem;border:1px solid var(--bd);border-radius:.7rem;margin-top:.7rem;-webkit-overflow-scrolling:touch}.lp-w table{display:table;width:max-content;min-width:100%}.lp-w thead{display:table-header-group}.lp-w tbody{display:table-row-group}.lp-w tr{display:table-row}.lp-w th,.lp-w td{display:table-cell;padding:.55rem .7rem;border-bottom:1px solid var(--bd);max-width:19rem;text-align:left!important;font-size:.92rem;border-radius:0}.lp-w td:before{display:none}.lp-w th{background:var(--kep,#12372a);color:#fff;position:sticky;top:0;white-space:nowrap;z-index:1}.lp-w .r{text-align:right!important;white-space:nowrap}.lp-w .t{white-space:nowrap}.lp-w th.gp{background:#1b6b3e}.lp-w th.gq{background:#8a6200}.lp-w th.gb{background:#1c4f82}.lp-w .pt th{text-align:center!important}.lp-w thead tr.pt+tr th{top:2.35rem}.lp-w .pt th{height:2.35rem;padding-block:0}.lp-w .st td{background:var(--pan2);max-width:none}.lp-w .st span{color:var(--mut);margin-left:.4rem}.lp-w .st td>*{position:sticky;left:.7rem}
.nd{display:inline-block;border-radius:.5rem;padding:.1rem .55rem;font-weight:700;white-space:nowrap}.nd.h{background:var(--nh,#dff3e5);color:var(--ok)}.nd.k{background:var(--nk,#fdf0d2);color:var(--warn)}.nd.m{background:var(--nm,#fde6e3);color:var(--bad)}.lp-p{font-weight:600}.lp-p:empty{display:none}.lp-o summary:after{content:"+";margin-left:auto;font-size:1.5rem;font-weight:500}.lp-o[open] summary:after{content:"−"}.lp-p.bad{color:var(--bad)}
@media(min-width:900px){.lp-a{display:flex;align-items:flex-end;gap:.8rem}.lp-t button{padding:.3rem 1rem}.lp-a .lp-s{flex:1;grid-template-columns:1fr 1fr 1.3fr 1.3fr}.lp-t{flex:none;grid-template-columns:auto auto auto}.lp-wa{grid-column:auto!important}.lp-k{grid-template-columns:repeat(5,minmax(0,1fr))}.lp-k div:last-child{grid-column:auto}.lp-s.e{grid-template-columns:repeat(6,minmax(0,1fr))}}`;
  const pilihan = (L, v, semua) => (semua ? '<option value="">' + semua + '</option>' : '') + L.map(x => { const [a, b] = Array.isArray(x) ? x : [x, x]; return '<option value="' + E(a) + '"' + (a === v ? ' selected' : '') + '>' + E(b) + '</option>'; }).join('');
  const kabar = (t, buruk) => { const p = $('lp-p'); if (p) { p.textContent = t || ''; p.className = 'lp-p' + (buruk ? ' bad' : ''); } };
  function rangka() {
    const G = unik(LAP.map(l => l.g));
    akar.innerHTML = `<section class="p" style="z-index:5"><div class="lp-a"><div class="lp-s"><label>Dari tanggal<input type="date" id="lp-d"></label><label>Sampai tanggal<input type="date" id="lp-e"></label><label>Lokasi<select id="lp-l"></select></label><label>Pekerjaan<select id="lp-j"></select></label></div>
<div class="lp-t"><div><button type="button" class="pri" id="lp-u" aria-expanded="false" aria-haspopup="true"><svg viewBox="0 0 24 24" class="i"><path d="M12 4v11M7.500 11l4.500 4.500L16.500 11M4 19.500h16"/></svg>Unduh Data</button><div class="lp-m" id="lp-m" hidden><button type="button" data-u="excel"><i style="background:#1b7a43">XLS</i>Unduh Excel (.xlsx)</button><button type="button" data-u="pdf"><i style="background:#b3261e">PDF</i>Unduh PDF (.pdf)</button><button type="button" data-u="docx"><i style="background:#1c4f9c">DOC</i>Unduh Word (.docx)</button><button type="button" data-u="pptx"><i style="background:#b8471b">PPT</i>Unduh PowerPoint (.pptx)</button></div></div><div><button type="button" id="lp-c"><svg viewBox="0 0 24 24" class="i"><path d="M7 8V3.500h10V8M7 17H4V8.500h16V17h-3M7 14h10v6.500H7z"/></svg>Cetak Laporan</button></div><div class="lp-wa"><button type="button" id="lp-x"><svg viewBox="0 0 24 24" class="i"><path d="M4 20l1.300-4A8 8 0 1 1 8.500 19zM9 9c0 3 3 6 6 6"/></svg>Kirim WhatsApp</button></div></div></div>
<div class="lp-c" style="margin-top:.7rem" id="lp-q"><button type="button" data-q="0">Hari ini</button><button type="button" data-q="1">Kemarin</button><button type="button" data-q="7">7 hari</button><button type="button" data-q="b">Bulan ini</button></div><p id="lp-p" class="lp-p" role="status" style="margin-top:.5rem"></p></section>
<section class="lp-k" id="lp-k"></section>
<section class="p"><div class="lp-s e"><label style="grid-column:1/-1" id="lp-il">Laporan<select id="lp-i">${G.map(g => '<optgroup label="' + g + '">' + pilihan(LAP.filter(l => l.g === g).map(l => [l.id, l.nama]), S.id) + '</optgroup>').join('')}</select></label><label id="lp-dl" hidden>Pilihan data<select id="lp-dt">${pilihan(DATA, S.data)}</select></label><label>Kolom<select id="lp-ko">${pilihan([['otomatis', 'Otomatis'], ['ringkas', 'Ringkas'], ['lengkap', 'Lengkap'], ['pilih', 'Pilih sendiri']], S.kolom)}</select></label><label>Kertas<select id="lp-kt">${pilihan(['A4', 'F4', 'A3'], S.kertas)}</select></label><label>Arah kertas<select id="lp-ar">${pilihan([['otomatis', 'Otomatis'], ['landscape', 'Mendatar'], ['portrait', 'Tegak']], S.arah)}</select></label><label>Jenis<select id="lp-n">${pilihan(['Mekanis', 'Manual', 'Angkutan', 'Support', 'Belum dipetakan'], '', 'Semua jenis')}</select></label><label>Asisten<select id="lp-as"></select></label></div>
<div class="lp-g" id="lp-kp" hidden></div><label class="lp-cek" id="lp-pt"><input type="checkbox" id="lp-ptc">Setiap tanggal di lembar sendiri</label>
<details class="lp-o"><summary>Gabungkan laporan lain dalam satu file</summary><div class="lp-g" id="lp-gb">${LAP.map(l => '<label data-l="' + l.id + '"><input type="checkbox" value="' + l.id + '">' + l.nama + '</label>').join('')}</div></details></section>
<section class="p"><div class="hd" style="align-items:flex-start;gap:.8rem"><div><h2 id="lp-h"></h2><small id="lp-s"></small></div><small id="lp-b" style="white-space:nowrap"></small></div><div class="lp-w" id="lp-w" tabindex="0" aria-label="Isi laporan"></div></section>`;
    $('lp-d').onchange = $('lp-e').onchange = e => { const a = $('lp-d').value, b = $('lp-e').value; if (!a || !b) return; F.dari = a; F.sampai = b; if (a > b) { if (e.target.id === 'lp-d') F.sampai = a; else F.dari = b; } gambar(); };
    $('lp-q').onclick = e => { const q = e.target.dataset.q; if (!q) return; const h = hari(); cepat(q, h); gambar(); };
    [['lp-l', 'lok'], ['lp-j', 'keg'], ['lp-n', 'jn'], ['lp-as', 'asl']].forEach(([i, k]) => { $(i).onchange = e => { F[k] = e.target.value; gambar(); }; });
    [['lp-i', 'id'], ['lp-ko', 'kolom'], ['lp-kt', 'kertas'], ['lp-ar', 'arah'], ['lp-dt', 'data']].forEach(([i, k]) => { $(i).onchange = e => { S[k] = e.target.value; simpan(); gambar(); }; });
    $('lp-ptc').onchange = e => { S.perTgl = e.target.checked; simpan(); };
    $('lp-gb').onchange = () => { S.gabung = [...$('lp-gb').querySelectorAll('input:checked')].map(x => x.value).filter(x => x !== S.id); };
    const tutup = () => { $('lp-m').hidden = true; $('lp-u').setAttribute('aria-expanded', 'false'); };
    $('lp-u').onclick = e => { e.stopPropagation(); const b = $('lp-m').hidden; $('lp-m').hidden = !b; $('lp-u').setAttribute('aria-expanded', b); };
    D.addEventListener('click', tutup); D.addEventListener('keydown', e => { if (e.key === 'Escape') tutup(); });
    $('lp-m').onclick = e => { const b = e.target.closest('[data-u]'); if (b) { e.stopPropagation(); tutup(); jalankan(b.dataset.u); } }; $('lp-c').onclick = () => jalankan('cetak'); $('lp-x').onclick = () => jalankan('wa');
  }
  const cepat = (q, h) => { F.dari = q === '0' ? h : q === '1' ? M.plus(h, -1) : q === '7' ? M.plus(h, -6) : h.slice(0, 8) + '01'; F.sampai = q === '1' ? M.plus(h, -1) : h; };
  const simpan = () => ingat.tulis({ kolom: S.kolom, kertas: S.kertas, arah: S.arah, perTgl: S.perTgl, pilih: S.pilih });
  let sibuk = false;
  async function jalankan(apa) {
    if (sibuk) return; sibuk = true; const B = [$('lp-u'), $('lp-c'), $('lp-x')], JU = { excel: 'Excel', pdf: 'PDF', docx: 'Word', pptx: 'PowerPoint', wa: 'kiriman' }; B.forEach(b => { b.disabled = true; }); kabar(apa === 'cetak' ? 'Menyiapkan cetakan…' : 'Menyiapkan ' + JU[apa] + '…');
    try {
      const { T, kosong } = await susun(apa === 'excel' ? 'excel' : ['wa','docx','pptx'].includes(apa)?'detail':'cetak'), nm = namaBerkas(T);
      const xls = async X => { if (!window.ExcelJS) await skrip('https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js'); return new Blob([await excel(X).xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); }, pdfB = async () => { if (!window.jspdf) await skrip(ALAMAT + 'pustaka-pdf.js'); return pdf(T).output('blob'); };
      if (['docx', 'pptx', 'wa'].includes(apa) && !window.GPABerkas) await skrip(ALAMAT + 'berkas.js?v=3');
      if (apa === 'excel') unduhBlob(await xls(T), nm + '.xlsx');
      else if (apa === 'pdf') unduhBlob(await pdfB(), nm + '.pdf');
      else if (apa === 'docx' || apa === 'pptx') unduhBlob(await window.GPABerkas[apa === 'docx' ? 'word' : 'ppt'](T.map(netral)), nm + '.' + apa);
      else if (apa === 'wa') window.GPABerkas.kirimWA({ nama: nm, judul: T[0].judul, teks: async () => window.GPABerkas.ringkas(T.map(netral)), buat: { pdf: pdfB, xlsx: async () => xls((await susun('excel')).T), docx: () => window.GPABerkas.word(T.map(netral)), pptx: () => window.GPABerkas.ppt(T.map(netral)) } });
      else cetak(T);
      kabar((apa === 'cetak' ? 'Cetakan siap.' : apa === 'wa' ? '' : nm + '.' + (apa === 'excel' ? 'xlsx' : apa) + ' siap di folder unduhan.') + (kosong.length ? ' Tidak ada data: ' + kosong.join(', ') + '.' : ''));
    } catch (e) { kabar(e.message, true); }
    sibuk = false; B.forEach(b => { b.disabled = false; });
  }
  async function gambar() {
    if (!M.data()) return; const l = lap(S.id), semua = [], no = ++urutMuat;
    M.data().rkh.forEach(x => x.rows.forEach(r => semua.push([nmPad(r.lok), String(r.keg || '').trim(), x.asl])));
    const kg = {}; semua.forEach(s => { if (s[1] && !kg[M.kn(s[1])]) kg[M.kn(s[1])] = s[1]; });
    [['lp-l', unik(semua.map(s => s[0])).sort(), F.lok, 'Semua lokasi'], ['lp-j', Object.values(kg).sort(), F.keg, 'Semua pekerjaan'], ['lp-as', unik([...(M.data().induk.asl || []), ...semua.map(s => s[2])]).sort(), F.asl, 'Semua asisten']].forEach(([i, L, v, s]) => { $(i).innerHTML = pilihan(L, v, s); });
    $('lp-d').value = F.dari; $('lp-e').value = F.sampai; $('lp-i').value = S.id; const h = hari();
    [...$('lp-q').children].forEach(b => { const a = { ...F }; cepat(b.dataset.q, h); const s = F.dari === a.dari && F.sampai === a.sampai; F.dari = a.dari; F.sampai = a.sampai; b.setAttribute('aria-pressed', s && !(b.dataset.q === 'b' && h.slice(8) === '01')); });
    const B = kegiatan(F), t = nol(), A = []; B.forEach(z => { jumlahkan(t, z); A.push(...M.opr(z.r)); });
    const banyak = new Set(B.filter(z => M.has(z.r.luas) || M.has(z.r.rluas)).map(z => M.kn(z.keg))).size > 1, saring = 'pilih satu pekerjaan'; // luas tidak dijumlah antarpekerjaan
    $('lp-k').innerHTML = [['Rencana', banyak ? '-' : M.nf(t.p, 1), banyak ? saring : 'ha', '1'], ['Realisasi', banyak ? '-' : M.nf(t.q, 1), banyak ? saring : 'ha', '2'], ['Capaian', !banyak && t.p ? M.nf(t.q / t.p * 100, 1) : '-', banyak ? saring : t.p ? '%' : '', '3'], ['Unit bekerja', M.jmlU(A)[0], 'unit', '4'], ['HK realisasi', M.nf(t.rhk), 'dari ' + M.nf(t.hk) + ' HK', '5']].map(([n, v, s, k]) => '<div style="background:var(--k' + k + ')"><span>' + n + '</span><b>' + v + '</b> <small>' + s + '</small></div>').join('');
    const kp = $('lp-kp'); kp.hidden = S.kolom !== 'pilih'; if (!kp.hidden) { const P = (S.pilih || {})[l.id] || l.kolom.filter(k => k.u).map(k => k.n); kp.innerHTML = l.kolom.map(k => '<label><input type="checkbox" value="' + E(k.n) + '"' + (P.includes(k.n) ? ' checked' : '') + '>' + E(k.n) + '</label>').join(''); kp.onchange = () => { const v = [...kp.querySelectorAll('input:checked')].map(x => x.value); if (!v.length) { kabar('Pilih minimal satu kolom.', true); return; } S.pilih = { ...S.pilih, [l.id]: v }; simpan(); isi(); }; }
    $('lp-pt').hidden = !(F.dari < F.sampai && [l, ...S.gabung.map(lap)].some(x => x.harian)); $('lp-ptc').checked = S.perTgl;
    [...$('lp-gb').children].forEach(x => { x.hidden = x.dataset.l === S.id; });
    $('lp-dl').hidden = !l.staf; $('lp-dt').value = S.data; $('lp-h').textContent = l.nama; $('lp-s').textContent = l.guna; kabar('');
    if (l.op) { $('lp-w').innerHTML = '<p class="kos" style="padding:1rem">Memuat data operator…</p>'; $('lp-b').textContent = ''; try { await siapkan(l, F); } catch (e) { if (no === urutMuat) $('lp-w').innerHTML = '<p class="kos" style="padding:1rem">' + E(e.message) + '</p>'; return; } if (no !== urutMuat) return; }
    isi();
  }
  function isi() {
    const l = lap(S.id), x = tabel(l, F, S.kolom === 'otomatis' ? 'cetak' : 'excel'), n = x.baris.length;
    $('lp-b').textContent = n + ' baris'; $('lp-w').innerHTML = n ? tabelHtml(x, 100) + (n > 100 ? '<p class="kos" style="padding:.8rem">Tampil 100 baris pertama. File dan cetakan memuat semuanya.</p>' : '') : '<p class="kos" style="padding:1rem">Tidak ada data untuk tanggal dan saringan ini.</p>';
  }
  function pasang(m) { M = m; akar = $('h-laporan'); const s = D.createElement('style'); s.textContent = CSS; D.head.append(s); const o = ingat.baca(), h = hari(); F = { dari: h, sampai: h, lok: '', keg: '', jn: '', asl: '' }; S = { id: 'rkh', data: 'semua', gabung: [], kolom: o.kolom || 'otomatis', kertas: KERTAS[o.kertas] ? o.kertas : 'A4', arah: o.arah || 'otomatis', perTgl: o.perTgl !== false, pilih: Object.assign({}, o.pilih) }; if ((S.pilih.rkh || []).some(n => !lap('rkh').kolom.some(k => k.n === n))) delete S.pilih.rkh; rangka(); }
  return { pasang, DATA, operator(f) { return ambilOp('kerja', f); }, buka(id, t, data) { if (id) S.id = id; if (data) S.data = data; if (t) { F.dari = F.sampai = t; } gambar(); }, gambar, uji: { LAP, susun, excel, pdf, set: (f, s) => { Object.assign(F, f); Object.assign(S, s); } } };
})();
