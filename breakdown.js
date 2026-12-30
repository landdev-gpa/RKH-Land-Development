/* Pemberitahuan breakdown di halaman mandor, staf, dan dashboard. Di P2H dan timesheet: jalan pintas untuk melapor. */
(() => {
  const D = document; if (window.self !== window.top || !window.KELOLA_API) return;
  const HAL = location.pathname.split('/').pop(), OPR = /^(p2h|timesheet)\.html$/.test(HAL), DASBOR = /^dashboard-(integrated|v2)\.html$/.test(HAL), b = (s, k) => { try { return s.getItem(k) || ''; } catch (e) { return ''; } }, L = window.localStorage, S = window.sessionStorage;
  const g = D.createElement('style');
  g.textContent = '#bdPita{display:flex;align-items:center;gap:12px;min-height:60px;padding:8px 14px;background:#a1261d;color:#fff;box-sizing:border-box;flex:none;font:400 15px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;text-align:left;text-decoration:none}#bdPita.l{background:#fff1c4;color:#4a3300}#bdPita>b{background:#fff;color:#a1261d;border-radius:99px;min-width:30px;height:30px;padding:0 8px;display:grid;place-items:center;font-size:16px;flex:none;box-sizing:border-box}#bdPita span{flex:1;min-width:0}#bdPita span b{display:block;font-size:16px}#bdPita span small{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#bdPita a,#bdPita button{flex:none;display:flex;align-items:center;min-height:44px;padding:0 16px;border:0;border-radius:11px;background:#fff;color:#7d1a13;font:700 16px/1 system-ui,Arial,sans-serif;text-decoration:none;cursor:pointer;margin:0}#bdPita.l a{background:#a1261d;color:#fff}#bdPita :focus-visible{outline:3px solid #ffcb2e;outline-offset:2px}body.gerbang #bdPita{display:none}#bdD{box-sizing:border-box;width:min(520px,calc(100vw - 24px));max-height:calc(100dvh - 32px);overflow-y:auto;border:0;border-radius:16px;padding:18px;background:#fff;color:#12291e;font:400 15px/1.45 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}#bdD::backdrop{background:rgba(0,0,0,.6)}#bdD h2{margin:0 0 4px;font-size:19px;color:#12291e}#bdD div{border-top:1px solid #d3dbcd;padding:12px 0}#bdD div b{display:block;font-size:17px}#bdD div span{display:block}#bdD div small{display:block;font-size:14px;color:#4d6055}#bdD>button{width:100%;min-height:46px;border:0;border-radius:11px;background:#13382a;color:#fff;font:700 16px/1 system-ui,Arial,sans-serif;cursor:pointer}@media print{#bdPita{display:none}}';
  D.head.append(g);
  let baru = [], pita = null, jalan = false, tolak = '';
  const taruh = () => { if (pita) return pita; pita = D.createElement('div'); pita.id = 'bdPita'; const s = D.getElementById('setujuBar'), h = D.querySelector('header'); (s || h).after(pita); return pita; };
  const elm = (t, x) => { const e = D.createElement(t); e.textContent = x; return e; };
  if (OPR) { const p = taruh(), s = D.createElement('span'), a = elm('a', 'Lapor'); p.className = 'l'; s.append(elm('b', 'Unit rusak?'), elm('small', 'Kirim jam, kerusakan, dan foto')); a.href = 'kelola.html#lapor'; a.setAttribute('aria-label', 'Lapor breakdown'); p.append(s, a); return; }
  async function kirim(q) { const c = new AbortController(), t = setTimeout(() => c.abort(), 45000); try { return await (await fetch(window.KELOLA_API, { method: 'POST', body: JSON.stringify(q), signal: c.signal })).json(); } finally { clearTimeout(t); } }
  const kode = () => { let r = ''; try { r = JSON.parse(b(L, 'rkh-gpa-kode') || '""'); } catch (e) {} return [b(L, 'gpa_kode_kelola'), b(L, 'gpa_kode_staf'), HAL === 'mandor.html' ? b(L, 'gpa_kode_mandor') : '', r, b(L, 'gpa_kode_mandor')].filter(Boolean)[0] || ''; };
  async function sesi(k) {
    try { const s = JSON.parse(b(S, 'gpa_sesi_kelola')); if (s && s.kode === k) return s; } catch (e) {}
    const r = await kirim({ aksi: 'masuk', data: { kode: k } }); if (!r || !r.ok) { if (r) { tolak = k; try { L.setItem('gpa_bd_tolak', k + '|' + Date.now()); } catch (e) {} } return null; }
    const s = { token: r.data.token, saya: r.data.saya, kode: k }; try { S.setItem('gpa_sesi_kelola', JSON.stringify(s)); } catch (e) {} return s;
  }
  /* Di dashboard, rinciannya dibaca di tempat. Tindak lanjut tetap dilakukan mandor dan staf. */
  const waktu = j => { j = String(j || ''); return j.length < 16 ? '' : j.slice(8, 10) + '/' + j.slice(5, 7) + ' pukul ' + j.slice(11, 16).replace(':', '.'); };
  function rinci() {
    let d = D.getElementById('bdD'); if (!d) { d = D.createElement('dialog'); d.id = 'bdD'; d.setAttribute('aria-label', 'Breakdown'); d.onclick = e => { if (e.target === d) d.close(); }; D.body.append(d); }
    const t = elm('button', 'Tutup'); t.type = 'button'; t.onclick = () => d.close();
    d.replaceChildren(elm('h2', 'Breakdown belum ditangani: ' + baru.length), ...baru.map(x => { const k = D.createElement('div'); k.append(elm('b', x.unit), elm('span', (x.jenis ? x.jenis + ': ' : '') + x.keluhan), elm('small', [waktu(x.jamRusak), x.lokasi, x.prioritas && 'prioritas ' + String(x.prioritas).toLowerCase(), x.oleh && 'dilaporkan ' + x.oleh].filter(Boolean).join(', '))); return k; }), t); if (!d.open) d.showModal();
  }
  const buka = () => { if (DASBOR) return rinci(); if (typeof window.activate === 'function' && D.getElementById('frameArea')) window.activate('kelola', 'workshop'); else location.href = 'kelola.html#workshop'; };
  function gambar(B) {
    const N = B.filter(x => x.status === 'Baru').sort((x, y) => x.jamRusak < y.jamRusak ? 1 : -1); baru = N; dispatchEvent(new CustomEvent('gpa-breakdown', { detail: { baru: N.length, semua: B.length } }));
    if (!N.length) { if (pita) pita.remove(); pita = null; return; }
    const p = taruh(), x = N[0], s = D.createElement('span'), t = elm('button', 'Lihat'); p.setAttribute('role', 'status'); t.type = 'button'; t.onclick = buka;
    s.append(elm('b', N.length > 1 ? 'Breakdown belum ditangani' : 'Breakdown ' + x.unit), elm('small', (N.length > 1 ? x.unit + ', ' : '') + x.jamRusak.slice(8, 10) + '/' + x.jamRusak.slice(5, 7) + ' pukul ' + x.jamRusak.slice(11).replace(':', '.') + ': ' + (x.jenis ? x.jenis + ', ' : '') + x.keluhan)); p.replaceChildren(elm('b', String(N.length)), s, t);
  }
  /* Kode yang ditolak tidak dicoba terus: baru dicoba lagi besok atau saat kodenya berganti. */
  async function segar() {
    if (jalan || D.hidden) return; const k = kode(), [tk, tp] = b(L, 'gpa_bd_tolak').split('|'); if (!k) return gambar([]); if (k === tolak || (k === tk && Date.now() - tp < 864e5)) return; jalan = true;
    try { let s = await sesi(k); if (!s || s.saya.peran === 'Operator') return; let r = await kirim({ aksi: 'breakdown', token: s.token }); if (r && r.habis) { try { S.removeItem('gpa_sesi_kelola'); } catch (e) {} s = await sesi(k); if (!s) return; r = await kirim({ aksi: 'breakdown', token: s.token }); } if (r && r.ok) gambar(r.data.baris); } catch (e) {} finally { jalan = false; }
  }
  window.GPABreakdown = { segar, buka, daftar: () => baru }; setTimeout(segar, 2500); setInterval(segar, 90000); D.addEventListener('visibilitychange', segar);
})();
