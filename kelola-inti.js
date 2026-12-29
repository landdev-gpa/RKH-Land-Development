/* Aturan modul Kelola LD: workshop, servis, suku cadang, BAST, permintaan barang, biaya, riwayat.
   Berkas yang sama dipakai server Apps Script dan mode contoh di browser, supaya perilakunya tidak pernah berbeda. */
var KelolaInti = (function () {
  'use strict';
  var TAB = {
    Tiket: ['id', 'nomor', 'tanggal', 'unit', 'keluhan', 'prioritas', 'status', 'sumber', 'hm', 'teknisi', 'mulai', 'selesai', 'pekerjaan', 'cekOleh', 'cekPada', 'fotoSebelum', 'fotoSesudah', 'dibuat', 'oleh', 'versi', 'jamRusak', 'jenis', 'lokasi'],
    Servis: ['id', 'unit', 'nama', 'interval', 'hmTerakhir', 'tglTerakhir', 'aktif', 'catatan', 'dibuat', 'oleh', 'versi'],
    HM: ['id', 'hm', 'tanggal'],
    Part: ['id', 'kode', 'nama', 'satuan', 'stok', 'minimum', 'harga', 'lokasi', 'aktif', 'dibuat', 'oleh', 'versi'],
    Gerak: ['id', 'tanggal', 'part', 'kode', 'nama', 'jenis', 'jumlah', 'harga', 'unit', 'tiket', 'ket', 'dibuat', 'oleh'],
    BAST: ['id', 'nomor', 'tanggal', 'pihak1', 'jabatan1', 'pihak2', 'jabatan2', 'mengetahui', 'barang', 'catatan', 'status', 'tglKembali', 'dibuat', 'oleh', 'versi'],
    PR: ['id', 'nomor', 'tanggal', 'judul', 'jenis', 'barang', 'catatan', 'status', 'jejak', 'dibuat', 'oleh', 'versi'],
    Atur: ['id', 'nilai'],
    Riwayat: ['waktu', 'oleh', 'peran', 'aksi', 'tabel', 'data', 'kolom', 'lama', 'baru']
  };
  var STAF = ['Admin', 'Kepala', 'Asisten', 'KTU', 'Manager'], ISI = ['Admin', 'Kepala', 'Asisten', 'Mandor'], URUS = ['Admin', 'Kepala', 'Asisten', 'KTU'], INDUK = ['Admin', 'Kepala'], LAPOR = ISI.concat('Operator');
  var JENIS = ['Mesin', 'Hidrolik', 'Kelistrikan', 'Transmisi atau PTO', 'Ban atau roda', 'Rem atau kemudi', 'Implement', 'Lainnya'];
  var TAHAP = { 'Menunggu Askep': ['Kepala', 'Menunggu KTU'], 'Menunggu KTU': ['KTU', 'Menunggu Manager'], 'Menunggu Manager': ['Manager', 'Disetujui'] };
  var BAWAAN = { batasTinggi: 4, batasSedang: 24, batasRendah: 72, ingatServis: 10, hargaBBM: '', upahHK: '', email: '' };
  var ROMAWI = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
  function salah(t) { var e = new Error(t); e.isian = true; throw e; }
  function teks(v, nama, min, maks) { v = String(v === undefined || v === null ? '' : v).replace(/\s+/g, ' ').trim(); if (v.length < (min || 0)) salah('Isi ' + nama + '.'); if (v.length > (maks || 300)) salah(nama.charAt(0).toUpperCase() + nama.slice(1) + ' terlalu panjang.'); return v; }
  function angka(v, nama, boleh0, kosong) {
    var s = String(v === undefined || v === null ? '' : v).trim(); if (!s && kosong) return '';
    if (typeof v !== 'number') { if (/,/.test(s)) s = s.replace(/\./g, '').replace(',', '.'); else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, ''); }
    var n = Number(s); if (!s || !isFinite(n) || n < 0 || (!boleh0 && !n)) salah('Isi ' + nama + ' dengan angka yang benar.'); return Math.round(n * 100) / 100;
  }
  function tgl(v, nama) { v = String(v || ''); if (!/^\d{4}-\d{2}-\d{2}$/.test(v) || isNaN(Date.parse(v))) salah('Isi ' + nama + '.'); return v; }
  function waktu(v, kini, wajib) { v = String(v || '').replace('T', ' ').slice(0, 16); if (!v && !wajib) return kini; if (!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(v)) salah('Isi tanggal dan jam breakdown.'); if (v > kini) salah('Jam breakdown tidak boleh lewat dari sekarang.'); if (v < mundur(kini.slice(0, 10), 7)) salah('Jam breakdown paling lama 7 hari yang lalu.'); return v; }
  function urai(v) { try { return JSON.parse(v) || []; } catch (e) { return []; } }

  function buat(db, saya, kini) { // kini: 'yyyy-MM-dd HH:mm' waktu WIT
    var hari = kini.slice(0, 10), log = [];
    function izin(L) { if (L.indexOf(saya.peran) < 0) salah('Akun ' + saya.jabatan + ' tidak boleh melakukan ini.'); }
    function cari(tab, id, nama) { var a = db.semua(tab).filter(function (x) { return String(x.id) === String(id); })[0]; if (!a) salah((nama || 'Data') + ' tidak ditemukan. Muat ulang halaman.'); return a; }
    function cocok(a, versi) { if (Number(a.versi) !== Number(versi)) salah('Data ini baru saja diubah orang lain. Muat ulang, lalu periksa lagi.'); }
    function catat(aksi, tab, id, kolom, lama, baru) { log.push({ waktu: kini, oleh: saya.nama, peran: saya.jabatan, aksi: aksi, tabel: tab, data: id, kolom: kolom, lama: lama, baru: baru }); }
    function ringkas(v) { v = String(v === undefined || v === null ? '' : v); return v.length > 400 ? v.slice(0, 400) + '…' : v; }
    function baru(tab, o, nama) { o.dibuat = kini; o.oleh = saya.nama; if (TAB[tab].indexOf('versi') >= 0) o.versi = 1; db.tulis(tab, o); catat('Dibuat', tab, o.nomor || o.kode || o.unit || o.id, '', '', nama); return o; }
    function ubah(tab, a, U, aksi) { var ada = false; Object.keys(U).forEach(function (k) { if (String(a[k] === undefined ? '' : a[k]) !== String(U[k])) { catat(aksi || 'Diubah', tab, a.nomor || a.kode || a.unit || a.id, k, ringkas(a[k]), ringkas(U[k])); a[k] = U[k]; ada = true; } }); if (ada) { if ('versi' in a) a.versi = Number(a.versi || 0) + 1; db.tulis(tab, a); } return a; }
    // Kunci dari HP mencegah data tersimpan dua kali saat sinyal putus.
    function kunci(tab, k) { k = String(k || ''); if (!/^[a-z0-9]{8,40}$/i.test(k)) salah('Kunci data tidak sah. Muat ulang halaman.'); return { id: k, ada: db.semua(tab).filter(function (x) { return x.id === k; })[0] }; }
    function nomor(tab, jenis) { var th = hari.slice(0, 4), n = 0; db.semua(tab).forEach(function (x) { if (String(x.nomor).slice(-4) === th) n = Math.max(n, parseInt(x.nomor, 10) || 0); }); return ('00' + (n + 1)).slice(-3) + '/' + jenis + '/LD-GPA/' + ROMAWI[+hari.slice(5, 7) - 1] + '/' + th; }
    function barang(L, harga) { if (!Array.isArray(L) || !L.length) salah('Isi minimal satu barang.'); if (L.length > 30) salah('Barang paling banyak 30 baris.'); return JSON.stringify(L.map(function (b, i) { var o = { nama: teks(b.nama, 'nama barang baris ' + (i + 1), 2, 120), jumlah: angka(b.jumlah, 'jumlah baris ' + (i + 1)), satuan: teks(b.satuan, 'satuan baris ' + (i + 1), 1, 20), ket: teks(b.ket, 'keterangan', 0, 120) }; if (harga) { o.harga = angka(b.harga, 'harga', true, true); if (b.part) o.part = cari('Part', b.part, 'Suku cadang').id; } return o; })); }
    function atur() { var o = {}; Object.keys(BAWAAN).forEach(function (k) { o[k] = BAWAAN[k]; }); db.semua('Atur').forEach(function (x) { if (x.id in o) o[x.id] = x.nilai; }); return o; }
    function gerak(id, p, jenis, jumlah, d) {
      var stok = Math.round(((Number(p.stok) || 0) + (jenis === 'Masuk' ? jumlah : -jumlah)) * 100) / 100; if (stok < 0) salah('Stok ' + p.nama + ' hanya ' + p.stok + ' ' + p.satuan + '.');
      db.tulis('Gerak', { id: id, tanggal: hari, part: p.id, kode: p.kode, nama: p.nama, jenis: jenis, jumlah: jumlah, harga: Number(p.harga) || 0, unit: d.unit || '', tiket: d.tiket || '', ket: d.ket || '', dibuat: kini, oleh: saya.nama });
      ubah('Part', p, { stok: stok }, jenis === 'Masuk' ? 'Barang masuk' : 'Barang keluar'); return p;
    }
    var A = {
      breakdown: function () { izin(STAF.concat('Mandor', 'Operator')); return { kini: kini, baris: db.semua('Tiket').filter(function (x) { return x.status !== 'Selesai' && (saya.peran !== 'Operator' || x.oleh === saya.nama); }).map(function (x) { return { id: x.id, nomor: x.nomor, unit: x.unit, keluhan: x.keluhan, jenis: x.jenis, lokasi: x.lokasi, prioritas: x.prioritas, status: x.status, jamRusak: x.jamRusak || x.dibuat, oleh: x.oleh }; }) }; },
      muat: function () {
        if (saya.peran === 'Operator') { var b = atur(); return { hari: hari, kini: kini, atur: { batasTinggi: b.batasTinggi, batasSedang: b.batasSedang, batasRendah: b.batasRendah, ingatServis: b.ingatServis }, Tiket: db.semua('Tiket').filter(function (x) { return x.oleh === saya.nama && String(x.dibuat) >= mundur(hari, 90); }), HM: db.semua('HM'), Servis: [], Part: [], Gerak: [], BAST: [], PR: [] }; }
        izin(STAF.concat('Mandor')); var uang = STAF.indexOf(saya.peran) >= 0, d = { hari: hari, kini: kini, atur: atur() };
        ['Tiket', 'Servis', 'HM', 'Part', 'Gerak', 'BAST', 'PR'].forEach(function (t) { d[t] = db.semua(t); });
        d.Tiket = d.Tiket.filter(function (x) { return x.status !== 'Selesai' || String(x.cekPada).slice(0, 10) >= mundur(hari, 90); });
        d.Gerak = d.Gerak.filter(function (x) { return String(x.tanggal) >= mundur(hari, 93); });
        if (!uang) { d.BAST = []; d.PR = []; d.Part = d.Part.map(function (x) { var o = {}; TAB.Part.forEach(function (k) { o[k] = k === 'harga' ? '' : x[k]; }); return o; }); d.Gerak = []; d.atur = { batasTinggi: d.atur.batasTinggi, batasSedang: d.atur.batasSedang, batasRendah: d.atur.batasRendah, ingatServis: d.atur.ingatServis }; }
        if (INDUK.indexOf(saya.peran) < 0) delete d.atur.email; return d;
      },
      riwayat: function (q) { izin(STAF); var c = String(q.cari || '').toLowerCase(), L = db.semua('Riwayat').filter(function (x) { return (!q.tabel || x.tabel === q.tabel) && (!c || [x.oleh, x.data, x.kolom, x.lama, x.baru, x.aksi].join(' ').toLowerCase().indexOf(c) >= 0); }); return { jumlah: L.length, baris: L.slice(-300).reverse() }; },
      buatTiket: function (q) {
        izin(LAPOR); var k = kunci('Tiket', q.kunci); if (k.ada) return k.ada; if (saya.peran === 'Operator' && !q.foto) salah('Ambil foto kerusakannya dulu.'); if (['Tinggi', 'Sedang', 'Rendah'].indexOf(q.prioritas) < 0) salah('Pilih prioritas.');
        return baru('Tiket', { id: k.id, nomor: nomor('Tiket', 'WS'), tanggal: hari, unit: teks(q.unit, 'unit', 2, 40).toUpperCase(), keluhan: teks(q.keluhan, 'kerusakan', 5, 500), prioritas: q.prioritas, status: 'Baru', sumber: teks(q.sumber, 'sumber', 0, 60) || 'Laporan langsung', hm: angka(q.hm, 'HM', true, true), teknisi: '', mulai: '', selesai: '', pekerjaan: '', cekOleh: '', cekPada: '', fotoSebelum: teks(q.foto, 'foto', 0, 80), fotoSesudah: '', jamRusak: waktu(q.jamRusak, kini, saya.peran === 'Operator'), jenis: JENIS.indexOf(q.jenis) < 0 ? '' : q.jenis, lokasi: teks(q.lokasi, 'lokasi', 0, 80) }, q.keluhan);
      },
      majuTiket: function (q) {
        izin(ISI); var a = cari('Tiket', q.id, 'Tiket'); cocok(a, q.versi); var s = a.status;
        if (q.ke === 'Dikerjakan' && (s === 'Baru' || s === 'Menunggu part')) return ubah('Tiket', a, { status: 'Dikerjakan', teknisi: teks(q.teknisi || a.teknisi, 'nama teknisi', 3, 60), mulai: a.mulai || kini });
        if (q.ke === 'Menunggu part' && s === 'Dikerjakan') return ubah('Tiket', a, { status: 'Menunggu part', pekerjaan: teks(q.pekerjaan, 'part yang ditunggu', 3, 500) });
        if (q.ke === 'Cek ulang' && s === 'Dikerjakan') { if (!q.foto) salah('Ambil foto sesudah perbaikan.'); return ubah('Tiket', a, { status: 'Cek ulang', pekerjaan: teks(q.pekerjaan, 'pekerjaan yang dilakukan', 5, 500), fotoSesudah: teks(q.foto, 'foto', 1, 80), selesai: kini }); }
        if (q.ke === 'Dikerjakan' && s === 'Cek ulang') return ubah('Tiket', a, { status: 'Dikerjakan', selesai: '', pekerjaan: a.pekerjaan + ' | Dikembalikan: ' + teks(q.alasan, 'alasan dikembalikan', 5, 200) });
        if (q.ke === 'Selesai' && s === 'Cek ulang') { if (q.dicoba !== true) salah('Centang bahwa unit sudah dicoba dan berfungsi normal.'); return ubah('Tiket', a, { status: 'Selesai', cekOleh: saya.nama, cekPada: kini }); }
        salah('Tahap tiket ini sudah berubah. Muat ulang halaman.');
      },
      simpanServis: function (q) {
        izin(['Admin', 'Kepala', 'Asisten']); var nama = teks(q.nama, 'nama servis', 3, 80), iv = angka(q.interval, 'jarak servis'), hm = angka(q.hmTerakhir, 'HM servis terakhir', true), t = tgl(q.tglTerakhir, 'tanggal servis terakhir'); if (t > hari) salah('Tanggal servis terakhir tidak boleh setelah hari ini.');
        if (q.id) { var a = cari('Servis', q.id, 'Jadwal'); cocok(a, q.versi); return ubah('Servis', a, { nama: nama, interval: iv, hmTerakhir: hm, tglTerakhir: t, catatan: teks(q.catatan, 'catatan', 0, 300), aktif: q.aktif === false ? 'Tidak' : 'Ya' }); }
        var k = kunci('Servis', q.kunci); if (k.ada) return k.ada; var u = teks(q.unit, 'unit', 2, 40).toUpperCase(); if (db.semua('Servis').some(function (x) { return x.unit === u && String(x.nama).toLowerCase() === nama.toLowerCase() && x.aktif !== 'Tidak'; })) salah(nama + ' untuk ' + u + ' sudah ada.');
        return baru('Servis', { id: k.id, unit: u, nama: nama, interval: iv, hmTerakhir: hm, tglTerakhir: t, aktif: 'Ya', catatan: teks(q.catatan, 'catatan', 0, 300) }, nama + ' setiap ' + iv);
      },
      catatServis: function (q) { izin(ISI); var a = cari('Servis', q.id, 'Jadwal'); cocok(a, q.versi); var hm = angka(q.hm, 'HM saat servis', true), t = tgl(q.tanggal, 'tanggal servis'); if (hm < Number(a.hmTerakhir)) salah('HM lebih kecil dari servis sebelumnya, ' + a.hmTerakhir + '.'); if (t > hari) salah('Tanggal servis tidak boleh setelah hari ini.'); return ubah('Servis', a, { hmTerakhir: hm, tglTerakhir: t, catatan: teks(q.catatan, 'catatan', 0, 300) }, 'Servis selesai'); },
      sinkronHM: function (q) { izin(STAF.concat('Mandor')); var H = {}, n = 0; db.semua('HM').forEach(function (x) { H[x.id] = x; }); (Array.isArray(q.hm) ? q.hm : []).slice(0, 400).forEach(function (x) { var u = String(x[0] || '').toUpperCase().slice(0, 40), v = Number(x[1]), t = String(x[2] || ''); if (!u || !(v > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(t) || t > hari) return; var a = H[u]; if (!a || t > String(a.tanggal) || (t === String(a.tanggal) && v > Number(a.hm))) { H[u] = { id: u, hm: v, tanggal: t }; db.tulis('HM', H[u]); n++; } }); return { diperbarui: n }; },
      simpanPart: function (q) {
        izin(['Admin', 'Kepala', 'Asisten']); var o = { kode: teks(q.kode, 'kode part', 1, 40).toUpperCase(), nama: teks(q.nama, 'nama part', 2, 120), satuan: teks(q.satuan, 'satuan', 1, 20), minimum: angka(q.minimum, 'stok minimum', true), harga: angka(q.harga, 'harga', true, true), lokasi: teks(q.lokasi, 'lokasi', 0, 80) };
        if (db.semua('Part').some(function (x) { return x.kode === o.kode && x.id !== q.id; })) salah('Kode ' + o.kode + ' sudah dipakai.');
        if (q.id) { var a = cari('Part', q.id, 'Suku cadang'); cocok(a, q.versi); return ubah('Part', a, o); }
        var k = kunci('Part', q.kunci); if (k.ada) return k.ada; o.id = k.id; o.stok = 0; o.aktif = 'Ya'; var awal = angka(q.stok || 0, 'stok awal', true); baru('Part', o, o.nama); if (awal) gerak(k.id + 'awal', o, 'Masuk', awal, { ket: 'Stok awal' }); return o;
      },
      gerakPart: function (q) { izin(ISI); var k = kunci('Gerak', q.kunci); if (k.ada) return k.ada; if (q.jenis !== 'Masuk' && q.jenis !== 'Keluar') salah('Pilih masuk atau keluar.'); if (q.jenis === 'Masuk') izin(['Admin', 'Kepala', 'Asisten']); var p = cari('Part', q.part, 'Suku cadang'), t = q.tiket ? cari('Tiket', q.tiket, 'Tiket') : null, u = t ? t.unit : teks(q.unit, 'unit', q.jenis === 'Keluar' ? 2 : 0, 40).toUpperCase(); return gerak(k.id, p, q.jenis, angka(q.jumlah, 'jumlah'), { unit: u, tiket: t ? t.nomor : '', ket: teks(q.ket, 'keterangan', 0, 200) }); },
      buatBAST: function (q) { izin(URUS); var k = kunci('BAST', q.kunci); if (k.ada) return k.ada; return baru('BAST', { id: k.id, nomor: nomor('BAST', 'BAST'), tanggal: tgl(q.tanggal, 'tanggal'), pihak1: teks(q.pihak1, 'nama yang menyerahkan', 3, 80), jabatan1: teks(q.jabatan1, 'jabatan yang menyerahkan', 2, 80), pihak2: teks(q.pihak2, 'nama penerima', 3, 80), jabatan2: teks(q.jabatan2, 'jabatan penerima', 2, 80), mengetahui: teks(q.mengetahui, 'yang mengetahui', 0, 80), barang: barang(q.barang), catatan: teks(q.catatan, 'catatan', 0, 500), status: 'Diserahkan', tglKembali: '' }, 'Diserahkan ke ' + q.pihak2); },
      kembaliBAST: function (q) { izin(URUS); var a = cari('BAST', q.id, 'BAST'); cocok(a, q.versi); if (a.status !== 'Diserahkan') salah('Barang ini sudah dikembalikan.'); return ubah('BAST', a, { status: 'Dikembalikan', tglKembali: hari }); },
      buatPR: function (q) { izin(URUS); var k = kunci('PR', q.kunci); if (k.ada) return k.ada; if (['Biasa', 'Mendesak'].indexOf(q.jenis) < 0) salah('Pilih jenis permintaan.'); return baru('PR', { id: k.id, nomor: nomor('PR', 'PR'), tanggal: hari, judul: teks(q.judul, 'keperluan', 5, 120), jenis: q.jenis, barang: barang(q.barang, true), catatan: teks(q.catatan, 'catatan', 0, 500), status: 'Menunggu Askep', jejak: JSON.stringify([{ o: saya.nama, j: saya.jabatan, a: 'Mengajukan', p: kini }]) }, q.judul); },
      putusPR: function (q) { var a = cari('PR', q.id, 'Permintaan'); cocok(a, q.versi); var t = TAHAP[a.status]; if (!t) salah('Permintaan ini sudah ' + a.status.toLowerCase() + '.'); izin([t[0]]); var J = urai(a.jejak), ya = q.setuju === true, al = teks(q.alasan, 'alasan penolakan', ya ? 0 : 5, 200); J.push({ o: saya.nama, j: saya.jabatan, a: ya ? 'Menyetujui' : 'Menolak', p: kini, k: al }); return ubah('PR', a, { status: ya ? t[1] : 'Ditolak', jejak: JSON.stringify(J) }, ya ? 'Disetujui' : 'Ditolak'); },
      terimaPR: function (q) { izin(URUS); var a = cari('PR', q.id, 'Permintaan'); cocok(a, q.versi); if (a.status !== 'Disetujui') salah('Hanya permintaan yang disetujui Manager yang bisa diterima.'); urai(a.barang).forEach(function (b, i) { if (b.part) gerak(a.id + 'b' + i, cari('Part', b.part, 'Suku cadang'), 'Masuk', Number(b.jumlah), { ket: a.nomor }); }); var J = urai(a.jejak); J.push({ o: saya.nama, j: saya.jabatan, a: 'Menerima barang', p: kini }); return ubah('PR', a, { status: 'Diterima', jejak: JSON.stringify(J) }, 'Barang diterima'); },
      simpanAtur: function (q) { izin(INDUK); var L = atur(); Object.keys(BAWAAN).forEach(function (k) { if (!(k in q)) return; var v = k === 'email' ? teks(q[k], 'email', 0, 400).replace(/\s/g, '') : angka(q[k], k, false, k === 'hargaBBM' || k === 'upahHK'); if (k === 'email' && v && !v.split(',').every(function (e) { return /^[^@,;]+@[^@,;]+\.[a-z]{2,}$/i.test(e); })) salah('Periksa penulisan email. Pisahkan dengan koma.'); if (String(L[k]) !== String(v)) { catat('Diubah', 'Atur', 'Pengaturan', k, L[k], v); db.tulis('Atur', { id: k, nilai: v }); } }); return atur(); }
    };
    return { jalan: function (aksi, data) { if (!Object.prototype.hasOwnProperty.call(A, aksi)) salah('Perintah tidak dikenal.'); var r = A[aksi](data || {}); if (log.length) db.catat(log); return r; } };
  }
  function mundur(t, n) { var d = new Date(t + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); }
  function jamLewat(a, b) { return (Date.parse(b.replace(' ', 'T') + 'Z') - Date.parse(a.replace(' ', 'T') + 'Z')) / 36e5; }
  // Daftar yang perlu diputuskan. Dipakai kotak keputusan dan email pagi.
  function sisaServis(s, hm, at) { if (!hm) return { k: '', t: 'HM belum ada' }; var r = Math.round((Number(s.hmTerakhir) + Number(s.interval) - Number(hm.hm)) * 10) / 10; return { r: r, k: r <= 0 ? 'm' : r <= Number(s.interval) * Number(at.ingatServis) / 100 ? 'k' : 'ok' }; }
  function putusan(d, peran) {
    var L = [], H = {}; d.HM.forEach(function (x) { H[x.id] = x; });
    d.Tiket.forEach(function (x) { if (x.status === 'Selesai') return; var j = jamLewat(x.dibuat, d.kini), b = Number(d.atur['batas' + x.prioritas]), lewat = j > b; if (x.status === 'Cek ulang') L.push({ h: 'workshop', k: 'k', j: x.unit + ' siap dicek ulang', d: x.nomor + ', dikerjakan ' + x.teknisi, id: x.id }); else if (x.status === 'Baru' || lewat) L.push({ h: 'workshop', k: lewat || x.prioritas === 'Tinggi' ? 'm' : 'k', j: x.unit + (x.status === 'Baru' ? ' belum ditangani' : ' belum selesai'), d: x.keluhan + ', breakdown pukul ' + String(x.jamRusak || x.dibuat).slice(11, 16).replace(':', '.') + (lewat ? '. Lewat batas ' + b + ' jam' : ''), id: x.id }); });
    d.Servis.forEach(function (s) { if (s.aktif === 'Tidak') return; var z = sisaServis(s, H[s.unit], d.atur); if (z.k === 'm' || z.k === 'k') L.push({ h: 'servis', k: z.k, j: s.unit + ', ' + s.nama, d: z.r <= 0 ? 'Lewat ' + String(-z.r).replace('.', ',') + ' HM' : 'Sisa ' + String(z.r).replace('.', ',') + ' HM', id: s.id }); });
    d.Part.forEach(function (p) { if (Number(p.minimum) > 0 && Number(p.stok) <= Number(p.minimum)) L.push({ h: 'part', k: Number(p.stok) > 0 ? 'k' : 'm', j: p.nama + (Number(p.stok) > 0 ? ' hampir habis' : ' habis'), d: 'Stok ' + String(p.stok).replace('.', ',') + ' ' + p.satuan + ', minimum ' + String(p.minimum).replace('.', ','), id: p.id }); });
    d.PR.forEach(function (p) { var t = TAHAP[p.status]; if (t && (!peran || t[0] === peran)) L.push({ h: 'pr', k: p.jenis === 'Mendesak' ? 'm' : 'k', j: 'Permintaan barang: ' + p.judul, d: p.nomor + ', ' + p.status.toLowerCase(), id: p.id }); });
    return L.sort(function (a, b) { return a.k === b.k ? 0 : a.k === 'm' ? -1 : 1; });
  }
  return { TAB: TAB, buat: buat, putusan: putusan, sisaServis: sisaServis, urai: urai, TAHAP: TAHAP, mundur: mundur, jamLewat: jamLewat, STAF: STAF, ISI: ISI, URUS: URUS, INDUK: INDUK, LAPOR: LAPOR, JENIS: JENIS, BAWAAN: BAWAAN };
})();
