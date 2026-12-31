/* Pendaftaran asisten saja. Daftar email dan keputusan akses tetap di server LD. */
window.DaftarLD = (() => {
  'use strict';
  const mulai = '2027-01-01';
  const aktif = () => new Date(Date.now() + 9 * 3600000).toISOString().slice(0,10) >= mulai;
  const nomor = () => new URLSearchParams(location.search).get('ld') || '';
  const pesan = 'Mulai 1 Januari 2027 WIT, semua asisten wajib daftar ulang meski sudah memiliki kode.';
  function pasang({nama, peran, muat, ringkas, tombol}) {
    if (!document.getElementById('ld-daftar-gaya')) {
      const gaya=document.createElement('style'); gaya.id='ld-daftar-gaya';
      gaya.textContent='.ld-daftar[hidden],.ld-daftar [hidden],.ld-lama[hidden]{display:none!important}.ld-daftar{margin:10px 0 16px}.ld-daftar small{display:block;font-size:13px;line-height:1.45}.ld-daftar label{display:block}.ld-daftar .redup{font-size:14px;margin:0 0 12px;padding:10px 12px;border-left:3px solid #41956a;background:rgba(80,164,112,.09)}';
      document.head.append(gaya);
    }
    const lama = nama.closest('label') || nama;
    lama.classList.add('ld-lama');
    const kolom = document.createElement('div');
    kolom.className = 'ld-daftar';
    kolom.hidden = true;
    kolom.innerHTML = '<p class="redup"></p><label>Nama asisten<select required><option value="">Pilih nama Anda</option></select></label>' +
      '<label>Email Request BBM<input type="email" autocomplete="email" autocapitalize="none" spellcheck="false" required maxlength="100" placeholder="Email kerja Anda"></label>' +
      '<small>Gunakan email dari admin LD. Jangan masukkan kata sandi Distribusi BBM.</small>' +
      '<p role="status" hidden></p><button type="button" hidden>Muat ulang daftar</button>';
    kolom.querySelector('p').textContent = pesan;
    const pilih = kolom.querySelector('select'), email = kolom.querySelector('input');
    const info = kolom.querySelector('[role=status]'), coba = kolom.querySelector('button');
    for (const f of [pilih,email]) f.style.cssText='display:block;width:100%;min-height:44px;margin:5px 0 12px;box-sizing:border-box;font-size:16px';
    const baris = lama === nama ? nama.previousElementSibling : null;
    lama.after(kolom);
    const kotak = nama.closest('details'), awal = ringkas?.textContent, teks = tombol?.textContent;
    let isi = [], sibuk = false;
    const berlaku = () => aktif() && (!peran || peran.value === 'Asisten');
    async function ambil() {
      if (sibuk || isi.length || !berlaku()) return;
      sibuk = true;
      pilih.disabled = true; info.hidden = false; info.textContent = 'Memuat nama asisten…'; coba.hidden = true;
      try {
        const d = await muat();
        if (d?.mulai !== mulai || !Array.isArray(d.nama) || !d.nama.length) throw Error();
        isi = d.nama;
        pilih.replaceChildren(new Option('Pilih nama Anda',''), ...isi.map(o => new Option(o.nama,o.id)));
        if (isi.some(o => o.id === nomor())) pilih.value = nomor();
        info.hidden = true;
      } catch {
        info.textContent = 'Daftar resmi belum dapat dimuat. Coba lagi atau hubungi pengelola LD.';
        coba.hidden = false;
      } finally {
        sibuk=false; pilih.disabled=!berlaku() || !isi.length;
      }
    }
    function render() {
      const wajib = berlaku();
      if (!wajib && kolom.hidden) return;
      kolom.hidden = !wajib; nama.disabled = wajib; lama.hidden = wajib;
      if (baris?.htmlFor === nama.id) baris.hidden = wajib;
      email.disabled = !wajib; pilih.disabled = !wajib || !isi.length;
      if (ringkas) ringkas.textContent = wajib ? 'Daftar ulang asisten LD' : awal;
      if (tombol) {
        tombol.dataset.judulLD = wajib ? 'Daftar ulang' : teks;
        if (!tombol.disabled) tombol.textContent = tombol.dataset.judulLD;
      }
      if (wajib && (!kotak || kotak.open)) ambil();
    }
    // Terapkan pergantian hari juga pada formulir yang sudah terbuka.
    coba.onclick = ambil;
    kotak?.addEventListener('toggle',render);
    peran?.addEventListener('change',render);
    email.disabled = pilih.disabled = true;
    const tick = () => {
      if (!nama.isConnected) return;
      render();
      if (!aktif()) setTimeout(tick, Math.min(60000, Math.max(100,Date.parse(mulai+'T00:00:00+09:00')-Date.now())));
    };
    tick();
    if (kotak && lewatTautan() && !kotak.dataset.terdaftar) { kotak.open = true; render(); }
    return () => {
      if (!berlaku()) return null;
      render();
      const orang = isi.find(o => o.id === pilih.value);
      if (!orang) { pilih.focus(); throw Error('Pilih nama asisten dari daftar resmi LD.'); }
      if (!email.value.trim() || !email.checkValidity()) { email.focus(); throw Error('Isi email Request BBM Anda.'); }
      return {idLD:orang.id, nama:orang.nama, email:email.value.trim().toLowerCase(), peran:'Asisten'};
    };
  }
  const lewatTautan = () => aktif() && (!!nomor() || location.hash === '#daftar-ld' || location.hash === '#bbm-daftar');
  return {aktif, pesan, pasang, tautan:lewatTautan};
})();
