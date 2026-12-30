/* Pembuat berkas GPA: Word, PowerPoint, PDF, dan kirim ke WhatsApp. Dipakai laporan.js dan unduhan.js.
   Tabel: { judul, info: [teks], kolom: [{ n, w, r }], baris: [{ no, b: [teks], w: [nada] } | { judul: teks }], jumlah: [teks], rekap: { kolom, baris }, ttd: [[atas, jabatan]], lanskap, kertas: [mm, mm] } */
window.GPABerkas = (() => {
  const DASAR = (document.currentScript ? document.currentScript.src : location.href).replace(/[^/]*$/, ''), PT = 'PT GLOBAL PAPUA ABADI · LAND DEVELOPMENT';
  const muatS = (u, ada) => ada() ? Promise.resolve() : new Promise((ya, tidak) => { const s = document.createElement('script'); s.src = DASAR + u; s.onload = ya; s.onerror = () => tidak(new Error('Pembuat berkas gagal dimuat. Periksa koneksi, lalu coba lagi.')); document.head.append(s); });
  const zip = () => muatS('pustaka-ppt.js?v=1', () => window.PptxGenJS && window.JSZip), pustakaPdf = () => muatS('pustaka-pdf.js', () => window.jspdf);
  const X = s => String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const NADA = { h: 'DCEFDC', k: 'FFF1C4', m: 'FDE0DC' }, HJ = '12372A';
  const MIME = { docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', pdf: 'application/pdf' };
  // Lebar kolom dibagi menurut isi, supaya kolom pendek tidak makan tempat.
  const lebar = (T, total, no) => { const L = T.kolom.map((k, j) => { let m = Math.max(...k.n.split(/\s+/).map(x => x.length)) * 1.15; T.baris.slice(0, 200).forEach(r => { if (r.b) m = Math.max(m, Math.min(26, Math.max(...String(r.b[j] || '').split(/\s+/).map(x => x.length)) * 1.1, 26), Math.min(24, String(r.b[j] || '').length * .8)); }); return Math.min(26, Math.max(5, m)); }), s = L.reduce((a, b) => a + b, no); return [no, ...L].map(x => x / s * total); };

  // Word dan PowerPoint daring kadang menolak berkas yang memuat nama folder kosong di dalamnya.
  const rapatkan = (z, mime) => { Object.keys(z.files).forEach(k => { if (z.files[k].dir) delete z.files[k]; }); return z.generateAsync({ type: 'blob', mimeType: mime, compression: 'DEFLATE' }); };

  /* ---------- Word ---------- */

  // Satu urutan bidang untuk dokumen dan teks. Hormati pilihan kolom.
  function detail(T) {
    const keys=T.kolom.map(k=>k.n), job=keys.indexOf('Pekerjaan'), rkh=T.rkh||/RKH dan Realisasi/i.test(T.judul);
    const label={'Paddock':'Lokasi kerja','RKH HK':'HK rencana','Realisasi HK':'HK aktual','RKH luas (ha)':'Target','Realisasi luas (ha)':'Hasil','Sisa (ha)':'Sisa areal','Keterangan':'WHY / Keterangan','RKH unit + implement':'Alat / mesin rencana','Realisasi unit + implement':'Alat / mesin aktual','Luas baku (ha)':'Luas baku'};
    const order=['Tanggal','Asisten','Atasan','Shift','Jam kerja','Jam aktual','Realisasi HK','RKH HK','Paddock','Luas baku (ha)','No WO','Opr Code','Jenis','RKH luas (ha)','RKH unit + implement','Realisasi unit + implement','Unit support','RKH material','Realisasi material','Breakdown','Standby','Realisasi luas (ha)','Selisih (ha)','Capaian','Sisa (ha)','Status','Keterangan'];
    let group='';
    return T.baris.map(row=>{
      if(row.judul){group=row.judul;return {title:group,group:true,fields:[]}}
      const title=row.no+'. '+(rkh&&job>=0&&row.b[job]?row.b[job]:(rkh?'Kegiatan':'Rincian'));
      const fields=[];
      keys.forEach((k,j)=>{
        if(rkh&&j===job&&row.b[j])return;
        let v=String(row.b[j]??'').trim(),name=rkh&&Object.prototype.hasOwnProperty.call(label,k)?label[k]:k;
        if(!v&&rkh&&['Breakdown','Standby','RKH material','Realisasi material','Unit support','Jenis','Alasan diulang','Pengerjaan ke'].includes(k))return;
        if(v&&rkh&&name!==k&&k.endsWith('(ha)')&&/^[\d., -]+$/.test(v))v+=' ha';
        if(v&&rkh&&k.includes('unit + implement'))v=v.split(/\n|,\s+/).filter(Boolean).map((a,i)=>(i+1)+'. '+a).join('\n');
        if(!v&&k==='Realisasi luas (ha)'&&row.b[keys.indexOf('Status')]==='Belum realisasi')v='Belum realisasi';
        fields.push({name,value:v||'—',rank:order.includes(k)?order.indexOf(k):order.length-1.5});
      });
      if(rkh)fields.sort((a,b)=>a.rank-b.rank);
      return {title,fields};
    });
  }
  function pecah(t){
    const parts=[];
    while(t.length>1800 || encodeURIComponent(t).length>5300){
      let n=Math.min(t.length,1800);
      while(n>0){if(/[\uD800-\uDBFF]/.test(t[n-1]))n--;if(encodeURIComponent(t.slice(0,n)).length<=5300)break;n-=40}
      const prefix=t.slice(0,n), p=prefix.lastIndexOf('\n\n'), q=prefix.lastIndexOf('\n');
      n=p>n*.4?p+2:q>n*.4?q+1:n;
      parts.push(t.slice(0,n));t=t.slice(n);
    }
    if(t||!parts.length)parts.push(t);
    return parts;
  }
  async function word(L) {
    await zip(); const z = new JSZip(), W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
    const run = (t, o = {}) => '<w:r><w:rPr>' + (o.b ? '<w:b/>' : '') + (o.c ? '<w:color w:val="' + o.c + '"/>' : '') + (o.s ? '<w:sz w:val="' + o.s * 2 + '"/><w:szCs w:val="' + o.s * 2 + '"/>' : '') + '</w:rPr><w:t xml:space="preserve">' + X(t) + '</w:t></w:r>';
    const par = (isi, o = {}) => '<w:p><w:pPr>' + (o.gaya ? '<w:pStyle w:val="' + o.gaya + '"/>' : '') + (o.ikut ? '<w:keepNext/>' : '') + (o.sek || '') + '<w:spacing w:before="' + (o.a || 0) + '" w:after="' + (o.z || 0) + '"/>' + (o.rata ? '<w:jc w:val="' + o.rata + '"/>' : '') + '</w:pPr>' + isi + '</w:p>';
    const sel = (w, isi, o = {}) => '<w:tc><w:tcPr><w:tcW w:w="' + Math.round(w) + '" w:type="dxa"/>' + (o.span ? '<w:gridSpan w:val="' + o.span + '"/>' : '') + (o.isi ? '<w:shd w:val="clear" w:color="auto" w:fill="' + o.isi + '"/>' : '') + '<w:vAlign w:val="center"/></w:tcPr>' + isi + '</w:tc>';
    const tbl = (Ls, B, garis = 'BCD0C0') => '<w:tbl><w:tblPr><w:tblW w:w="' + Math.round(Ls.reduce((a, b) => a + b, 0)) + '" w:type="dxa"/><w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(s => '<w:' + s + ' w:val="' + (garis ? 'single' : 'nil') + '"' + (garis ? ' w:sz="4" w:space="0" w:color="' + garis + '"' : '') + '/>').join('') + '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="60" w:type="dxa"/><w:right w:w="60" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' + Ls.map(w => '<w:gridCol w:w="' + Math.round(w) + '"/>').join('') + '</w:tblGrid>' + B + '</w:tbl>';
    const baris = (isi, kepala) => '<w:tr><w:trPr><w:cantSplit/>' + (kepala ? '<w:tblHeader/>' : '') + '</w:trPr>' + isi + '</w:tr>';
    let isi = '';
    L.forEach((T, i) => {
      const [a, b] = T.kertas || [210, 297], p = (T.rkh||T.kolom.length>6)?[a,b]:T.lanskap ? [b, a] : [a, b], tw = mm => Math.round(mm * 56.693), M = 12, total = tw(p[0] - 2 * M), n = T.kolom.length, s = n <= 6 ? 10 : n <= 9 ? 9 : n <= 13 ? 7.5 : 6.5, w = lebar(T, total, 4);
      isi += par(run(PT, { b: 1, c: '4D6356', s: 9 }), { ikut: 1 }) + par(run(T.judul), { gaya: 'Heading1', ikut: 1 }) + par(run(T.info.join('   |   '), { s: 9.5, c: '333333' }), { z: 120, ikut: 1 });
      if(T.rkh||T.kolom.length>6||/RKH dan Realisasi/i.test(T.judul)){
        const left=Math.round(total*.29), right=total-left;
        for(const block of detail(T)){
          if(block.group){isi+=par(run(block.title,{b:1,c:HJ,s:11}),{a:160,z:60,ikut:1});continue}
          isi+=par('',{z:55,ikut:1});
          const heading=baris(sel(total,par(run(block.title,{b:1,c:'FFFFFF',s:12}),{a:75,z:75,ikut:1}),{isi:HJ,span:2}),1);
          let rows='';
          block.fields.forEach(({name,value},i)=>{
            let lines=[];
            for(let line of value.split(/\r?\n/)){
              while(line.length>450){let n=line.lastIndexOf(' ',450);if(n<200)n=440;if(/[\uD800-\uDBFF]/.test(line[n-1]))n--;lines.push(line.slice(0,n));line=line.slice(n)}
              lines.push(line);
            }
            for(let j=0;j<lines.length;j+=10){
              const keep=i<2&&lines.length<4&&i+1<block.fields.length;
              rows+=baris(sel(left,par(run(j?name+' (lanjutan)':name,{b:1,c:HJ,s:10}),{a:38,z:38,ikut:keep}),{isi:'EAF2ED'})+
              sel(right,lines.slice(j,j+10).map(v=>par(run(v,{s:10.5,b:/^(Hasil|HK aktual|Capaian)$/.test(name)}),{a:38,z:38,ikut:keep})).join(''),{isi:i%2?'F6F9F7':'FFFFFF'}));
            }
          });
          isi+=tbl([left,right],heading+rows,'D4E2DB');
        }
      } else       isi += tbl(w, baris(['No', ...T.kolom.map(k => k.n)].map((t, j) => sel(w[j], par(run(t, { b: 1, c: 'FFFFFF', s }), { rata: 'center', a: 40, z: 40 }), { isi: HJ })).join(''), 1) +
        T.baris.map((r, q) => r.judul ? baris(sel(total, par(run(r.judul, { b: 1, c: HJ, s: s + .5 }), { a: 40, z: 40, ikut: 1 }), { isi: 'E6EFE6', span: n + 1 })) : baris([r.no, ...r.b].map((t, j) => sel(w[j], par(run(t, { s, b: j && r.w && r.w[j - 1] }), { rata: !j ? 'center' : T.kolom[j - 1].r ? 'right' : '', a: 20, z: 20 }), { isi: j && r.w && NADA[r.w[j - 1]] || (q % 2 ? 'F6FAF6' : '') })).join(''))).join(''));
      if (T.jumlah && T.jumlah.length) isi += par(run('Jumlah   ' + T.jumlah.join('   |   '), { b: 1, s: 10 }), { a: 140, z: 60 });
      if (T.rekap && T.rekap.baris.length) { const R = T.rekap, rw = [1500, 3600, 1500, 1500, 1300].map(x => x * Math.min(1, total / 9400)); isi += par(run('Jumlah per pekerjaan'), { gaya: 'Heading2', ikut: 1, a: 240, z: 100 }) + tbl(rw, baris(R.kolom.map((k, j) => sel(rw[j], par(run(k, { b: 1, c: 'FFFFFF', s: 9 }), { rata: 'center', a: 30, z: 30 }), { isi: HJ })).join(''), 1) + R.baris.map(r => baris(r.map((t, j) => sel(rw[j], par(run(t, { s: 9 }), { rata: j > 1 ? 'right' : '', a: 20, z: 20 }))).join(''))).join('')); }
      if (T.ttd) { const k = total / T.ttd.length; isi += par('', { z: 160, ikut: 1 }) + tbl(T.ttd.map(() => k), baris(T.ttd.map(([x, j]) => sel(k, par(run(x, { s: 10 }), { rata: 'center', z: 1100, ikut: 1 }) + par(run('(..............................)', { s: 10 }), { rata: 'center', ikut: 1 }) + par(run(j, { s: 10 }), { rata: 'center' }))).join('')), ''); }
      const sek = '<w:sectPr><w:footerReference w:type="default" r:id="rId2"/>' + (i < L.length - 1 ? '<w:type w:val="nextPage"/>' : '') + '<w:pgSz w:w="' + tw(p[0]) + '" w:h="' + tw(p[1]) + '"' + (T.lanskap && !T.rkh && T.kolom.length<=6 ? ' w:orient="landscape"' : '') + '/><w:pgMar w:top="' + tw(M) + '" w:right="' + tw(M) + '" w:bottom="' + tw(14) + '" w:left="' + tw(M) + '" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr>';
      isi += i < L.length - 1 ? '<w:p><w:pPr>' + sek + '</w:pPr></w:p>' : '<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p>' + sek;
    });
    const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', gaya = (id, n, s, a, b2) => '<w:style w:type="paragraph" w:styleId="' + id + '"><w:name w:val="' + n + '"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="' + a + '" w:after="' + b2 + '"/><w:outlineLvl w:val="' + (+id.slice(-1) - 1) + '"/></w:pPr><w:rPr><w:b/><w:color w:val="' + HJ + '"/><w:sz w:val="' + s * 2 + '"/></w:rPr></w:style>';
    z.file('[Content_Types].xml', H + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>');
    z.file('_rels/.rels', H + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');
    z.file('word/_rels/document.xml.rels', H + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/></Relationships>');
    z.file('word/styles.xml', H + '<w:styles ' + W + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/><w:sz w:val="20"/><w:szCs w:val="20"/><w:lang w:val="id-ID"/></w:rPr></w:rPrDefault><w:pPrDefault/></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' + gaya('Heading1', 'heading 1', 16, 0, 40) + gaya('Heading2', 'heading 2', 11, 200, 80) + '</w:styles>');
    const f = k => '<w:r><w:rPr><w:color w:val="5A5A5A"/><w:sz w:val="16"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:rPr><w:color w:val="5A5A5A"/><w:sz w:val="16"/></w:rPr><w:instrText xml:space="preserve"> ' + k + ' </w:instrText></w:r><w:r><w:rPr><w:color w:val="5A5A5A"/><w:sz w:val="16"/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:color w:val="5A5A5A"/><w:sz w:val="16"/></w:rPr><w:t>1</w:t></w:r><w:r><w:rPr><w:color w:val="5A5A5A"/><w:sz w:val="16"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r>';
    z.file('word/footer1.xml', H + '<w:ftr ' + W + '>' + par(run('Land Development GPA   ·   Halaman ', { s: 8, c: '5A5A5A' }) + f('PAGE') + run(' dari ', { s: 8, c: '5A5A5A' }) + f('NUMPAGES'), { rata: 'right' }) + '</w:ftr>');
    z.file('word/document.xml', H + '<w:document ' + W + '><w:body>' + isi + '</w:body></w:document>');
    return rapatkan(z, MIME.docx);
  }

  /* ---------- PowerPoint: sampul, lalu tabel dengan judul berulang di tiap slide ---------- */
  async function ppt(L) {
    await zip(); const P = new PptxGenJS(), F = 'Arial'; P.layout = 'LAYOUT_WIDE'; P.author = 'Land Development GPA'; P.title = L[0].judul;
    const s0 = P.addSlide(); s0.background = { color: HJ };
    s0.addShape(P.ShapeType.rect, { x: .7, y: 2.2, w: .12, h: 1.9, fill: { color: 'FFCF33' } });
    s0.addText(L.length > 1 && new Set(L.map(x => x.judul)).size > 1 ? 'Laporan Land Development' : L[0].judul, { x: 1.05, y: 2.1, w: 11, h: 1.15, fontFace: F, fontSize: 38, bold: true, color: 'FFFFFF', valign: 'middle', margin: 0, fit: 'shrink' });
    s0.addText(L[0].info.join('\n'), { x: 1.05, y: 3.3, w: 11, h: 1.1, fontFace: F, fontSize: 18, color: 'D7E8DC', valign: 'top', margin: 0 });
    s0.addText('PT Global Papua Abadi · Land Development', { x: 1.05, y: 6.6, w: 11, h: .4, fontFace: F, fontSize: 14, color: 'BCD0C0', margin: 0 });
    const kaki = s => { s.addText('PT Global Papua Abadi · Land Development', { x: .5, y: 7.08, w: 9, h: .25, fontFace: F, fontSize: 9, color: '5A6B62', margin: 0 }); s.slideNumber = { x: 12.3, y: 7.05, fontFace: F, fontSize: 9, color: '5A6B62' }; };
    L.flatMap(t=>{
  if(t.kolom.length<=9)return [t];
  const anchor=t.kolom.findIndex(k=>['Pekerjaan','Asisten','Nama','Paddock'].includes(k.n)), a=anchor<0?0:anchor;
  const rest=t.kolom.map((k,i)=>i).filter(i=>i!==a),parts=[];
  for(let i=0;i<rest.length;i+=7){const ids=[a,...rest.slice(i,i+7)];
    parts.push({...t,judul:t.judul+' · '+(1+i/7)+'/'+Math.ceil(rest.length/7),slide:null,kolom:ids.map(j=>t.kolom[j]),baris:t.baris.map(r=>r.judul?r:{...r,b:ids.map(j=>r.b[j]),w:r.w&&ids.map(j=>r.w[j])}),rekap:i+7>=rest.length?t.rekap:null});
  }return parts;
}).forEach(T0 => {
      // Slide dibaca dari jauh: paling banyak 11 kolom, supaya hurufnya tetap besar.
      const I = T0.kolom.map((k, j) => j), T = I.length < T0.kolom.length ? { ...T0, kolom: I.map(j => T0.kolom[j]), baris: T0.baris.map(r => r.judul ? r : { ...r, b: I.map(j => r.b[j]), w: r.w && I.map(j => r.w[j]) }) } : T0;
      const n = T.kolom.length, fs = n <= 6 ? 14 : n <= 9 ? 12 : 10.5, w = lebar(T, 12.33, 4), lh = fs / 72 * 1.22, huruf = w.map(x => Math.max(3, (x - .12) / (fs / 72 * .54))), tinggi = r => r.judul ? lh + .12 : Math.max(...[r.no, ...r.b].map((t, j) => { let c = 1, l = 0; String(t).split(/\s+/).forEach(k => { const m = Math.ceil(k.length / huruf[j]); if (l && l + 1 + k.length > huruf[j]) { c++; l = 0; } if (m > 1) { c += m - 1; l = k.length % huruf[j]; } else l += (l ? 1 : 0) + k.length; }); return c; })) * lh + .1;
      const hk = Math.max(...T.kolom.map((k, j) => Math.ceil(k.n.length / Math.max(1, huruf[j + 1] - 1)))) * lh + .14, HAL = []; let kini = [], h = hk, judul = null;
      T.baris.forEach(r => { const t = tinggi(r); if (r.judul) judul = r; if (h + t + (r.judul ? .4 : 0) > 5.35 && kini.length) { HAL.push(kini); kini = []; h = hk; if (!r.judul && judul) { kini.push({ judul: judul.judul + ' (lanjutan)' }); h += lh + .12; } } kini.push(r); h += t; }); if (kini.length) HAL.push(kini);
      const g = { type: 'solid', pt: .5, color: 'BCD0C0' }, B = [g, g, g, g];
      HAL.forEach((R, i) => {
        const s = P.addSlide(); s.addText(T.judul + (HAL.length > 1 ? '  (' + (i + 1) + ' dari ' + HAL.length + ')' : ''), { x: .5, y: .28, w: 12.33, h: .5, fontFace: F, fontSize: 24, bold: true, color: HJ, margin: 0, valign: 'middle' }); s.addText(T.info.join('   |   '), { x: .5, y: .8, w: 12.33, h: .32, fontFace: F, fontSize: 12, color: '4D6356', margin: 0, valign: 'middle' });
        s.addTable([['No', ...T.kolom.map(k => k.n)].map(t => ({ text: t, options: { bold: true, color: 'FFFFFF', fill: { color: HJ }, align: 'center', valign: 'middle', border: B } })), ...R.map((r, q) => r.judul ? [{ text: r.judul, options: { colspan: n + 1, bold: true, color: HJ, fill: { color: 'E6EFE6' }, border: B } }] : [r.no, ...r.b].map((t, j) => ({ text: String(t == null ? '' : t), options: { align: !j ? 'center' : T.kolom[j - 1].r ? 'right' : 'left', valign: 'middle', border: B, bold: !!(j && r.w && r.w[j - 1]), fill: { color: j && r.w && NADA[r.w[j - 1]] || (q % 2 ? 'F6FAF6' : 'FFFFFF') } } })))], { x: .5, y: 1.25, w: 12.33, colW: w, fontFace: F, fontSize: fs, color: '1A1A1A', margin: [.03, .06, .03, .06] });
        if (i === HAL.length - 1 && T.jumlah && T.jumlah.length) s.addText('Jumlah   ' + T.jumlah.join('   |   '), { x: .5, y: 6.68, w: 12.33, h: .35, fontFace: F, fontSize: 13, bold: true, color: HJ, margin: 0 });
        kaki(s);
      });
      if (T.rekap && T.rekap.baris.length) for (let i = 0; i < T.rekap.baris.length; i += 13) { const s = P.addSlide(); s.addText('Jumlah per pekerjaan', { x: .5, y: .28, w: 12.33, h: .5, fontFace: F, fontSize: 24, bold: true, color: HJ, margin: 0 }); s.addText(T.info[0] || '', { x: .5, y: .8, w: 12.33, h: .32, fontFace: F, fontSize: 12, color: '4D6356', margin: 0 });
        s.addTable([T.rekap.kolom.map(t => ({ text: t, options: { bold: true, color: 'FFFFFF', fill: { color: HJ }, align: 'center', border: B } })), ...T.rekap.baris.slice(i, i + 13).map(r => r.map((t, j) => ({ text: String(t), options: { align: j > 1 ? 'right' : 'left', border: B } })))], { x: .5, y: 1.25, w: 12.33, colW: [2, 4.93, 1.8, 1.8, 1.8], fontFace: F, fontSize: 14, color: '1A1A1A', margin: [.05, .1, .05, .1] }); kaki(s); }
    });
    return rapatkan(await JSZip.loadAsync(await P.write({ outputType: 'arraybuffer' })), MIME.pptx);
  }

  /* ---------- PDF untuk halaman HP. Dashboard memakai pembuatnya sendiri. ---------- */
  async function pdf(L) {
    L=L.map(T=>!T.rkh?T:{...T,lanskap:false,kolom:[{n:'Keterangan'},{n:'Rincian'}],baris:detail(T).flatMap(b=>[{judul:b.title},...b.fields.map((f,i)=>({no:i+1,b:[f.name,f.value]}))])});
    await pustakaPdf(); const uk = T => { const [a, b] = T.kertas || [210, 297]; return T.lanskap ? [b, a] : [a, b]; }, d = new window.jspdf.jsPDF({ unit: 'mm', format: uk(L[0]), orientation: L[0].lanskap ? 'landscape' : 'portrait' }), bersih = s => String(s == null ? '' : s).replace(/[\u2212\u2013\u2014]/g, '-').replace(/[^\x00-\xff]/g, ' ');
    L.forEach((T, i) => {
      if (i) d.addPage(uk(T), T.lanskap ? 'landscape' : 'portrait'); const [w, h] = uk(T), awal = d.getNumberOfPages(), n = T.kolom.length, fs = n <= 6 ? 9.5 : n <= 9 ? 8.5 : n <= 13 ? 7 : 5.8, Lb = T.rkh?[10,48,w-78]:lebar(T, w - 20, 4);
      d.setFont('helvetica', 'bold'); d.setFontSize(8.5); d.setTextColor(77, 99, 86); d.text(bersih(PT), 10, 11); d.setFontSize(15); d.setTextColor(18, 55, 42); d.text(bersih(T.judul), 10, 18); d.setFont('helvetica', 'normal'); d.setFontSize(9); d.setTextColor(40); const inf = d.splitTextToSize(bersih(T.info.join('   |   ')), w - 20); d.text(inf, 10, 23.5);
      d.autoTable({ startY: 23.5 + inf.length * 4, margin: { left: 10, right: 10, top: 12, bottom: 13 }, head: [['No', ...T.kolom.map(k => bersih(k.n))]], body: T.baris.map(r => r.judul ? [{ content: bersih(r.judul), colSpan: n + 1, styles: { fontStyle: 'bold', fillColor: [230, 239, 230] } }] : [r.no, ...r.b.map(bersih)]), theme: 'grid', styles: { font: 'helvetica', fontSize: fs, cellPadding: 1.2, lineColor: [188, 208, 192], lineWidth: .15, textColor: 20, valign: 'middle', overflow: 'linebreak' }, headStyles: { fillColor: [18, 55, 42], textColor: 255, halign: 'center' }, columnStyles: Object.fromEntries(Lb.map((x, j) => [j, { cellWidth: x, halign: !j ? 'center' : T.kolom[j - 1].r ? 'right' : 'left' }])) });
      const z = d.getNumberOfPages(); for (let p = awal; p <= z; p++) { d.setPage(p); d.setFontSize(8); d.setTextColor(90); d.text('Halaman ' + (p - awal + 1) + ' dari ' + (z - awal + 1), w - 10, h - 6, { align: 'right' }); }
    });
    return d.output('blob');
  }

  /* ---------- WhatsApp ---------- */
  const unduh = (b, n) => { const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = n; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); };
  const ringkas = L => L.map(T=>{
    const out=['*'+T.judul+'*',...T.info];
    for(const b of detail(T)){
      out.push('','*'+b.title+'*');
      for(const {name,value} of b.fields)out.push(name+' :'+(value.includes('\n')?'\n':' ')+value);
    }
    if(T.jumlah?.length)out.push('','*Jumlah*',...T.jumlah);
    if(T.rekap?.baris.length){out.push('','*Jumlah per pekerjaan*');for(const row of T.rekap.baris)out.push('',...row.map((v,j)=>T.rekap.kolom[j]+' : '+(v===''?'—':v)))}
    return out.join('\n');
  }).join('\n\n');
  /* Jendela kirim. HP yang mendukung mengirim file langsung ke WA; yang lain mengunduh dulu, lalu dilampirkan. */
  function kirimWA(o) {
    const d = document.createElement('dialog'), el = (t, a, ...n) => { const e = document.createElement(t); Object.assign(e, a); e.append(...n); return e; }, pesan = el('p', { className: 'gw-p' }), isi = el('div', { className: 'gw-i' }); pesan.setAttribute('role', 'status'); d.className = 'gw';
    if (!document.getElementById('gw-css')) document.head.append(el('style', { id: 'gw-css', textContent: '.gw{width:min(440px,calc(100vw - 24px));margin:auto;border:0;border-radius:18px;padding:18px;background:#fff;color:#12291e;font:400 16px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}.gw::backdrop{background:#0009}.gw h2{font-size:21px;margin:0 0 4px;color:inherit}.gw p{margin:0 0 12px}.gw button,.gw a{display:block;width:100%;box-sizing:border-box;min-height:52px;margin:0 0 10px;padding:13px 16px;border-radius:12px;border:1px solid #b9cfbd;background:#fff;color:#12291e;font:600 16px/1.3 system-ui,sans-serif;text-align:left;text-decoration:none;cursor:pointer}.gw .u{background:#1b6b3e;color:#fff;border-color:#1b6b3e;text-align:center}.gw .t{border:0;text-align:center;margin:0}.gw-p:empty{display:none}.gw button:disabled{opacity:.6}' }));
    const link = t => 'https://wa.me/?text=' + encodeURIComponent(t), awal = () => isi.replaceChildren(el('p', {}, 'Pilih bentuk yang dikirim.'), ...[['teks', 'Teks lengkap'], ['pdf', 'File PDF'], ['xlsx', 'File Excel'], ['docx', 'File Word'], ['pptx', 'File PowerPoint']].filter(x => x[0] === 'teks' || o.buat[x[0]]).map(([k, n]) => el('button', { type: 'button', onclick: e => pilih(k, n, e.target) }, n)));
    const pilih = async (k, n, b) => {
      pesan.textContent = ''; const lama = b.textContent; b.disabled = true; b.textContent = 'Menyiapkan…';
      try {
        if(k==='teks'){
          const t=await o.teks(), parts=pecah(t);
          const box=el('textarea',{readOnly:true,value:t,rows:11});box.setAttribute('aria-label','Pratinjau lengkap');box.style.cssText='width:100%;box-sizing:border-box;font:15px/1.45 system-ui;padding:10px;margin-bottom:10px';
          const copy=async(v)=>{try{await navigator.clipboard.writeText(v);pesan.textContent='Teks tersalin.'}catch{box.focus();box.select();pesan.textContent='Salin teks lengkap yang sudah dipilih.'}};
          isi.replaceChildren(box,el('button',{type:'button',onclick:()=>copy(t)},'Salin seluruh laporan'));
          if(parts.length>1)isi.append(el('p',{},'Buka setiap bagian secara berurutan atau salin seluruh laporan.'));
          parts.forEach((v,i)=>{const s=parts.length>1?'Bagian '+(i+1)+'/'+parts.length:'';
            isi.append(el('a',{className:'u',href:link(s?s+'\n'+v:v),target:'_blank',rel:'noopener'},s?'WhatsApp · '+s:'Buka WhatsApp'))});
          isi.append(el('button',{type:'button',onclick:awal},'Pilih bentuk lain'));return;
        }
        const blob = await o.buat[k](), nama = o.nama + '.' + k, file = new File([blob], nama, { type: MIME[k] }), bisa = navigator.canShare && navigator.canShare({ files: [file] });
        const manual = () => { unduh(blob, nama); isi.replaceChildren(el('p', {}, el('b', {}, nama), ' sudah masuk folder Unduhan. Buka WhatsApp, pilih orangnya, tekan penjepit kertas, Dokumen, lalu pilih file itu.'), el('a', { className: 'u', href: link(o.judul), target: '_blank', rel: 'noopener' }, 'Buka WhatsApp'), el('button', { type: 'button', onclick: awal }, 'Pilih bentuk lain')); };
        if (!bisa) return manual();
        isi.replaceChildren(el('p', {}, el('b', {}, nama), ' siap. Tekan Kirim, lalu pilih WhatsApp.'), el('button', { type: 'button', className: 'u', onclick: async () => { try { await navigator.share({ files: [file], title: o.judul }); d.close(); } catch (e) { if (e.name !== 'AbortError') manual(); } } }, 'Kirim ' + n.replace('File ', '')), el('button', { type: 'button', onclick: awal }, 'Pilih bentuk lain'));
      } catch (e) { pesan.textContent = e.message; b.disabled = false; b.textContent = lama; }
    };
    d.append(el('h2', {}, 'Kirim ke WhatsApp'), pesan, isi, el('button', { type: 'button', className: 't', onclick: () => d.close() }, 'Tutup')); awal(); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
  }
  return { word, ppt, pdf, kirimWA, ringkas, unduh, MIME };
})();
