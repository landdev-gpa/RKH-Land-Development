/* Memberi tahu sejak mengetik bila konfirmasi kata sandi belum sama. Pemeriksaan saat kirim tetap di akses.js. */
(() => {
'use strict';
const a = document.getElementById('newPass'), b = document.getElementById('confirm'); if (!a || !b) return;
const k = document.createElement('p'); k.className = 'beda60'; k.setAttribute('role', 'status'); k.hidden = true; b.closest('.field').after(k);
const cek = () => { const s = !!b.value && (!a.value.startsWith(b.value) || b.value.length >= a.value.length && b.value !== a.value); k.hidden = !s; k.textContent = s ? (document.documentElement.lang === 'en' ? 'Passwords do not match yet.' : 'Konfirmasi kata sandi belum sama.') : ''; b.closest('.input').classList.toggle('beda', !!s); };
a.addEventListener('input', cek); b.addEventListener('input', cek);
})();
