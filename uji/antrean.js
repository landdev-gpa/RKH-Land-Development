/* Antrean kirim LD GPA. P2H dan timesheet yang diisi tanpa sinyal disimpan di HP (IndexedDB), lalu dikirim saat sinyal ada. */
(() => {
'use strict';
const NAMA = window.__uji ? 'gpa_antre_uji' : 'gpa_antre', daftar = [];
let db = null;
const janji = r => new Promise((ya, tidak) => { r.onsuccess = () => ya(r.result); r.onerror = () => tidak(r.error); });
const siap = (async () => {
  const r = indexedDB.open(NAMA, 1); r.onupgradeneeded = () => r.result.createObjectStore('antre', { keyPath: 'id' });
  db = await janji(r); daftar.push(...await janji(db.transaction('antre').objectStore('antre').getAll())); daftar.sort((a, b) => a.pada - b.pada);
})().catch(() => { db = null; });
// Baru dianggap tersimpan setelah transaksinya selesai ditulis ke memori HP.
const tulis = fn => new Promise((ya, tidak) => { if (!db) return tidak(new Error('Memori HP tidak bisa dipakai. Jangan tutup halaman, lalu kirim lagi saat ada sinyal.')); const t = db.transaction('antre', 'readwrite'); fn(t.objectStore('antre')); t.oncomplete = () => ya(); t.onerror = t.onabort = () => tidak(new Error('Memori HP penuh. Jangan tutup halaman, lalu kirim lagi saat ada sinyal.')); });
// Hanya satu halaman yang mengirim pada satu waktu, supaya tidak dobel.
let sibuk = false;
const sendiri = async fn => {
  if (sibuk) return; sibuk = true;
  try { if (navigator.locks) await navigator.locks.request(NAMA, { ifAvailable: true }, k => k ? fn() : undefined); else await fn(); } finally { sibuk = false; }
};
window.GPAAntre = {
  siap, daftar, sendiri,
  async simpan(x) { await siap; await tulis(s => s.put(x)); const i = daftar.findIndex(y => y.id === x.id); if (i < 0) daftar.push(x); else daftar[i] = x; },
  async hapus(id) { await siap; await tulis(s => s.delete(id)); const i = daftar.findIndex(y => y.id === id); if (i >= 0) daftar.splice(i, 1); },
  // Halaman lain mungkin sudah mengirim sebagian, jadi baca ulang dari memori HP.
  async segar() { await siap; if (!db) return; const L = await janji(db.transaction('antre').objectStore('antre').getAll()); daftar.splice(0, daftar.length, ...L.sort((a, b) => a.pada - b.pada)); }
};
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
