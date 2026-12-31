/* Satu nomor per permintaan. Simpan sidik isi saja saat jawaban belum pasti. */
(function () {
  'use strict';
  const memory = new Map(), active = new Map();
  const reads = new Set(('cek masuk keluar baca bacaIntegrasiLD muat riwayat breakdown foto tugasSaya manualSaya dataMandor daftarP2H daftarSetuju daftarHasil monitoring histori bandingRKH tugasStaf laporanMandoran rekapSah daftarKomentar daftarSambungan sambunganSaya dataInduk warisan daftarAkses daftarSakit daftarPanduan daftarBBM pilihanBBM cekBBM tunggu ambilPanduan formP2H laporanSah lihatMasuk ambilSambungan dasborTamu').split(' '));
  function recall(k) {
    try { return sessionStorage.getItem(k) || memory.get(k); } catch { return memory.get(k); }
  }
  function keep(k, id) {
    if (id) memory.set(k, id); else memory.delete(k);
    try { if (id) sessionStorage.setItem(k, id); else sessionStorage.removeItem(k); } catch {}
  }
  function send(url, q, signal) {
    return fetch(url, { method: 'POST', body: JSON.stringify(q), cache: 'no-store', signal }).then(r => r.json());
  }
  async function check(url, q, tx) {
    const unknown = { ok:false, pending:true, kode:'sibuk', pesan:'Status simpan belum diketahui. Periksa riwayat sebelum mengirim ulang.' };
    if (q.aksi === 'daftar' || (!q.kode && !q.token) || navigator.onLine === false) return unknown;
    const check = new AbortController(), timeout = setTimeout(() => check.abort(), 10000);
    try {
      // Separate read-only action, safe even if a previous server version is still running.
      const result = await send(url, { aksi:'cekTransaksi', transaksi:q.aksi, tx, token:q.token, kode:q.kode }, check.signal);
      if (result?.ref || (result?.ok && result?.data?.saya && q.kode)) return result;
      return unknown;
    } catch { return unknown; }
    finally { clearTimeout(timeout); }
  }
  window.nomorLD = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2,'0')).join('');
  window.kirimLD = async function (url, q, signal) {
    if (reads.has(q.aksi)) return send(url, q, signal);
    const { kode, token, hash, lalu, ...body } = q;
    const bytes = new TextEncoder().encode(JSON.stringify([url, body]));
    const key = 'ld-tx-' + Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), b => b.toString(16).padStart(2,'0')).join('');
    const tx = q.tx || recall(key) || window.nomorLD();
    keep(key, tx);
    if (active.has(tx)) return { ok: false, kode:'sibuk', pesan:'Permintaan ini sedang diproses.' };
    active.set(tx, true);
    try {
      let result;
      try { result = await send(url, { ...q, tx }, signal); }
      catch { result = await check(url, q, tx); }
      if (typeof result?.ok !== 'boolean' || result.kode === 'galat') result = await check(url, q, tx);
      if (!result.pending && result.kode !== 'galat' && result.kode !== 'sibuk') keep(key, null);
      return result;
    } finally { active.delete(tx); }
  };
})();
