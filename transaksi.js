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
      const result = await send(url, { ...q, tx }, signal);
      if (!result.pending && result.kode !== 'galat' && result.kode !== 'sibuk') keep(key, null);
      return result;
    } finally { active.delete(tx); }
  };
})();
