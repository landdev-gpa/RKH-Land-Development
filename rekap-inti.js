/* Hitungan Rekap Askep. Tidak menyentuh halaman dan tidak memakai jaringan, sehingga bisa diuji sendiri. */
(function (g) {
  'use strict';
  // "1.500" = seribu lima ratus, "1,5" = satu setengah, "12.5" = dua belas setengah.
  const angka = v => {
    if (typeof v === 'number') return Number.isFinite(v) ? v : '';
    let s = String(v == null ? '' : v).trim().replace(/\s/g, ''); if (!s) return '';
    if (/^-?[1-9]\d{0,2}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else if (/^-?\d+(,\d+)?$/.test(s)) s = s.replace(',', '.'); else if (!/^-?\d+\.\d+$/.test(s)) return NaN;
    return Number(s);
  };
  const n0 = v => { const x = angka(v); return typeof x === 'number' && Number.isFinite(x) ? x : 0; };
  const ada = v => v !== '' && v != null, bulat = (x, d = 2) => Math.round((x + Number.EPSILON) * 10 ** d) / 10 ** d;
  const jumlah = (L, f) => bulat(L.reduce((a, x) => a + n0(f(x)), 0), 4), bagi = (a, b) => b ? a / b : null;
  const kn = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const plus = (t, n) => new Date(Date.parse(t + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const pekan = t => { const d = new Date(t + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); return { th: d.getUTCFullYear(), m: Math.ceil(((d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5 + 1) / 7) }; };
  const rentang = (t, p) => { if (p === 'minggu') { const h = (new Date(t + 'T00:00:00Z').getUTCDay() + 6) % 7, a = plus(t, -h); return [a, plus(a, 6)]; } if (p === 'bulan') { const a = t.slice(0, 8) + '01', b = new Date(Date.UTC(+t.slice(0, 4), +t.slice(5, 7), 0)).toISOString().slice(0, 10); return [a, b]; } return [t, t]; };
  const hariDi = ([a, b]) => { const L = []; for (let t = a; t <= b && L.length < 62; t = plus(t, 1)) L.push(t); return L; };
  const tglID = t => t ? t.slice(8, 10) + '/' + t.slice(5, 7) + '/' + t.slice(0, 4) : '';

  const hkBkm = b => jumlah(b.baris.filter(r => !r.batal), r => r.hk);
  const urut = L => [...L].sort((a, b) => a.tgl.localeCompare(b.tgl) || (a.jenis === b.jenis ? 0 : a.jenis === 'mandor' ? -1 : 1));
  const terpakai = (S, [a, b]) => urut(S.bkm.filter(x => x.pilih && x.status === 'ok' && x.tgl >= a && x.tgl <= b));
  const barisDari = L => L.flatMap(b => b.baris.map(r => ({ ...r, nobkm: r.nobkm || b.no || '', tgl: b.tgl, oleh: b.nama, jenis: b.jenis, shift: b.shift || '' })));
  const bahanDari = L => L.flatMap(b => (b.bahan || []).map(r => ({ ...r, nobkm: r.nobkm || b.no || '', tgl: b.tgl, oleh: b.nama })));

  function rekap(S, t) {
    const L = terpakai(S, [t, t]), baris = barisDari(L), M = L.filter(x => x.jenis === 'mandor'), A = L.filter(x => x.jenis === 'asisten');
    // HK yang sama dapat tercatat di BKM mandor dan BKM asisten sekaligus.
    const km = new Map(); barisDari(M).filter(r => !r.batal && n0(r.hk)).forEach(r => km.set(kn(r.pad) + '|' + kn(r.desc) + '|' + kn(r.ket), r));
    const dobel = barisDari(A).filter(r => !r.batal && n0(r.hk) && km.has(kn(r.pad) + '|' + kn(r.desc) + '|' + kn(r.ket))).map(r => ({ desc: r.desc || r.ket, pad: r.pad, hk: n0(r.hk), mandor: km.get(kn(r.pad) + '|' + kn(r.desc) + '|' + kn(r.ket)).oleh, asisten: r.oleh }));
    return { tgl: t, daftar: L, mandor: M.length, asisten: A.length, baris, bahan: bahanDari(L), hk: jumlah(baris.filter(r => !r.batal), r => r.hk), hkBatal: jumlah(baris.filter(r => r.batal), r => r.hk), batal: baris.map((r, i) => ({ ...r, i: i + 1 })).filter(r => r.batal), dobel, tandaBintang: baris.some(r => /\*/.test([r.desc, r.pad, r.ket].join(''))) };
  }
  const persen = r => ada(r.shi) && n0(r.wo) ? n0(r.shi) / n0(r.wo) : null; // sama dengan rumus kolom % di berkas acuan
  const ketBatal = r => 'Dicoret: ' + n0(r.hk) + ' HK tidak dihitung' + (r.ket ? ' (' + r.ket + ')' : '');

  function kelompok(L, k, awal, isi) { const G = new Map(); L.forEach(x => { const i = k(x); if (!G.has(i)) G.set(i, awal(x)); isi(G.get(i), x); }); return [...G.values()]; }
  const sebelum = (t, p) => p === 'bulan' ? plus(t.slice(0, 8) + '01', -1) : plus(t, p === 'minggu' ? -7 : -1);
  function analisa(S, t, periode, f = {}) {
    const R = rentang(t, periode), H = hariDi(R), L = terpakai(S, R), di = x => x.tgl >= R[0] && x.tgl <= R[1];
    const cocok = r => (!f.pad || kn(r.pad) === kn(f.pad)) && (!f.keg || kn(r.desc) === kn(f.keg)) && (!f.shift || (r.shift || '') === f.shift);
    const semua = barisDari(L), B = semua.filter(r => !r.batal && cocok(r)), HA = B.filter(r => /^(ha|hektar)$/i.test(String(r.uom || '').trim()));
    const saring = f.pad || f.keg, U = S.bbm.filter(di).filter(u => !f.shift || (u.shift || '') === f.shift), K = S.isu.filter(di).filter(x => !f.pad || kn(x.pad) === kn(f.pad)), a = S.atur;
    const ha = jumlah(HA, r => r.hi), plan = jumlah(HA, r => r.plan), hk = jumlah(B, r => r.hk), liter = jumlah(U, u => u.liter), planL = jumlah(U, u => u.planL), hm = jumlah(U, u => u.hm), planHM = jumlah(U, u => u.planHM);
    const bb = liter * n0(a.hargaBBM), bh = hm * n0(a.tarifHM), bo = hk * n0(a.upahHK), biaya = bb + bh + bo, lengkap = !saring && (!liter || n0(a.hargaBBM)) && (!hm || n0(a.tarifHM)) && (!hk || n0(a.upahHK)) && biaya > 0, budget = n0(a.budgetHa) * plan;
    const akt = kelompok(HA, r => kn(r.desc), r => ({ n: r.desc || '-', p: 0, a: 0, hk: 0 }), (g, r) => { g.p += n0(r.plan); g.a += n0(r.hi); g.hk += n0(r.hk); }).sort((x, y) => y.p + y.a - x.p - x.a);
    const petak = kelompok(HA.filter(r => r.pad), r => kn(r.pad) + '|' + kn(r.desc), r => ({ pad: r.pad, desc: r.desc }), (g, r) => { if (ada(r.wo)) g.wo = n0(r.wo); if (ada(r.shi)) g.shi = n0(r.shi); g.hi = (g.hi || 0) + n0(r.hi); }).map(g => ({ ...g, c: g.wo && ada(g.shi) ? g.shi / g.wo : null, isu: [...new Set(K.filter(x => kn(x.pad) === kn(g.pad)).map(x => x.tag))].join(', ') })).sort((x, y) => x.pad.localeCompare(y.pad));
    let cp = 0, ca = 0; const akhir = HA.reduce((m, r) => r.tgl > m ? r.tgl : m, '');
    const kurva = H.map(h => { const D = HA.filter(r => r.tgl === h); cp += jumlah(D, r => r.plan); ca += jumlah(D, r => r.hi); return { t: h, p: bulat(cp), a: h <= akhir ? bulat(ca) : null }; });
    const bbmHari = H.map(h => { const D = U.filter(u => u.tgl === h); return { t: h, liter: jumlah(D, u => u.liter), plan: jumlah(D, u => u.planL), hm: jumlah(D, u => u.hm) }; });
    const unit = kelompok(U, u => kn(u.unit), u => ({ unit: u.unit, liter: 0, hm: 0, ha: 0, bd: [], sb: 0 }), (g, u) => { g.liter += n0(u.liter); g.hm += n0(u.hm); g.ha += n0(u.ha); if (u.status === 'Breakdown') g.bd.push(tglID(u.tgl) + (u.ket ? ': ' + u.ket : '')); if (u.status === 'Standby') g.sb++; }).map(g => ({ ...g, lhm: bagi(g.liter, g.hm), lha: bagi(g.liter, g.ha) })).sort((x, y) => (y.lhm || 0) - (x.lhm || 0));
    const orang = kelompok(L, x => x.jenis + kn(x.nama), x => ({ n: x.nama, j: x.jenis, hk: 0, hari: new Set() }), (g, x) => { g.hk += hkBkm(x); g.hari.add(x.tgl); }).map(g => ({ ...g, hari: g.hari.size }));
    const nama = kelompok(S.bkm.filter(di), x => x.jenis + kn(x.nama), x => ({ n: x.nama, j: x.jenis, ok: new Set(), dr: new Set() }), (g, x) => (x.status === 'ok' ? g.ok : g.dr).add(x.tgl)), lewat = H.filter(h => h <= (f.kini || R[1]));
    const patuh = nama.map(g => ({ n: g.n, j: g.j, hari: H.map(h => g.ok.has(h) ? 'ok' : g.dr.has(h) ? 'draft' : ''), c: lewat.length ? lewat.filter(h => g.ok.has(h)).length / lewat.length : 0 }));
    const shift = kelompok(HA, r => r.shift || 'Tanpa shift', r => ({ n: /^\d$/.test(r.shift) ? 'Shift ' + r.shift : r.shift || 'Belum diisi', p: 0, a: 0, hk: 0 }), (g, r) => { g.p += n0(r.plan); g.a += n0(r.hi); g.hk += n0(r.hk); });
    const lalu = f.tanpaLalu ? null : analisa(S, sebelum(t, periode), periode, { ...f, tanpaLalu: 1 });
    return { lalu: lalu && lalu.L.length ? { hk: lalu.hk, ha: lalu.ha, biaya: lalu.biaya, lhm: lalu.lhm } : null, t, periode, R, H, L, B: semua, ha, plan, capai: bagi(ha, plan), hk, liter, planL, hm, planHM, haHM: saring ? null : bagi(ha, hm), lhm: bagi(liter, hm), lha: saring ? null : bagi(liter, ha), bb, bh, bo, biaya: lengkap ? biaya : null, rpHa: lengkap ? bagi(biaya, ha) : null, budget: !saring && budget ? budget : null, budgetHa: n0(a.budgetHa) || null, selisih: lengkap && budget ? budget - biaya : null, akt, petak, kurva, bbmHari, unit, orang, patuh, patuhR: patuh.length ? patuh.reduce((x, g) => x + g.c, 0) / patuh.length : null, shift, isu: K, batal: semua.filter(r => r.batal), bahan: bahanDari(L), pekan: pekan(t), lanjut: String((S.lanjut || {})[rentang(t, 'minggu')[0]] || '').split('\n').map(x => x.trim()).filter(Boolean) };
  }
  // Semua pekerjaan ikut dihitung, termasuk yang tidak punya hasil hektar (support, pengawas, cuti).
  const TAK_KERJA = /\b(cuti|sakit|izin|ijin|mangkir|alpa|libur)\b/i, kelasHK = r => TAK_KERJA.test((r.desc || '') + ' ' + (r.ket || '')) ? 'Tidak bekerja' : /pengawas|mandor|supervis/i.test(r.desc || r.ket || '') ? 'Pengawas' : /support|maintenance|workshop|loading|perawatan/i.test(r.desc || '') ? 'Support dan perawatan' : 'Operasi lapangan';
  function rincian(A) {
    const B = A.B.filter(r => !r.batal), G = (f, k) => kelompok(B.filter(r => n0(r.hk)), r => kn(f(r)), r => ({ n: f(r), hk: 0, baris: 0, isi: new Set() }), (g, r) => { g.hk += n0(r.hk); g.baris++; if (k(r)) g.isi.add(k(r)); }).map(g => ({ ...g, hk: bulat(g.hk), p: g.hk / (A.hk || 1), isi: [...g.isi] })).sort((a, b) => b.hk - a.hk);
    const bersih = s => String(s || '').replace(/\*/g, '').trim(), kerja = r => bersih(r.desc) || bersih(r.ket) || 'Tanpa nama';
    const mutu = [['Opr Code', r => r.kode], ['Paddock', r => r.pad], ['No WO', r => r.nowo], ['No BKM', r => r.nobkm], ['Satuan dan HI', r => r.uom && ada(r.hi)], ['Luas WO dan SHI', r => ada(r.wo) && ada(r.shi)]].map(([n, f]) => { const a = B.filter(f).length; return { n, ada: a, kosong: B.length - a, p: B.length ? a / B.length : 0 }; });
    return { kerja: G(kerja, r => bersih(r.ket)), pad: G(r => bersih(r.pad) || 'Tanpa paddock', kerja), ket: G(r => bersih(r.ket) || kerja(r), kerja), kelas: G(kelasHK, kerja), mutu, bintang: B.filter(r => /\*/.test([r.desc, r.pad, r.ket].join(''))).length, item: B.length, paddock: [...new Set(B.map(r => bersih(r.pad)).filter(Boolean))] };
  }
  // Pemeriksaan isian. Mengembalikan daftar pesan; kosong berarti boleh disimpan.
  function periksa(b) {
    const P = []; if (!String(b.nama || '').trim()) P.push('Isi nama ' + b.jenis + '.'); if (!/^\d{4}-\d{2}-\d{2}$/.test(b.tgl || '')) P.push('Isi tanggal.');
    const cek = (r, K, di) => K.forEach(([k, n]) => { const x = angka(r[k]); if (x !== '' && (Number.isNaN(x) || x < 0)) P.push(di + ': ' + n + ' harus angka.'); });
    b.baris.forEach((r, i) => { cek(r, [['hk', 'HK'], ['luas', 'Luas area'], ['plan', 'Rencana'], ['wo', 'Luas WO'], ['hi', 'HI'], ['shi', 'SHI']], 'Pekerjaan ' + (i + 1)); if (!r.batal && !ada(r.hk) && !ada(r.hi)) P.push('Pekerjaan ' + (i + 1) + ': isi HK atau HI.'); if (!r.desc && !r.ket) P.push('Pekerjaan ' + (i + 1) + ': isi pekerjaan atau keterangan.'); });
    (b.bahan || []).forEach((r, i) => cek(r, [['hi', 'Qty HI'], ['shi', 'Qty SHI']], 'Material ' + (i + 1)));
    if (!b.baris.length) P.push('Tambahkan minimal satu pekerjaan.'); return P;
  }
  const api = { angka, n0, ada, bulat, jumlah, bagi, kn, plus, pekan, rentang, hariDi, tglID, hkBkm, rekap, persen, ketBatal, analisa, rincian, periksa };
  if (typeof module === 'object' && module.exports) module.exports = api; else g.GPARekapInti = api;
})(typeof window === 'undefined' ? globalThis : window);
