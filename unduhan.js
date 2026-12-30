/* Alat unduh GPA: pilih tabel, pilih kolom, lalu simpan sebagai Excel atau CSV.
   Pakai: GPAUnduh.buka({ judul, berkas, info: [[nama, nilai]], tabel: [{ nama, kolom: [..], baris: [[..]], pilih, tersembunyi: [..] }] }) */
window.GPAUnduh = (() => {
  const DASAR = (document.currentScript ? document.currentScript.src : location.href).replace(/[^/]*$/, ''), muatB = () => window.GPABerkas ? Promise.resolve() : new Promise((ya, tidak) => document.head.append(buat('script', { src: DASAR + 'berkas.js?v=3', onload: ya, onerror: () => tidak(new Error('Pembuat berkas gagal dimuat. Periksa koneksi, lalu coba lagi.')) })));
  const angkaT = v => typeof v === 'number' ? v.toLocaleString('id-ID', { maximumFractionDigits: 2 }) : String(nilai(v)), netral = (o, S) => S.map(t => ({ rkh:!!o.rekap, rekap:o.rekap&&t.kolom.length===o.tabel[0].kolom.length?o.rekap:null, judul: o.judul + (S.length > 1 ? ' · ' + t.nama : ''), info: (o.info || []).filter(x => x[1]).map(x => x[0] + ': ' + x[1]), kolom: t.kolom.map((k, j) => ({ n: k, r: t.baris.length > 0 && t.baris.every(b => typeof b[j] === 'number' || nilai(b[j]) === '') && t.baris.some(b => typeof b[j] === 'number') })), baris: t.baris.map((b, i) => ({ no: i + 1, b: b.map(angkaT) })), lanskap: t.kolom.length > 6 }));
  const CSS = `.gu{width:min(620px,100vw);max-width:100%;max-height:92vh;margin:auto;padding:0;border:0;border-radius:16px;background:#fff;color:#12291e;font:400 16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}.gu::backdrop{background:#0009}.gu *{box-sizing:border-box;letter-spacing:normal}.gu form{display:flex;flex-direction:column;max-height:92vh;margin:0}.gu header,.gu footer{padding:16px 18px;background:#fff;color:inherit;position:static;display:block;border:0;margin:0}.gu h2{font-size:21px;line-height:1.2;margin:0;color:inherit}.gu .is{overflow-y:auto;padding:0 18px;flex:1}.gu .tb{border:1px solid #cfdfd0;border-radius:12px;margin:0 0 10px;padding:4px 12px;display:block}.gu .kp{display:flex;align-items:center;gap:10px;min-height:48px;flex-wrap:nowrap}.gu label{display:flex;align-items:center;gap:10px;min-height:44px;font-size:16px;font-weight:400;margin:0;color:inherit;flex:1;cursor:pointer}.gu label b{font-weight:600}.gu small{color:#4d6356;font-size:14px;display:inline}.gu input[type=checkbox],.gu input[type=radio]{appearance:auto;-webkit-appearance:auto;width:22px;height:22px;min-height:0;margin:0;padding:0;flex:none;accent-color:#1b6b3e;box-shadow:none}.gu button{font:600 16px/1.2 system-ui,sans-serif;min-height:46px;padding:10px 14px;border-radius:10px;border:1px solid #b9cfbd;background:#fff;color:#12291e;cursor:pointer;width:auto}.gu .u{background:#1b6b3e;color:#fff;border-color:#1b6b3e}.gu .kl{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:0 12px;border-top:1px solid #dfe9df;padding:6px 0}.gu .kl[hidden]{display:none}.gu .kl div{grid-column:1/-1;display:flex;gap:8px;padding:6px 0}.gu .kl div button{min-height:40px;padding:6px 12px;font-size:15px}.gu .ak{display:flex;gap:10px;justify-content:flex-end;margin-top:12px}.gu .fm{display:flex;flex-wrap:wrap;gap:0 18px}.gu .fm label{flex:none}.gu .pesan{color:#a1261d;font-weight:600;min-height:22px;margin:6px 0 0}.gu :focus-visible{outline:3px solid #ffcf33;outline-offset:2px}`;
  const buat = (t, a, ...n) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a || {})) { if (k in e && k !== 'style') e[k] = v; else e.setAttribute(k, v); } e.append(...n.filter(x => x != null)); return e; };
  const ingat = { ada: k => { try { return localStorage.getItem('gpa-unduh-' + k) !== null; } catch (e) { return false; } }, baca: k => { try { return JSON.parse(localStorage.getItem('gpa-unduh-' + k)) || []; } catch (e) { return []; } }, tulis: (k, v) => { try { localStorage.setItem('gpa-unduh-' + k, JSON.stringify(v)); } catch (e) {} } };
  const simpan = (blob, nama) => { const u = URL.createObjectURL(blob), a = buat('a', { href: u, download: nama }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); };
  const muat = () => window.ExcelJS ? Promise.resolve() : new Promise((ya, tidak) => document.head.append(buat('script', { src: 'https://cdnjs.cloudflare.com/ajax/libs/exceljs/4.4.0/exceljs.min.js', onload: ya, onerror: () => tidak(new Error('Pembuat Excel gagal dimuat. Periksa koneksi, lalu coba lagi.')) })));
  const nilai = v => v === undefined || v === null ? '' : v;
  function excel(o, T) {
    const wb = new ExcelJS.Workbook(), HIJAU = 'FF12372A', garis = { style: 'thin', color: { argb: 'FFD5E2D6' } }; wb.creator = 'Land Development GPA'; wb.created = new Date();
    const dipakai = new Set();
    T.forEach(t => {
      let nm = t.nama.replace(/[\\/*?:[\]]/g, ' ').slice(0, 28), i = 2; while (dipakai.has(nm)) nm = nm.slice(0, 26) + ' ' + i++; dipakai.add(nm);
      const n = t.kolom.length, H = 4, ws = wb.addWorksheet(nm, { views: [{ state: 'frozen', ySplit: H, showGridLines: false }], pageSetup: { orientation: n > 6 ? 'landscape' : 'portrait', paperSize: 9, fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: H + ':' + H } });
      ws.getCell('A1').value = o.judul + ' · ' + t.nama; ws.getCell('A1').font = { name: 'Arial', size: 14, bold: true, color: { argb: HIJAU } };
      ws.getCell('A2').value = (o.info || []).filter(x => x[1]).map(x => x[0] + ': ' + x[1]).join('   |   '); ws.getCell('A2').font = { name: 'Arial', size: 10, color: { argb: 'FF4D6356' } };
      ws.getRow(1).height = 24;
      const h = ws.getRow(H); t.kolom.forEach((k, j) => { const c = h.getCell(j + 1); c.value = k; c.font = { name: 'Arial', size: 10, bold: true, color: { argb: 'FFFFFFFF' } }; c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: HIJAU } }; c.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true }; }); h.height = 32;
      t.baris.forEach((b, r) => { const w = ws.getRow(H + 1 + r); b.forEach((v, j) => { const c = w.getCell(j + 1); c.value = nilai(v); c.font = { name: 'Arial', size: 10 }; c.border = { bottom: garis, right: garis, left: garis }; c.alignment = { vertical: 'top', horizontal: typeof v === 'number' ? 'right' : 'left', wrapText: true }; if (typeof v === 'number') c.numFmt = Number.isInteger(v) ? '#,##0' : '#,##0.00'; if (r % 2) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F8F2' } }; }); });
      if (!t.baris.length) ws.getCell(H + 1, 1).value = 'Tidak ada data untuk pilihan ini';
      t.kolom.forEach((k, j) => { let m = Math.max(k.length * .8, 9); t.baris.slice(0, 400).forEach(b => { m = Math.max(m, String(nilai(b[j])).length); }); ws.getColumn(j + 1).width = Math.min(48, m + 3); });
      t.baris.forEach((b,i)=>{const lines=Math.max(1,...b.map((v,j)=>String(nilai(v)).split(/\r?\n/).reduce((n,s)=>n+Math.max(1,Math.ceil(s.length/Math.max(6,ws.getColumn(j+1).width-3))),0)));ws.getRow(H+1+i).height=Math.min(405,lines*16+5)});
      ws.autoFilter = { from: { row: H, column: 1 }, to: { row: H + Math.max(1, t.baris.length), column: n } };
    });
    return wb;
  }
  const csv = t => { const s = v => { v = typeof v === 'number' ? String(v).replace('.', ',') : String(nilai(v)); if (/^[=+\-@]/.test(v) && !/^-?[\d.,]+$/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }; return '\ufeff' + [t.kolom, ...t.baris].map(b => b.map(s).join(';')).join('\r\n'); };
  const potong = (t, ya) => ({ nama: t.nama, kolom: t.kolom.filter((k, i) => ya[i]), baris: t.baris.map(b => b.filter((v, i) => ya[i])) });
  function buka(o) {
    if (!document.getElementById('gu-css')) document.head.append(buat('style', { id: 'gu-css', textContent: CSS }));
    const T = o.tabel.map(t => {
      const kunci = o.berkas.replace(/[^A-Za-z]/g, '') + '-' + t.nama, buang = ingat.ada(kunci) ? ingat.baca(kunci) : t.tersembunyi || [], K = t.kolom.map(k => buat('input', { type: 'checkbox', checked: !buang.includes(k) })), utama = buat('input', { type: 'checkbox', checked: t.pilih !== false });
      const jumlah = buat('small'), hitung = () => { jumlah.textContent = t.baris.length + ' baris, ' + K.filter(x => x.checked).length + ' dari ' + K.length + ' kolom'; }; hitung();
      const semua = v => { K.forEach(x => { x.checked = v; }); hitung(); }, kl = buat('div', { className: 'kl', hidden: true }, buat('div', {}, buat('button', { type: 'button', textContent: 'Semua kolom', onclick: () => semua(true) }), buat('button', { type: 'button', textContent: 'Kosongkan', onclick: () => semua(false) })), ...t.kolom.map((k, i) => buat('label', {}, K[i], k)));
      K.forEach(x => { x.onchange = hitung; });
      const tb = buat('button', { type: 'button', textContent: 'Pilih kolom', onclick: () => { kl.hidden = !kl.hidden; tb.textContent = kl.hidden ? 'Pilih kolom' : 'Tutup'; tb.setAttribute('aria-expanded', String(!kl.hidden)); } }); tb.setAttribute('aria-expanded', 'false');
      return { t, K, utama, kunci, el: buat('div', { className: 'tb' }, buat('div', { className: 'kp' }, buat('label', {}, utama, buat('span', {}, buat('b', { textContent: t.nama }), buat('br'), jumlah)), tb), kl) };
    });
    const pesan = buat('p', { className: 'pesan' }); pesan.setAttribute('aria-live', 'polite');
    const BT = [['xlsx', 'Excel'], ['pdf', 'PDF'], ['docx', 'Word'], ['pptx', 'PowerPoint'], ['csv', 'CSV']].map(([k, n], i) => [k, n, buat('input', { type: 'radio', name: 'gu-f', checked: !i })]), bentuk = () => BT.find(x => x[2].checked)[0], wa = buat('button', { type: 'submit', textContent: 'Kirim WhatsApp', value: 'wa' }), ok = buat('button', { type: 'submit', className: 'u', textContent: 'Unduh' });
    const d = buat('dialog', { className: 'gu' }, buat('form', { onsubmit: async e => {
      e.preventDefault(); pesan.textContent = '';
      const P = T.filter(x => x.utama.checked), S = P.map(x => potong(x.t, x.K.map(k => k.checked)));
      if (!S.length) return void (pesan.textContent = 'Pilih minimal satu tabel.');
      const kosong = S.find(x => !x.kolom.length); if (kosong) return void (pesan.textContent = 'Pilih minimal satu kolom untuk ' + kosong.nama + '.');
      T.forEach(x => ingat.tulis(x.kunci, x.t.kolom.filter((k, i) => !x.K[i].checked)));
      const kirimW = e.submitter === wa, B = bentuk(), xlsxB = async () => { await muat(); return new Blob([await excel(o, S).xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); };
      ok.disabled = wa.disabled = true; (kirimW ? wa : ok).textContent = 'Menyiapkan…';
      try {
        if (kirimW) { await muatB(); const N = netral(o, S); d.close(); GPABerkas.kirimWA({ nama: o.berkas, judul: o.judul, teks: async () => GPABerkas.ringkas(N), buat: { pdf: () => GPABerkas.pdf(N), xlsx: xlsxB, docx: () => GPABerkas.word(N), pptx: () => GPABerkas.ppt(N) } }); }
        else         if (window.GPAUnduh.uji) window.GPAUnduh.uji(o, S, B === 'csv');
        else if (B !== 'csv' && B !== 'xlsx') { await muatB(); simpan(await GPABerkas[{ pdf: 'pdf', docx: 'word', pptx: 'ppt' }[B]](netral(o, S)), o.berkas + '.' + B); }
        else if (B === 'csv') S.forEach((t, i) => setTimeout(() => simpan(new Blob([csv(t)], { type: 'text/csv' }), o.berkas + ' - ' + t.nama + '.csv'), i * 600));
        else simpan(await xlsxB(), o.berkas + '.xlsx');
        d.close();
      } catch (x) { pesan.textContent = x.message; }
      ok.disabled = wa.disabled = false; ok.textContent = 'Unduh'; wa.textContent = 'Kirim WhatsApp';
    } }, buat('header', {}, buat('h2', { textContent: 'Unduh ' + o.judul }), buat('small', { textContent: 'Mengikuti tanggal dan saringan yang sedang dipakai.' })), buat('div', { className: 'is' }, ...T.map(x => x.el)),
      buat('footer', {}, buat('div', { className: 'fm' }, ...BT.map(([k, n, r]) => buat('label', {}, r, n))), pesan, buat('div', { className: 'ak' }, buat('button', { type: 'button', textContent: 'Batal', onclick: () => d.close() }), wa, ok))));
    d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
  }
  // Sekali tekan: satu berkas Excel dengan semua kolom, tanpa memilih.
  async function langsung(o) {
    let galat = null;
    try { await muat(); simpan(new Blob([await excel(o, o.tabel).xlsx.writeBuffer()], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), o.berkas + '.xlsx'); } catch (e) { galat = e; }
    if (o.selesai) o.selesai(galat);
  }
  async function formatB(o,type){
  await muatB();
  const N=netral(o,o.tabel),docx=()=>GPABerkas.word(N);
  if(type==='wa')return GPABerkas.kirimWA({nama:o.berkas,judul:o.judul,teks:()=>GPABerkas.ringkas(N),buat:{docx,pdf:()=>GPABerkas.pdf(N),pptx:()=>GPABerkas.ppt(N),xlsx:async()=>{await muat();return new Blob([await excel(o,o.tabel).xlsx.writeBuffer()],{type:GPABerkas.MIME.xlsx})}}});
  simpan(await docx(),o.berkas+'.docx');
}
  return { formatB, buka, langsung, excel, csv };
})();
