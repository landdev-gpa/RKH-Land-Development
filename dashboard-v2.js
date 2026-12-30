/* Dashboard GPA Land v2. Data asli dari server RKH dan Operator Monitoring yang sudah berjalan; tidak ada data contoh.
   Bagian pertama adalah hitungan yang sama dengan dashboard-integrated.html, supaya angkanya tidak berbeda. */
(function(){
'use strict';
var D=document,$=function(i){return D.getElementById(i)};
function ls(k,v){try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){return null}}
function E(s){return String(s===undefined||s===null?'':s).replace(/[&<>"']/g,function(c){return'&#'+c.charCodeAt(0)+';'})}
function num(v){var n=parseFloat(String(v===undefined||v===null?'':v).replace(',','.'));return isFinite(n)?n:0}
function nf(n,d){var p=Math.pow(10,d===undefined?2:d);return(Math.round(n*p)/p).toLocaleString('id-ID')}
function n1(n){return nf(n,Math.abs(n)>=100?0:1)}
function has(v){return String(v===undefined||v===null?'':v).trim()!==''}
function kn(v){return String(v||'').toLowerCase().replace(/[^a-z0-9]/g,'')}
function p2(n){return('0'+n).slice(-2)}
function pdk(v){return String(v||'').trim().replace(/^JAGF-?\d-?(?=[A-Z])/i,'')}
function wit(){return new Date(Date.now()+9*3600e3)}
function iso(d){return d.getUTCFullYear()+'-'+p2(d.getUTCMonth()+1)+'-'+p2(d.getUTCDate())}
function plus(t,n){var d=new Date(t+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return iso(d)}
var HR=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'],BL=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
function tglS(t){var a=t.split('-');return(+a[2])+' '+BL[a[1]-1].slice(0,3)}
function tglP(t){return HR[new Date(t+'T00:00:00Z').getUTCDay()]+', '+tglS(t)+' '+t.slice(0,4)}
function done(r){return has(r.rhk)}
function bd(v){return String(v||'').replace(/\s*\(\d+ unit, \d+ implement\)\s*$/,'').split(/[,;\n]/).map(function(x){return x.trim()}).filter(Boolean).map(function(x){var n=x.indexOf(' + '),z=function(y){return y.trim()==='-'?'':y.trim()};if(n<0){var I=(data.induk.unit||[]).some(function(a){return a[1]==='I'&&a[0].toLowerCase()===x.toLowerCase()});return I?{u:'',m:x}:{u:z(x),m:''}}return{u:z(x.slice(0,n)),m:z(x.slice(n+3))}}).filter(function(x){return x.u||x.m})}
function opr(r){return(done(r)&&r.rus&&r.rus.length?r.rus:r.us||[]).filter(function(x){return x.u||x.m})}
function jmlU(L){var u={},m={};L.forEach(function(x){if(x.u)u[x.u.toLowerCase()]=1;if(x.m&&!/^(antar jemput|loading unloading)$/i.test(x.m))m[x.m.toLowerCase()]=1});return[Object.keys(u).length,Object.keys(m).length]}
var TANPA=/angkut|antar\s*jemput|loading/i;
function petaPad(){var P={},pd={};(data.induk.pad||[]).forEach(function(a){var o={n:a[0],s:pdk(a[0]),ha:num(a[1]),lc:a[2]||''},k=kn(o.s);P[kn(o.n)]=o;pd[k]=k in pd?null:o});Object.keys(pd).forEach(function(k){if(pd[k]&&!P[k])P[k]=pd[k]});return P}
function pct(a,b){return b?Math.round(a/b*100):0}
function ini(n){var a=String(n).trim().split(/\s+/);return E((a[0].charAt(0)+(a.length>1?a[a.length-1].charAt(0):'')).toUpperCase())}
function jns(r){var t=String(r.opr_type||'').toLowerCase(),N={mekanis:'Mekanis',manual:'Manual',angkutan:'Angkutan',support:'Support'};if(N[t])return N[t];var c=String(r.opr_code||''),a=(data.induk.opr||[]).filter(function(x){return c&&String(x[1])===c})[0];return a&&N[String(a[3]||'').toLowerCase()]||'Belum dipetakan'}
function alatT(L){return(L||[]).filter(function(y){return y.u||y.m}).map(function(y){return[y.u,y.m].filter(Boolean).join(' + ')}).join(', ')}
function beda(r){return done(r)&&(Math.abs(num(r.rluas)-num(r.luas))>.005||Math.abs(num(r.rhk)-num(r.hk))>.005||!!(r.rus&&r.rus.length)&&kn(alatT(r.rus))!==kn(alatT(r.us)))}
var luasI=null;function luasR(x,r){var P=petaPad(),p=P[kn(r.lok)],ha=p?p.ha:0,kc=function(q,w){return kn(w?w.n:q.lok)+'|'+kn(q.keg)+'|'+Math.max(1,Math.round(num(q.ul))||1)};if(!ha||TANPA.test(r.keg))return{b:'',s:''};
 if(!luasI||luasI.d!==data){luasI={d:data,J:{}};data.rkh.forEach(function(y){y.rows.forEach(function(q){if(!done(q)||!has(q.rluas))return;var k=kc(q,P[kn(q.lok)]);(luasI.J[k]=luasI.J[k]||[]).push([y.tgl,num(q.rluas)])})})}
 var s=0;(luasI.J[kc(r,p)]||[]).forEach(function(a){if(a[0]<=x.tgl)s+=a[1]});return{b:ha,s:Math.round((ha-s)*100)/100}}
function cocok(q,s){q=q.toLowerCase().trim();return!q||q.split(/\s+/).every(function(w){return s.toLowerCase().indexOf(w)>=0})}
function coaOf(nm,r){if(r&&/^\d{8}$/.test(String(r.opr_code||'')))return [String(r.opr_code),nm||r.keg||'',r.opr_group||''];return null}
function uJD(v){var m=/^(?:[A-Z]{2})?(TR\d+[A-Z]?)(?:_(\w+))?$/i.exec(String(v).trim());return m?{u:m[1].toUpperCase(),i:(m[2]||'').toUpperCase(),g:/^GG/i.test(v)||/^TR/i.test(v)}:{u:String(v),i:'',g:false}}
function kJD(v){return String(v).replace(/^\s*Tillage:\s*/i,'').replace(/^\d+_/,'')}
function sapa(){var j=wit().getUTCHours();return j<11?'Selamat pagi':j<15?'Selamat siang':j<18?'Selamat sore':'Selamat malam'}
/* Ejaan nama asisten di RKH disamakan dengan master (Yody Bayhaqi = Yodi Baihaki). Alias Santo Manahan disamakan sesuai konfirmasi pengelola. Nama lain dibiarkan. Data di spreadsheet tidak diubah. */
function ejaan(n){n=String(n||'').trim();if(/^santo\s+manahan\s+(?:sihombing|lumbantoruan)$/i.test(n))n='Santo Manahan';return n.toLowerCase().replace(/[^a-z ]/g,'').replace(/y/g,'i').replace(/q/g,'k').replace(/([dtbk])h/g,'$1').replace(/(.)\1+/g,'$1').replace(/\s+/g,' ').trim()}
function satukan(d){var P={};((d.induk||{}).asl||[]).forEach(function(n){P[ejaan(n)]=n});(d.rkh||[]).forEach(function(x){x.asl=P[ejaan(x.asl)]||x.asl});return d}

/* ===== keadaan halaman ===== */
var RKH_API='https://script.google.com/macros/s/AKfycbzXsAaL9xZIcjlHrAlDpgof6oo5OiF7FltovYOT_nt85OaPpCNYIz5rGg2J3-qKALcd/exec',
    RKH_INTEGRASI='https://script.google.com/macros/s/AKfycbz42Hfjkq_MmlkR3CbNdzQnfkHZPWzXcrDQKWlInF23gqR_gUcbG6Wd7rW8cp8u9rUipg/exec';
var KK='rkh-gpa-kode',KC='rkh-gpa-cache',KTM='gpa-v2-tema';
var kode=ls(KK)||'',data=null,H=null,hal='dashboard',geser=0,shift='',pilJob='',jenisDenah='hari',tabLok='mandor',tv=false;
var rkh={jalan:false,jam:'',galat:'',lamaR:false,integrasi:false,coba:0};
var op={token:'',saya:null,tgl:'',B:null,galat:'',muat:false,tolak:''};
var setuju={n:null,sibuk:false,pada:0};
var TB={};                       /* isi tabel yang tampil, dipakai tombol Unduh */
function tgl(){return plus(iso(wit()),geser)}
function set(i,t){var e=$(i);if(e&&e.textContent!==String(t))e.textContent=t}
function ha(n){return nf(n)+' ha'}

/* Shift ditulis berbeda-beda ("1", "Shift 1", "1, 2"). Yang kosong tetap kosong, tidak ditebak menjadi Shift 1. */
function shiftDari(v){var s=String(v===undefined||v===null?'':v).trim();if(!s)return[];if(/non/i.test(s))return['non'];return(s.match(/[123]/g)||[])}
function kenaShift(v){return!shift||shiftDari(v).indexOf(shift)>=0}
var NSH={'1':'Shift 1','2':'Shift 2','3':'Shift 3',non:'Non Shift'};
function teksShift(v){var a=shiftDari(v);return a.length?a.map(function(k){return NSH[k]}).join(', '):'Belum diisi'}

/* ===== hitungan untuk tanggal terpilih ===== */
function hitung(){
 var t=tgl(),bl=t.slice(0,7),o={t:t,semua:[],B:[],shf:{'1':0,'2':0,'3':0,non:0,'':0}};
 data.rkh.forEach(function(x){if(x.tgl!==t)return;x.rows.forEach(function(r){var a=shiftDari(x.shf);(a.length?a:['']).forEach(function(k){o.shf[k]++});o.semua.push({r:r,x:x});if(kenaShift(x.shf))o.B.push({r:r,x:x})})});
 o.nd=0;o.hk=0;o.rhk=0;o.O=[];o.K=[];o.S=[];
 var KJ={};
 o.B.forEach(function(b){var r=b.r,d=done(r);o.hk+=num(r.hk);if(d){o.nd++;o.rhk+=num(r.rhk)}
  opr(r).forEach(function(y){o.O.push({u:y.u,m:y.m,w:b})});bd(d?r.rbd:r.bd).forEach(function(y){o.K.push({u:y.u,m:y.m,w:b})});bd(d?r.rsb:r.sb).forEach(function(y){o.S.push({u:y.u,m:y.m,w:b})});
  var nm=String(r.keg||'').trim();if(!nm||(!has(r.luas)&&!has(r.rluas)))return;
  var c=kn(nm)+'|'+(r.opr_code||''),z=KJ[c]||(KJ[c]={c:c,n:nm,kode:/^\d{8}$/.test(String(r.opr_code||''))?String(r.opr_code):'',jn:jns(r),p:0,q:0,k:0,j:0});z.p+=num(r.luas);z.j++;if(d){z.q+=num(r.rluas);z.k++}});
 /* luas dihitung per pekerjaan dan tidak pernah dijumlah antarpekerjaan */
 o.KJ=Object.keys(KJ).map(function(c){return KJ[c]}).sort(function(a,b){return b.p-a.p||b.q-a.q});
 o.job=o.KJ.filter(function(z){return z.c===pilJob})[0]||o.KJ[0]||null;
 /* asisten */
 var nama=(data.induk.asl||[]).slice(),ada={};nama.forEach(function(n){ada[kn(n)]=1});o.semua.forEach(function(b){if(!ada[kn(b.x.asl)]){ada[kn(b.x.asl)]=1;nama.push(b.x.asl)}});
 o.A=nama.map(function(n){var a={n:n,j:0,k:0,h:0,sh:{},lok:{},J:{},un:[]};o.B.forEach(function(b){if(kn(b.x.asl)!==kn(n))return;var r=b.r,d=done(r);a.j++;if(d)a.k++;a.h+=num(d?r.rhk:r.hk);shiftDari(b.x.shf).forEach(function(k){a.sh[k]=1});if(has(r.lok))a.lok[pdk(r.lok)]=1;a.un=a.un.concat(opr(r));
   var c=kn(r.keg),z=a.J[c]||(a.J[c]={n:String(r.keg||'').trim(),p:0,q:0,l:0});if(has(r.luas)||has(r.rluas))z.l=1;z.p+=num(r.luas);if(d)z.q+=num(r.rluas)});
  a.lok=Object.keys(a.lok);a.sh=Object.keys(a.sh).map(function(k){return NSH[k]});a.J=Object.keys(a.J).map(function(c){return a.J[c]});
  a.s=!a.j?'of':a.k<a.j?'tu':'ok';a.st=!a.j?'Belum ada RKH':!a.k?'Belum realisasi':a.k<a.j?a.k+' dari '+a.j+' realisasi':'Sudah realisasi';return a});
 var ur={tu:0,ok:1,of:2};o.A.sort(function(a,b){return ur[a.s]-ur[b.s]||(a.n<b.n?-1:1)});
 /* paddock: pengerjaan terakhir setiap paddock dan pekerjaan sampai tanggal ini */
 var P=petaPad(),G={};
 data.rkh.forEach(function(x){if(x.tgl>t)return;x.rows.forEach(function(r){if(TANPA.test(r.keg)||(!has(r.luas)&&!has(r.rluas)))return;var p=P[kn(r.lok)],ke=Math.max(1,Math.round(num(r.ul))||1),c=kn(p?p.n:r.lok)+'|'+kn(r.keg),g=G[c];if(!g||ke>g.ke)g=G[c]={ha:p?p.ha:0,lok:p?p.s:pdk(r.lok),lc:p?p.lc:'',keg:String(r.keg||'').trim(),ke:ke,d:0,r:0,t:'',w:'',ini:false};if(ke<g.ke)return;if(done(r)&&has(r.rluas))g.d+=num(r.rluas);else g.r+=num(r.luas);if(x.tgl===t&&kenaShift(x.shf))g.ini=true;if(x.tgl>=g.t){g.t=x.tgl;g.w=x.asl}})});
 o.G=Object.keys(G).map(function(c){var g=G[c],tol=Math.max(.05,g.ha*.005);g.si=g.ha-g.d-g.r;g.s=!g.ha?'of':g.si<-tol?'no':g.si<=tol&&!g.r?'ok':g.d?'tu':'sb';g.st=!g.ha?'Luas baku belum ada':g.s==='no'?'Lebih '+nf(-g.si)+' ha':g.s==='ok'?'Selesai':g.si<=tol?'Terencana semua':'Sisa '+nf(g.si)+' ha';return g}).sort(function(a,b){return a.t<b.t?1:a.t>b.t?-1:a.lok<b.lok?-1:1});
 /* per pekerjaan, bulan berjalan sampai tanggal ini */
 var J={};data.rkh.forEach(function(x){if(x.tgl.slice(0,7)!==bl||x.tgl>t)return;x.rows.forEach(function(r){var nm=String(r.keg||'').trim();if(!nm||(!has(r.luas)&&!has(r.rluas)))return;var c=kn(nm)+'|'+(r.opr_code||''),j=J[c]||(J[c]={keg:nm,jn:jns(r),coa:coaOf(nm,r),p:0,d:0,n:0,k:0});j.p+=num(r.luas);if(done(r)&&has(r.rluas))j.d+=num(r.rluas);j.n++;if(done(r))j.k++})});
 o.J=Object.keys(J).map(function(c){return J[c]}).sort(function(a,b){return(b.d+b.p)-(a.d+a.p)||(a.keg<b.keg?-1:1)});
 return o}

/* ===== data operator (absensi, tugas, P2H, timesheet) ===== */
function kodeOp(){var L=[];try{L.push(localStorage.getItem('gpa_kode_staf'))}catch(e){}L.push(ls(KK));return L.filter(function(k,i){return k&&L.indexOf(k)===i})}
async function kirimOp(q){var c=new AbortController(),w=setTimeout(function(){c.abort()},45000),r;try{r=await(await fetch(window.OPERATOR_API,{method:'POST',body:JSON.stringify(q),signal:c.signal})).json()}catch(e){throw new Error('Server Operator Monitoring tidak terhubung.')}finally{clearTimeout(w)}if(!r||!r.ok){var g=new Error(r&&r.pesan||'Server Operator Monitoring tidak menjawab.');g.habis=r&&r.habis;g.server=true;throw g}return r.data}
var PERAN_STAF=['Asisten','Kepala','KTU','Manager','Staf','Admin'];
async function masukOp(){var galat=null,K=kodeOp();for(var i=0;i<K.length;i++){try{var s=await kirimOp({aksi:'masuk',data:{kode:K[i],halaman:'monitoring'}});if(PERAN_STAF.indexOf(s.peran)<0)throw Object.assign(new Error('Kode ini bukan akun staf atau pimpinan di Operator Monitoring.'),{server:true});op.token=s.token;op.saya=s;return}catch(e){galat=e}}if(galat&&galat.server)op.tolak=K.join('|');throw galat||new Error('Belum masuk Operator Monitoring.')}
async function ambilOp(paksa){
 var t=tgl();if(op.muat||!kode)return;if(t>iso(wit())){op.B=null;op.tgl=t;op.galat='Tanggal ini belum berjalan.';gambarOp();return}
 if(!paksa&&op.tolak&&op.tolak===kodeOp().join('|'))return;
 op.muat=true;if(op.tgl!==t){op.B=null;op.galat='';gambarOp()}
 try{for(var i=0;i<2;i++){if(!op.token)await masukOp();try{var d=await kirimOp({aksi:'monitoring',data:{tanggal:t},token:op.token});op.B=d.baris||[];op.tgl=t;op.galat='';break}catch(e){op.token='';if(!e.habis||i)throw e}}}
 catch(e){op.galat=e.message;op.tgl=t}
 op.muat=false;if(tgl()!==t)return ambilOp();gambarOp()}
function barisOp(){return(op.B&&op.tgl===tgl()?op.B:[]).filter(function(x){return!shift||kenaShift(x.shift)})}
function hasilOp(x){var O={};((x.ts||{}).detail||[]).forEach(function(b){if(b.status==='OP'&&b.output)O[b.satuan]=(O[b.satuan]||0)+(+b.output||0)});return Object.keys(O).map(function(k){return nf(O[k])+' '+k}).join(', ')}
function posisi(x){if(!x.tugasId)return x.manual?['ok','Pekerjaan manual']:['of','Belum ada tugas'];if(!x.p2h)return['tu','P2H belum'];if(!x.p2h.boleh)return['no','Unit ditahan'];if(!x.ts)return['tu','Timesheet belum'];return x.ts.persetujuan==='Disetujui'?['ok','Disetujui']:['sb',x.ts.persetujuan||'Menunggu persetujuan']}
function kerjaOp(){return barisOp().filter(function(x){return x.tugasId||x.manual})}
function unikN(L,k){var o={};L.forEach(function(x){if(x[k])o[x[k]]=1});return Object.keys(o)}

/* ===== tabel: satu bentuk untuk semua, selalu bisa diunduh ===== */
function pil(k,t){return'<span class="s '+k+'">'+E(t)+'</span>'}
function bar(q,p,k){return'<span class="bar '+(k||'')+'"><i style="width:'+Math.max(0,Math.min(100,p?q/p*100:0)).toFixed(1)+'%"></i></span>'}
/* kolom: [judul, 'r' angka kanan]; sel: nilai biasa atau {h: html, v: nilai untuk unduhan} */
function tabel(wadah,o){
 TB[wadah]=o;var e=$(wadah),B=o.baris,n=o.batas||60;
 e.innerHTML=B.length?'<div class="tw"><table><thead><tr>'+o.kolom.map(function(k){return'<th class="'+(k[1]||'')+'">'+E(k[0])+'</th>'}).join('')+'</tr></thead><tbody>'+B.slice(0,n).map(function(r){return'<tr>'+r.map(function(c,i){var k=o.kolom[i],h=c&&typeof c==='object'?c.h:typeof c==='number'?nf(c):E(has(c)?c:'–');return'<td class="'+(k[1]||'')+(i?'':' ut')+'" data-l="'+E(k[0])+'">'+h+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>'+(B.length>n?'<button type="button" class="lagi" data-lagi="'+wadah+'">Tampilkan lagi ('+n+' dari '+nf(B.length)+')</button>':''):kosong(o.kosong||'Tidak ada data yang cocok.');
 var u=D.querySelector('[data-unduh="'+wadah+'"]');if(u)u.hidden=!B.length}
function kosong(t,h){return'<div class="kos">'+E(t)+(h||'')+'</div>'}

/* Word Format B: laporan naratif terpisah; tidak mengubah ekspor tabel maupun data. */
function rkhBRows(){var q=$('qr').value,f=$('fr').value,d=$('fd').value;return H.B.filter(function(b){return(!f||b.x.asl===f)&&(!d||(d==='sudah')===done(b.r))&&cocok(q,[b.x.asl,b.r.lok,b.r.keg,b.r.opr_code,alatT(opr(b.r))].join(' '))})}
function formatBXml(meta,L){
 var X=function(s){return String(s==null?'':s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')};
 var run=function(t,b,c,s){return '<w:r><w:rPr>'+(b?'<w:b/>':'')+'<w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="'+(s||21)+'"/>'+(c?'<w:color w:val="'+c+'"/>':'')+'</w:rPr><w:t xml:space="preserve">'+X(t)+'</w:t></w:r>'};
 var p=function(t,o){o=o||{};return '<w:p><w:pPr><w:spacing w:before="'+(o.before||0)+'" w:after="'+(o.after===undefined?40:o.after)+'"/>'+(o.keep?'<w:keepNext/>':'')+(o.center?'<w:jc w:val="center"/>':'')+'</w:pPr>'+t+'</w:p>'};
 var line=function(k,v){return p(run(k+' : ',true)+run(v===null||v===undefined||v===''?'Belum tersedia':v))};
 var fmt=function(v){return v===null?'Belum tersedia':Number(v).toLocaleString('id-ID',{maximumFractionDigits:2})}, unit=function(v,s){return v===null?'Belum tersedia':fmt(v)+' '+s};
 var sum=function(a,k){var valid=a.filter(function(z){return z[k]!==null});return valid.length?fmt(valid.reduce(function(n,z){return n+z[k]},0))+(valid.length<a.length?' (sebagian)':''):'Belum tersedia'};
 var totals=new Map();L.forEach(function(z){if(z.plan===null&&z.actual===null)return;var k=z.code+'|'+z.job.toLowerCase();if(!totals.has(k))totals.set(k,[]);totals.get(k).push(z)});
 var body=p(run('PT GLOBAL PAPUA ABADI',true,'12372A',22),{center:true,keep:true})+p(run('REKAP REALISASI LAND DEVELOPMENT',true,'12372A',30),{center:true,keep:true,after:160})+line('Tanggal',meta.date)+line('Shift',meta.shift)+line('Saringan',meta.filter)+line('Jumlah',meta.rkh+' RKH, '+L.length+' kegiatan; '+L.filter(function(z){return z.done}).length+' sudah realisasi')+line('Total HK',sum(L,'hkPlan')+' plan / '+sum(L,'hkActual')+' aktual');
 totals.forEach(function(A){var a=A[0],sus=A.some(function(z){return z.suspect}),complete=A.every(function(z){return z.plan!==null&&z.actual!==null}),plan=A.reduce(function(n,z){return n+(z.plan||0)},0),actual=A.reduce(function(n,z){return n+(z.actual||0)},0);body+=line('Rekap '+a.job+(a.code?' ('+a.code+')':''), 'Target '+sum(A,'plan')+' ha / hasil '+sum(A,'actual')+' ha'+(sus?' — target harian perlu validasi':complete&&plan>0?' — capaian '+fmt(actual/plan*100)+'%':' — capaian belum dapat dihitung'))});
 if(totals.size>1)body+=p(run('Luas antarpekerjaan tidak dijumlahkan karena areal dapat berulang.',false,'4D6356',19),{after:90});
 L.forEach(function(z,i){body+=p(run((i+1)+'. '+z.job,true,'12372A',25),{before:180,after:55,keep:true})+line('Asisten',z.name)+line('Atasan',z.supervisor)+line('Jam kerja',z.hours)+line('Shift',z.shift)+line('HK',unit(z.hkActual,'HK')+' (plan '+unit(z.hkPlan,'HK')+')')+line('Lokasi kerja',z.location)+line('Luas baku',unit(z.standard,'ha'))+line('Opr Code',z.code)+line('No WO',z.wo)+line('Target',unit(z.plan,'ha'));
 body+=p(run('Alat/mesin '+(z.unitsActual?'aktual':'rencana')+' yang digunakan:',true),{keep:!!z.units.length});if(z.units.length)z.units.forEach(function(u,j){body+=p(run((j+1)+'. '+u),{after:25})});else body+=p(run('Belum tersedia'));
 body+=line('Hasil',z.actual===null?z.done?'Realisasi tercatat; luas belum tersedia':'Belum realisasi':unit(z.actual,'ha'))+line('Capaian',z.suspect?'Perlu validasi target harian':z.plan!==null&&z.plan>0&&z.actual!==null?fmt(z.actual/z.plan*100)+'%':'Belum tersedia')+line('Sisa areal tercatat',unit(z.remaining,'ha'))+line('Status',z.done?'Sudah realisasi':'Belum realisasi')+line('WHY / Keterangan',z.why);if(z.suspect)body+=p(run('Catatan: target sama dengan luas baku; konfirmasi sebelum evaluasi KPI.',true,'A65B18',19));});
 return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1000" w:right="1000" w:bottom="1000" w:left="1000" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>';
}
function formatBModel(B){var numeric=function(v){if(!has(v))return null;var s=String(v).trim().replace(',','.');return /^-?\d+(?:\.\d+)?$/.test(s)&&isFinite(Number(s))?Number(s):null};return B.map(function(b){var x=b.x,r=b.r,k=done(r),l=luasR(x,r),p=numeric(r.luas),a=k?numeric(r.rluas):null,std=numeric(l.b),actualUnits=k&&Array.isArray(r.rus)&&r.rus.length>0,src=actualUnits?r.rus:r.us||[];return {name:x.asl||'',supervisor:x.atasan||'',hours:x.jam_kerja||'',shift:teksShift(x.shf),location:r.lok||'',job:String(r.keg||'Belum diisi'),code:/^\d{8}$/.test(String(r.opr_code||''))?String(r.opr_code):'',wo:r.wo||'',hkPlan:numeric(r.hk),hkActual:k?numeric(r.rhk):null,plan:p,actual:a,standard:std,remaining:numeric(l.s),done:k,unitsActual:actualUnits,units:src.filter(function(y){return y.u||y.m}).map(function(y){return [y.u,y.m].filter(Boolean).join(' + ')}),why:r.ket||'',suspect:p!==null&&std!==null&&p>0&&Math.abs(p-std)<0.005}}).sort(function(a,b){return a.name.localeCompare(b.name,'id')||a.shift.localeCompare(b.shift,'id')})}
var formatBZipPromise;
function formatBZip(){if(window.JSZip)return Promise.resolve();if(!formatBZipPromise)formatBZipPromise=new Promise(function(resolve,reject){var s=D.createElement('script');s.src=new URL('pustaka-ppt.js?v=1',location.href).href;s.onload=function(){window.JSZip?resolve():reject(new Error('Pustaka Word belum tersedia'))};s.onerror=function(){reject(new Error('Pustaka Word gagal dimuat. Periksa koneksi.'))};D.head.append(s)}).catch(function(e){formatBZipPromise=null;throw e});return formatBZipPromise}
async function downloadFormatB(button){var B=rkhBRows();if(!B.length)return;var old=button.textContent,msg=$('wordFormatBStatus');button.disabled=true;button.textContent='Menyiapkan Word…';msg.textContent='';try{var L=formatBModel(B),d=tgl(),meta={date:tglP(d),shift:shift?NSH[shift]:'Semua',filter:[$('fr').value||'Semua asisten',$('qr').value||'Semua lokasi/pekerjaan', $('fd').selectedOptions[0].textContent].join(' | '),rkh:new Set(B.map(function(b){return b.x})).size};var xml=formatBXml(meta,L);await formatBZip();var z=new window.JSZip();z.file('[Content_Types].xml','<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>');z.file('_rels/.rels','<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>');z.file('word/document.xml',xml);Object.keys(z.files).forEach(function(k){if(z.files[k].dir)delete z.files[k]});var blob=await z.generateAsync({type:'blob',mimeType:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',compression:'DEFLATE'}),url=URL.createObjectURL(blob),a=D.createElement('a');a.href=url;a.download='GPA_RKH_Realisasi_Format_B_'+d+'.docx';D.body.append(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url)},60000);msg.textContent='Word Format B siap di folder unduhan.'}catch(e){msg.textContent=e.message||'Word gagal dibuat.'}finally{button.disabled=false;button.textContent=old}}
function formatBAction(){var button=$('wordFormatB'),anchor=D.querySelector('[data-unduh="tr"]');if(!anchor)return;if(!button){button=D.createElement('button');button.id='wordFormatB';button.type='button';button.className='kc';button.textContent='Word Format B';button.onclick=function(){downloadFormatB(button)};anchor.insertAdjacentElement('afterend',button);var msg=D.createElement('p');msg.id='wordFormatBStatus';msg.className='mut';msg.setAttribute('role','status');$('tr').insertAdjacentElement('beforebegin',msg)}button.hidden=!rkhBRows().length}

function unduhTabel(w){var o=TB[w];if(!o||!o.baris.length)return;GPAUnduh.buka({judul:o.judul,berkas:o.judul.replace(/\W+/g,'_')+'_'+tgl(),info:[['Tanggal',tglP(tgl())],['Shift',shift?NSH[shift]:'Semua']],tabel:[{nama:o.judul.slice(0,31),kolom:o.kolom.map(function(k){return k[0]}),baris:o.baris.map(function(r){return r.map(function(c){var v=c&&typeof c==='object'?c.v:c;return v===undefined||v===null?'':v})})}]})}

/* ===== halaman utama ===== */
function gambar(){if(!data)return;H=hitung();var o=H;
 set('tg',tglP(o.t));$('hi').hidden=geser===0;set('nm',data.saya&&data.saya.nama||'');set('jb',data.saya&&data.saya.kelola?'Pengelola':'Asisten');
 [['','sAll',o.semua.length],['1','s1',o.shf['1']],['2','s2',o.shf['2']],['3','s3',o.shf['3']],['non','sN',o.shf.non]].forEach(function(a){var b=$(a[1]);b.setAttribute('aria-pressed',String(shift===a[0]));b.querySelector('i').textContent=a[2]});
 var hd=halGambar[hal];if(hd)hd();gambarTunda();status()}
function gambarOp(){if(!data||!H)return;var g=halGambar[hal];if(hal==='dashboard'){kpiOp();tabelOp();lokasi()}else if(hal==='asisten'&&g)g();gambarTunda();status()}
function status(){var e=$('st'),b=rkh.galat;e.textContent=rkh.jalan&&!rkh.jam?'Memuat data terbaru…':b?b+(rkh.jam?' Menampilkan data pukul '+rkh.jam+'.':' Menampilkan data tersimpan.'):'Data RKH pukul '+rkh.jam+' WIT';e.className=b?'bad':'';$('dot').className='dot '+(b?'no':rkh.jam?'ok':'')}

function dashboard(){var o=H,j=o.job;
 var pk=$('pj');pk.innerHTML=o.KJ.map(function(z){return'<option value="'+E(z.c)+'"'+(j&&z.c===j.c?' selected':'')+'>'+E(z.n)+'</option>'}).join('')||'<option>Belum ada pekerjaan</option>';pk.disabled=o.KJ.length<2;
 var kosongT=geser>0?'Belum ada rencana':'Belum ada RKH';
 set('kT',j?ha(j.p):'–');set('kTs',j?j.n:kosongT);set('kR',j?ha(j.q):'–');set('kRs',j?j.k+' dari '+j.j+' kegiatan diisi':kosongT);
 set('kP',j&&j.p?pct(j.q,j.p)+'%':'–');$('kPb').innerHTML=j?bar(j.q,j.p):'';set('kPs',j?(j.p>j.q?'Sisa '+ha(j.p-j.q):j.q>j.p?'Lebih '+ha(j.q-j.p):'Sesuai rencana'):kosongT);
 var u=jmlU(o.O),k=jmlU(o.K);set('kU',o.B.length?nf(u[0])+' unit':'–');set('kUs',o.B.length?nf(u[1])+' implement'+(k[0]?', '+k[0]+' breakdown':''):kosongT);kpiOp();
 /* aktivitas per pekerjaan */
 $('akt').innerHTML=o.KJ.map(function(z){return'<button type="button" class="ak" data-job="'+E(z.c)+'" aria-pressed="'+(j&&z.c===j.c)+'"><span class="a1"><b>'+E(z.n)+'</b><em>'+(z.p?pct(z.q,z.p)+'%':'–')+'</em></span>'+bar(z.q,z.p)+'<span class="a2">'+nf(z.q)+' dari '+ha(z.p)+(z.kode?'<i>'+z.kode+'</i>':'')+'</span></button>'}).join('')||kosong(kosongT+' dengan luas untuk '+(shift?NSH[shift]+' ':'')+'tanggal ini.');
 set('aktN',o.KJ.length?o.KJ.length+' pekerjaan':'');
 denah();
 if(window.GPAModul)GPAModul.kartuCuaca();
 /* RKH per asisten */
 var isiA=o.A.filter(function(a){return a.j}),of=o.A.filter(function(a){return!a.j});set('asgN',o.A.length?isiA.length+' dari '+o.A.length+' sudah mengisi':'');
 $('asg').innerHTML=(isiA.map(kartuA).join('')||kosong(kosongT+' dari asisten untuk '+(shift?NSH[shift]+' ':'')+'tanggal ini.'))+(isiA.length&&of.length?'<p class="blm"><b>Belum mengisi:</b> '+of.map(function(a){return E(a.n)}).join(', ')+'</p>':'');
 /* rekap: jumlah kegiatan, bukan jumlah hektar antarpekerjaan */
 var p=pct(o.nd,o.B.length),s=jmlU(o.S);$('arc').style.strokeDashoffset=(301.6*(1-Math.min(100,p)/100)).toFixed(1);$('arc').style.opacity=p?1:0;set('arcP',o.B.length?p+'%':'–');
 $('rk').innerHTML=[['Kegiatan selesai',o.nd+' dari '+o.B.length],['HK realisasi',n1(o.rhk)+' dari '+n1(o.hk)],['Implement bekerja',u[1]],['Breakdown',k[0]+' unit, '+k[1]+' implement',k[0]+k[1]?'no':''],['Standby',s[0]+' unit, '+s[1]+' implement']].map(function(r){return'<div><dt>'+r[0]+'</dt><dd class="'+(r[2]||'')+'">'+r[1]+'</dd></div>'}).join('');
 lokasi();tabelOp()}
function kartuA(a){var u=jmlU(a.un);return'<article class="asg"><header><span class="av">'+ini(a.n)+'</span><div><b>'+E(a.n)+'</b><small>'+E(a.sh.join(', ')||'Shift belum diisi')+'</small></div>'+pil(a.s,a.st)+'</header><p class="lk">'+E(a.lok.join(', ')||'Lokasi belum diisi')+'</p>'+a.J.slice(0,4).map(function(z){return'<div class="jb"><span>'+E(z.n)+'</span>'+(z.l?'<b>'+nf(z.q)+' / '+ha(z.p)+'</b>'+bar(z.q,z.p):'')+'</div>'}).join('')+(a.J.length>4?'<small>dan '+(a.J.length-4)+' pekerjaan lain</small>':'')+'<footer><span><b>'+nf(a.h)+'</b> HK</span><span><b>'+u[0]+'</b> unit</span><span><b>'+u[1]+'</b> implement</span></footer></article>'}
function kpiOp(){var sah=op.B&&op.tgl===tgl(),L=barisOp(),n=unikN(L.filter(function(x){return x.absen==='Hadir'}),'nik').length,s=unikN(L,'nik').length,b=unikN(L.filter(function(x){return x.absen==='Belum dikonfirmasi'}),'nik').length;
 set('kO',sah?nf(n)+' orang':'–');set('kOs',sah?'dari '+nf(s)+(b?', '+nf(b)+' belum diabsen':' orang terdaftar'):op.muat?'Memuat absensi…':op.galat?'Data operator belum terbaca':'Menunggu data')}

/* Denah petak: ukuran mengikuti luas baku, isi mengikuti progres. Bukan peta koordinat, karena koordinat paddock belum ada di database. */
function denah(){var L=H.G.filter(function(g){return jenisDenah==='semua'?g.s!=='ok':g.ini}),n=L.length,L2=L.slice(0,innerWidth<700?12:24);
 $('dn').innerHTML=L2.map(function(g){var p=g.ha?Math.min(100,g.d/g.ha*100):0;return'<button type="button" class="pt '+g.s+'" style="flex-grow:'+Math.max(4,Math.min(40,g.ha||6)).toFixed(1)+'" data-pad="'+E(g.lok)+'" aria-label="'+E(g.lok+', '+g.keg+', '+g.st)+'"><i style="height:'+p.toFixed(0)+'%"></i><b>'+E(g.lok)+'</b><span>'+E(g.keg+(g.ke>1?' ke-'+g.ke:''))+'</span><em>'+(g.ha?nf(g.d)+' dari '+ha(g.ha):ha(g.d+g.r))+'</em></button>'}).join('')||kosong(jenisDenah==='semua'?'Belum ada paddock yang sedang dikerjakan.':'Tidak ada paddock yang dikerjakan pada '+tglS(H.t)+'.');
 $('dnL').hidden=n<=L2.length;set('dnL','Lihat semua ('+n+')');['hari','semua'].forEach(function(k){$('dn-'+k).setAttribute('aria-pressed',String(jenisDenah===k))})}

/* Lokasi kerja: per staf, per mandor, per paddock */
function lokasi(){if(hal!=='dashboard')return;['staf','mandor','paddock'].forEach(function(k){$('lk-'+k).setAttribute('aria-pressed',String(tabLok===k))});
 if(tabLok==='staf')return tabel('lokT',{judul:'Lokasi kerja per staf',kolom:[['Staf'],['Lokasi'],['Pekerjaan'],['HK','r'],['Unit','r'],['Realisasi']],baris:H.A.filter(function(a){return a.j}).map(function(a){return[{h:'<b>'+E(a.n)+'</b>',v:a.n},a.lok.join(', '),a.J.map(function(z){return z.n+(z.l?' '+nf(z.q)+'/'+ha(z.p):'')}).join(', '),a.h,jmlU(a.un)[0],{h:pil(a.s,a.st),v:a.st}]}),kosong:'Belum ada RKH pada tanggal dan shift ini.'});
 if(tabLok==='mandor'){var M={};barisOp().forEach(function(x){var m=x.mandor||'Tanpa mandor',g=M[m]||(M[m]={n:m,s:{},h:{},o:{},l:{},u:{}});if(x.asisten)g.s[x.asisten]=1;g.o[x.nik]=1;if(x.absen==='Hadir')g.h[x.nik]=1;if(x.lokasi)String(x.lokasi).split(/[,;]/).forEach(function(v){if(v.trim())g.l[pdk(v)]=1});if(x.unit)g.u[x.unit]=1});var N=function(o){return Object.keys(o)};
  return tabel('lokT',{judul:'Lokasi kerja per mandor',kolom:[['Mandor'],['Staf'],['Lokasi'],['Hadir','r'],['Anggota','r'],['Unit']],baris:N(M).sort().map(function(m){var g=M[m];return[{h:'<b>'+E(m)+'</b>',v:m},N(g.s).join(', '),N(g.l).join(', '),N(g.h).length,N(g.o).length,N(g.u).join(', ')]}),kosong:pesanOp('Belum ada absensi atau tugas dari mandor pada tanggal ini.')})}
 tabel('lokT',{judul:'Lokasi kerja per paddock',kolom:[['Paddock'],['Pekerjaan'],['Staf'],['Unit dan implement'],['Rencana (ha)','r'],['Realisasi (ha)','r']],baris:H.B.slice().sort(function(a,b){return String(a.r.lok).localeCompare(String(b.r.lok))}).map(function(b){return[{h:'<b>'+E(pdk(b.r.lok)||'–')+'</b>',v:b.r.lok},b.r.keg,b.x.asl,alatT(opr(b.r)),has(b.r.luas)?num(b.r.luas):'',done(b.r)&&has(b.r.rluas)?num(b.r.rluas):'']}),kosong:'Belum ada RKH pada tanggal dan shift ini.'})}
function pesanOp(t){return op.muat?'Memuat data operator…':op.galat?op.galat:t}

/* Operator, unit, dan pekerjaan */
function tabelOp(){if(hal!=='dashboard')return;var L=kerjaOp(),q=$('oq').value,f=$('of').value,s=$('os').value,PK=unikN(L.map(function(x){return{p:pekerjaanOp(x)}}),'p').sort();
 var h='<option value="">Semua pekerjaan</option>'+PK.map(function(p){return'<option'+(p===f?' selected':'')+'>'+E(p)+'</option>'}).join('');if($('of').innerHTML!==h)$('of').innerHTML=h;f=$('of').value;
 var B=L.filter(function(x){return(!f||pekerjaanOp(x)===f)&&(!s||posisi(x)[0]===s)&&cocok(q,[x.nama,x.unit,x.implement,x.lokasi,x.mandor,x.asisten].join(' '))});
 $('opG').hidden=!op.galat||op.tgl>iso(wit());if(op.galat)$('opG').innerHTML='<b>Data operator belum terbaca.</b> '+E(op.galat)+' <button type="button" id="opU">Coba lagi</button> <a href="operator-monitoring.html">Buka Operator Monitoring</a>';
 tabel('opT',{judul:'Operator, unit, dan pekerjaan',batas:innerWidth<700?8:20,kolom:[['Operator'],['Unit'],['Pekerjaan'],['Paddock'],['Shift'],['Mandor'],['Jam kerja','r'],['Hasil'],['Status']],baris:B.map(function(x){var z=posisi(x),j=x.ts&&x.ts.jam?+x.ts.jam.OP||0:'';return[{h:'<b>'+E(x.nama)+'</b>',v:x.nama},[x.unit,x.implement].filter(Boolean).join(' + '),pekerjaanOp(x),x.lokasi,teksShift(x.shift),x.mandor,j,hasilOp(x),{h:pil(z[0],z[1]),v:z[1]}]}),kosong:pesanOp(L.length?'Tidak ada yang cocok dengan saringan ini.':'Mandor belum memberi tugas pada tanggal ini.')})}
function pekerjaanOp(x){return String(x.pekerjaan||x.manual||'').split(' · ')[0]}

/* ===== pemberitahuan: dihitung dari data, menuju halaman yang tepat ===== */
function tunda(){var o=H,T=[],nm=function(L,f){return L.slice(0,3).map(f).join(', ')+(L.length>3?' dan '+(L.length-3)+' lainnya':'')},k=jmlU(o.K),A=function(a){return a.n};
 if(k[0]+k[1])T.push(['no','unit',(k[0]?k[0]+' unit':'')+(k[0]&&k[1]?' dan ':'')+(k[1]?k[1]+' implement':'')+' breakdown',nm(o.K,function(y){return[y.u,y.m].filter(Boolean).join(' + ')})]);
 var lb=window.GPABreakdown?GPABreakdown.daftar():[];if(lb.length)T.push(['no','bd',lb.length+' laporan breakdown belum ditangani',nm(lb,function(x){return x.unit+' ('+x.keluhan+')'})]);
 var th=barisOp().filter(function(x){return x.p2h&&!x.p2h.boleh});if(th.length)T.push(['no','operator',th.length+' unit ditahan dari hasil P2H',nm(th,function(x){return x.unit})]);
 var blm=o.A.filter(function(a){return a.s==='tu'}),of=o.A.filter(function(a){return a.s==='of'}),le=o.G.filter(function(g){return g.s==='no'});
 if(geser<=0&&!shift&&of.length)T.push(['tu','asisten',of.length+' asisten belum mengisi RKH',nm(of,A)]);
 if(geser<=0&&blm.length)T.push(['tu','asisten',blm.length+' asisten belum lengkap realisasinya',nm(blm,A)]);
 if(le.length)T.push(['no','paddock',le.length+' pekerjaan melebihi luas baku',nm(le,function(g){return g.lok+' '+g.keg})]);
 if(data.tunggu)T.push(['sb','',data.tunggu+' pendaftar menunggu disetujui','Tab Pengguna di spreadsheet RKH']);
 var c=window.GPAModul&&GPAModul.ingat();if(c)T.push(['tu','cuaca',c.j,c.d]);return T}
function gambarTunda(){var T=tunda();$('nb').hidden=!T.length;set('nb',T.length);$('nl').innerHTML=T.map(function(a){return'<button type="button" class="at '+a[0]+'"'+(a[1]?' data-v="'+a[1]+'"':' disabled')+'><b>'+E(a[2])+'</b><small>'+E(a[3])+'</small></button>'}).join('')||kosong('Tidak ada yang tertunda.')}

/* ===== halaman lain ===== */
var halGambar={
 dashboard:dashboard,
 asisten:function(){var q=$('qa').value,f=$('fa').value;$('ca').innerHTML=H.A.filter(function(a){return(!f||a.s===f)&&cocok(q,a.n+' '+a.lok.join(' ')+' '+a.J.map(function(z){return z.n}).join(' '))}).map(kartuA).join('')||kosong('Tidak ada asisten yang cocok.')},
 paddock:function(){var q=$('qp').value,f=$('fp').value;tabel('tp',{judul:'Progres paddock',kolom:[['Paddock'],['Pekerjaan'],['Luas baku (ha)','r'],['Dikerjakan (ha)','r'],['Direncanakan (ha)','r'],['Progres'],['Terakhir'],['Status']],baris:H.G.filter(function(g){return(!f||g.s===f)&&cocok(q,g.lok+' '+g.lc+' '+g.keg+' '+g.w)}).map(function(g){return[{h:'<b>'+E(g.lok)+'</b>'+(g.lc?'<small>Blok LC '+E(g.lc)+'</small>':''),v:g.lok},g.keg+(g.ke>1?' ke-'+g.ke:''),g.ha||'',g.d,g.r,{h:bar(g.d,g.ha,g.s==='no'?'no':'')+(g.ha?'<small>'+pct(g.d,g.ha)+'%</small>':''),v:g.ha?pct(g.d,g.ha)+'%':''},{h:tglS(g.t)+'<small>'+E(g.w)+'</small>',v:g.t},{h:pil(g.s,g.st),v:g.st}]}),kosong:'Tidak ada paddock yang cocok.'})},
 pekerjaan:function(){var q=$('qk').value,f=$('fk').value;if(window.GPAModul)GPAModul.galeri(H.J,H.t.slice(0,7),H.t);set('jkj','Pekerjaan '+BL[+H.t.slice(5,7)-1]+' '+H.t.slice(0,4));
  tabel('tk',{judul:'Pekerjaan bulan berjalan',kolom:[['Pekerjaan'],['Opr Code'],['Jenis'],['Rencana (ha)','r'],['Realisasi (ha)','r'],['Progres'],['Kegiatan selesai']],baris:H.J.filter(function(j){return(!f||j.jn===f)&&cocok(q,j.keg+' '+(j.coa?j.coa.join(' '):''))}).map(function(j){return[{h:'<b>'+E(j.keg)+'</b>',v:j.keg},j.coa?j.coa[0]:{h:pil('tu','Belum dipadankan'),v:'Belum dipadankan'},j.jn,j.p,j.d,{h:bar(j.d,j.p)+'<small>'+(j.p?pct(j.d,j.p)+'%':'–')+'</small>',v:j.p?pct(j.d,j.p)+'%':''},j.k+' dari '+j.n]}),kosong:'Belum ada pekerjaan yang tercatat bulan ini.'})},
 unit:function(){var q=$('qu').value,f=$('fu').value,B=[],ada={},U=data.induk.unit||[],jn={};U.forEach(function(a){jn[String(a[0]).toLowerCase()]=[a[2],a[3]].filter(Boolean).join(' ')});
  [['no','Breakdown',H.K],['sb','Standby',H.S],['ok','Bekerja',H.O]].forEach(function(z){z[2].forEach(function(y){[y.u,y.m].forEach(function(c){if(c)ada[c.toLowerCase()]=1});B.push([z[0],z[1],y.u||'',y.m||'',jn[String(y.u||y.m).toLowerCase()]||'',y.w.x.asl,pdk(y.w.r.lok),y.w.r.keg])})});
  U.forEach(function(a){if((a[1]==='U'||a[1]==='I')&&!ada[String(a[0]).toLowerCase()])B.push(['of','Tidak ada di RKH',a[1]==='U'?a[0]:'',a[1]==='I'?a[0]:'',[a[2],a[3]].filter(Boolean).join(' '),'','',''])});
  var J=function(k){var L=B.filter(function(b){return b[0]===k});return[unikN(L,2).length,unikN(L,3).length]};$('ku').innerHTML=[['ok','Bekerja'],['no','Breakdown'],['sb','Standby'],['of','Tidak ada di RKH']].map(function(k){var j=J(k[0]);return'<button type="button" class="p kt '+k[0]+'" data-fu="'+k[0]+'" aria-pressed="'+(f===k[0])+'"><small>'+k[1]+'</small><b>'+nf(j[0])+' unit</b><small>'+nf(j[1])+' implement</small></button>'}).join('');
  tabel('tu',{judul:'Unit dan implement',kolom:[['Unit'],['Implement'],['Jenis'],['Asisten'],['Paddock'],['Pekerjaan'],['Status']],baris:B.filter(function(b){return(!f||b[0]===f)&&cocok(q,b.slice(1).join(' '))}).map(function(b){return[{h:'<b>'+E(b[2]||'–')+'</b>',v:b[2]},b[3],b[4],b[5],b[6],b[7],{h:pil(b[0],b[1]),v:b[1]}]}),kosong:'Tidak ada unit yang cocok.'})},
 jdops:function(){var L=gps();tabel('tj',{judul:'Unit JD Ops',kolom:[['Unit'],['Merek dan model'],['Implement'],['Paddock terakhir'],['Luas GPS (ha)','r'],['Tanggal'],['Status']],baris:L.filter(function(x){return cocok($('qj').value,x.k+' '+x.b+' '+x.pad+' '+x.i)}).map(function(x){return[{h:'<b>'+E(x.k)+'</b>',v:x.k},x.b,x.i,x.pad,x.ha||'',x.t?tglS(x.t):'',{h:pil(x.s[0],x.s[1]),v:x.s[1]}]}),kosong:'Daftar farm tractor belum ada di Master Aset.'});
  $('jdG').hidden=!!data.gps},
 rkh:function(){var q=$('qr').value,f=$('fr').value,d=$('fd').value,N=unikN(H.B.map(function(b){return b.x}),'asl').sort(),h='<option value="">Semua asisten</option>'+N.map(function(n){return'<option'+(n===f?' selected':'')+'>'+E(n)+'</option>'}).join('');if($('fr').innerHTML!==h)$('fr').innerHTML=h;f=$('fr').value;
  tabel('tr',{judul:'RKH dan Realisasi',kolom:[['Paddock'],['Pekerjaan'],['Asisten'],['Shift'],['Unit dan implement'],['RKH (ha)','r'],['Realisasi (ha)','r'],['Sisa (ha)','r'],['HK RKH','r'],['HK real','r'],['Status']],baris:H.B.filter(function(b){var k=done(b.r);return(!f||b.x.asl===f)&&(!d||(d==='sudah')===k)&&cocok(q,[b.x.asl,b.r.lok,b.r.keg,b.r.opr_code,alatT(opr(b.r))].join(' '))}).map(function(b){var r=b.r,k=done(r),l=luasR(b.x,r),z=!k?['tu','Belum realisasi']:beda(r)?['sb','Berbeda dari RKH']:['ok','Sesuai RKH'];return[{h:'<b>'+E(pdk(r.lok)||'–')+'</b>'+(l.b?'<small>Luas baku '+ha(l.b)+'</small>':''),v:r.lok},{h:E(r.keg)+(r.opr_code?'<small>'+E(r.opr_code)+'</small>':''),v:r.keg},b.x.asl,teksShift(b.x.shf),alatT(opr(r)),has(r.luas)?num(r.luas):'',k&&has(r.rluas)?num(r.rluas):'',l.s,num(r.hk)||'',k?num(r.rhk):'',{h:pil(z[0],z[1]),v:z[1]}]}),kosong:'Tidak ada RKH yang cocok pada tanggal dan shift ini.'});formatBAction()},
 cuaca:function(){if(window.GPAModul)GPAModul.cuaca()},
 kesehatan:function(){if(window.GPAModul)GPAModul.sehat()},
 unduh:function(){if(!halGambar.lp){halGambar.lp=1;GPALaporan.buka('',tgl())}else GPALaporan.gambar()},
 oprcode:function(){var q=$('qo').value,L=data.induk.opr||[];tabel('to',{judul:'Daftar Opr Code',kolom:[['Pekerjaan'],['Opr Code'],['Grup'],['Jenis']],baris:L.filter(function(a){return cocok(q,a.join(' '))}).map(function(a){return[{h:'<b>'+E(a[2])+'</b>',v:a[2]},a[1],a[0],a[3]]}),kosong:L.length?'Tidak ada kode yang cocok.':'Daftar Opr Code datang dari server integrasi, yang sekarang belum menjawab. Data RKH tetap tampil.'})},
 aset:function(){var q=$('qs').value;tabel('ta',{judul:'Daftar unit dan implement',kolom:[['Kode'],['Kelompok'],['Jenis'],['Model'],['Merek'],['Kondisi']],baris:(data.induk.unit||[]).filter(function(a){return cocok(q,a.join(' '))}).map(function(a){return[{h:'<b>'+E(a[0])+'</b>',v:a[0]},/^(I|Implement)$/i.test(a[1])?'Implement':'Unit',a[2],a[3],a[4],a[5]]}),kosong:'Tidak ada aset yang cocok.'})},
 master:function(){$('ms').innerHTML=SHEET.map(function(s){return'<section class="p"><h2>'+s[0]+'</h2><p class="mut">'+s[1]+'</p><div class="ln">'+s[3].map(function(a){var u='https://docs.google.com/spreadsheets/d/'+s[2];return'<div><b>'+a[0]+'</b><a class="b" target="_blank" rel="noopener" href="'+u+'/edit'+(a[1]===''?'':'#gid='+a[1])+'">Buka</a><a class="b" target="_blank" rel="noopener" href="'+u+'/export?format=xlsx'+(a[1]===''?'':'&gid='+a[1])+'">Unduh Excel</a></div>'}).join('')+'</div></section>'}).join('')},
 operator:function(){bingkai()},otomatis:function(){bingkaiData('otomatis','auto','RKH Otomatis')},ameliorant:function(){bingkaiData('ameliorant','auto','Ameliorant')},bkm:function(){bingkaiData('bkm','bkm','')}
};
/* Alamat sheet sama dengan menu Data di dashboard berjalan. Isinya tetap dijaga izin akun Google. */
var SHEET=[['Database utama LD','Satu sumber untuk RKH, absensi, tugas, P2H, timesheet, dan BBM','1EX3EaAKV7RpJjUpROteoXX0dn-lGcc0846x7xWj0Q6I',[['RKH',2090975728],['Unit dan implement',2124882999],['Opr Code',949990388],['Padanan Opr Code',190260103],['Paddock',141314220],['Pekerjaan',1625206374],['WO',377300751],['Ameliorant',1582032291],['Material Code',280631015],['Pasangan unit dan implement',190260104],['RKB dan RKT',551185192],['Paddock Referensi',1376237640]]],['LD Kelola','Laporan breakdown, servis, suku cadang, BAST, dan permintaan barang','15HQuEWkutthmcB1x2Cs7EppN3lAsbgZH0xTnIpjLa7g',[['Semua tab','']]],['BKM','Buku kerja mandor, database terpisah','1QnkMI0Q7pOvc49yTm_aaKwvvkHJ98J-bmiq4yQndg7g',[['Dashboard BKM',1893856132],['BKM Mandor',180699772],['BKM Bahan',1762826943],['Rekap Absensi',1603858074]]]];
function gps(){var G=data.gps,W={},IM={};if(G){(G.im||[]).forEach(function(a){IM[String(a[0]).toUpperCase()]=a[1]});(G.w||[]).forEach(function(r){var k=uJD(r[4]);if(!k.u)return;var c=W[k.u];if(!c||r[1]>c.t)c=W[k.u]={t:r[1],pad:r[2]||'',i:k.i,ha:0};if(r[1]===c.t)c.ha+=num(r[5])})}
 return(data.induk.unit||[]).filter(function(a){return a[1]==='U'&&/tr\d/i.test(a[0])}).map(function(a){var u=String(a[0]).toUpperCase(),jd=/deere/i.test(a[4]||''),w=jd?W[u]:null;return{k:a[0],b:[a[4],a[3]].filter(Boolean).join(' '),i:w?IM[w.i]||w.i:'',pad:w?pdk(w.pad):'',ha:w?w.ha:0,t:w?w.t:'',s:!jd?['of','Bukan John Deere']:w&&w.t===H.t?['ok','Bekerja']:w?['sb','Terakhir '+tglS(w.t)]:['of','Belum terekam']}}).sort(function(a,b){return b.t.localeCompare(a.t)||a.k.localeCompare(b.k)})}
/* pembanding GPS untuk laporan "RKH dibanding GPS JD Ops" */
function gpsBanding(){var G=data.gps,C={},P=petaPad(),bl=H.t.slice(0,7);if(!G)return[];var PK=(G.pk||[]).map(function(a){return[kn(a[0]),a[1]]});
 G.w.forEach(function(r){if(r[1].slice(0,7)!==bl||r[5]<.05)return;var p=P[kn(r[2])],k=kJD(r[3]),pk='';PK.some(function(a){if(kn(k).indexOf(a[0])===0){pk=a[1];return true}});var c=kn(r[2])+'|'+(pk?kn(pk):kn(k)),o=C[c]||(C[c]={l:p?p.s:pdk(r[2]),k:k,pk:pk,g:0,r:0,ad:0,t:''});o.g+=r[5];if(r[1]>o.t)o.t=r[1]});
 data.rkh.forEach(function(x){if(x.tgl.slice(0,7)!==bl)return;x.rows.forEach(function(r){var p=P[kn(r.lok)],o=C[kn(p?p.n:r.lok)+'|'+kn(r.keg)];if(o){o.ad=1;if(done(r))o.r+=num(r.rluas)}})});
 return Object.keys(C).map(function(c){var o=C[c],d=o.r-o.g;o.s=!o.pk?['of','Belum dipadankan']:!o.ad?['no','Tidak ada di RKH']:!o.r?['tu','Belum realisasi']:Math.abs(d)<=Math.max(.5,o.g*.05)?['ok','Cocok']:['tu',(d>0?'RKH lebih ':'RKH kurang ')+n1(Math.abs(d))+' ha'];return o}).sort(function(a,b){return b.g-a.g})}

/* ===== menu ===== */
var JUDUL={dashboard:'Dashboard',asisten:'Asisten & Staf',paddock:'Paddock',pekerjaan:'Pekerjaan',unit:'Unit & Implement',jdops:'Unit JD Ops',rkh:'RKH & Realisasi',cuaca:'Cuaca',kesehatan:'Kesehatan Unit',unduh:'Unduh & Cetak',operator:'Operator Monitoring',oprcode:'Daftar Opr Code',aset:'Daftar Unit',master:'Master Data',otomatis:'RKH Otomatis & Ekspor',ameliorant:'Ameliorant',bkm:'BKM & Rekap HK'};
var ID={cuaca:'h-cuaca',kesehatan:'h-sehat',unduh:'h-laporan'},TANPA_TGL={cuaca:1,kesehatan:1,unduh:1,operator:1,oprcode:1,aset:1,master:1,otomatis:1,ameliorant:1,bkm:1},TANPA_SHIFT={paddock:1,pekerjaan:1,jdops:1};
function buka(v,cari){if(!JUDUL[v])v='dashboard';hal=v;Object.keys(JUDUL).forEach(function(k){var e=$(ID[k]||'v-'+k);if(e)e.hidden=k!==v});
 D.querySelectorAll('.sisi [data-v]').forEach(function(b){if(b.dataset.v===v)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 set('jd',JUDUL[v]);$('fil').hidden=!!TANPA_TGL[v];$('shf').hidden=!!TANPA_SHIFT[v];D.body.classList.toggle('opr',(['operator','otomatis','ameliorant','bkm'].indexOf(v)>=0));laci(false);$('ntf').close&&$('ntf').open&&$('ntf').close();
 if(cari!==undefined&&$('qp'))$('qp').value=cari;try{if(location.hash.slice(1)!==v)history.pushState(null,'',v==='dashboard'?location.pathname+location.search:'#'+v)}catch(e){}
 D.title=(v==='dashboard'?'':JUDUL[v]+' | ')+'GPA Land';if(data)gambar();scrollTo(0,0)}
function laci(b){$('sb').classList.toggle('op',b);$('ov').hidden=!b;$('hb').setAttribute('aria-expanded',String(b))}

/* ===== persetujuan: memakai layar Operator Monitoring yang sudah berjalan, dengan akun yang sama ===== */
function bingkai(){if($('fOp'))return $('fOp');var f=D.createElement('iframe');f.id='fOp';f.title='Operator Monitoring';f.src='operator-monitoring.html';$('v-operator').append(f);f.addEventListener('load',function(){warnaBingkai(f,'operator')});return f}
function apiSetuju(){try{return $('fOp')&&$('fOp').contentWindow.GPASetuju||null}catch(e){return null}}
async function hitungSetuju(paksa){if(!kode||!data)return;bingkai();var a=apiSetuju();if(!a||setuju.sibuk||D.hidden||(!paksa&&Date.now()-setuju.pada<120000))return;setuju.sibuk=true;try{setuju.n=await a.jumlah();setuju.pada=setuju.n===null?Date.now()-110000:Date.now()}catch(e){setuju.pada=Date.now()-90000}setuju.sibuk=false;barSetuju()}
function barSetuju(){var n=setuju.n,b=$('stj');b.classList.toggle('ada',!!n);set('stN',n===null?'–':n);set('stT',n===null?(op.galat?'Akun ini belum masuk Operator Monitoring':'Memeriksa persetujuan…'):n?'menunggu persetujuan':'Tidak ada yang menunggu persetujuan');$('stB').hidden=!n}
function el(t,x,k){var e=D.createElement(t);if(x)e.textContent=x;if(k)e.className=k;return e}
function kabar(t,m){set('sjK',t||'');$('sjK').className=m?'bad':''}
async function isiSetuju(){var a=apiSetuju(),w=$('sjI'),L;if(!a)return;if(!w.childElementCount)w.replaceChildren(el('p','Memuat…'));
 try{L=await a.daftar()}catch(e){kabar(e.message,true);var u=el('button','Coba lagi');u.type='button';u.onclick=function(){kabar();w.replaceChildren();isiSetuju()};return w.replaceChildren(u)}
 set('sjJ',L.length?'Menunggu persetujuan: '+L.length:'Semua sudah disetujui');
 w.replaceChildren.apply(w,L.map(function(x){var k=el('div','','sj'),d=el('div','','du'),p=el('button','Periksa');p.type='button';p.onclick=function(){$('sjD').close();buka('operator');x.periksa()};k.append(el('b',x.judul),el('small',x.ket),el('p',x.isi));if(x.rinci)k.append(el('p',x.rinci));if(x.awas)k.append(el('p',x.awas,'aw'));d.append(p);
  if(x.tombol){var y=el('button',x.tombol,'pri');y.type='button';y.setAttribute('aria-label',x.tombol+' '+x.judul+' '+x.ket);y.onclick=async function(){w.querySelectorAll('button').forEach(function(b){b.disabled=true});y.textContent='Memproses…';kabar();try{await x.setujui();kabar((x.tombol==='Sahkan'?'Disahkan: ':'Disetujui: ')+x.ket);a.segar()}catch(e){kabar(e.message,true)}await isiSetuju();hitungSetuju(true)};d.append(y)}k.append(d);return k}))}

/* ===== masuk dan mengambil data ===== */
function gerbang(t){$('app').hidden=true;$('gate').hidden=false;set('gm',t||'');$('gk').value=kode}
function minta(url,isi,ms,cb){var x=new XMLHttpRequest();x.open('POST',url);x.timeout=ms;x.onload=function(){var j=null;try{j=JSON.parse(x.responseText)}catch(e){}cb(j)};x.onerror=x.ontimeout=function(){cb(null)};x.send(JSON.stringify(isi))}
function ambil(baru){if(rkh.jalan||!kode)return;rkh.jalan=true;$('rl').disabled=true;if(data)status();
 function selesai(j){rkh.jalan=false;$('rl').disabled=false;$('gb').disabled=false;
  if(!j||!j.ok){if(j&&(j.kode==='kode'||j.kode==='belum')){data=null;return gerbang(j.pesan)}rkh.galat=j?j.pesan||'Server RKH menolak permintaan.':'Tidak ada koneksi ke server RKH.';if(data)status();else set('gm',rkh.galat+' Coba lagi.');return}
  if(baru)ls(KK,kode);var n=wit();rkh.jam=p2(n.getUTCHours())+'.'+p2(n.getUTCMinutes());rkh.galat='';rkh.integrasi=!!j.integrasi;if(j.data){data=j.data;data.induk=data.induk||{};data.rkh=data.rkh||[];
   /* Simpanan ini dipakai bersama halaman RKH, jadi hanya diisi jawaban server RKH asli. */
   if(!j.integrasi)ls(KC,{hash:j.hash||'',data:data});satukan(data)}
  $('gate').hidden=true;$('app').hidden=false;gambar();if(baru||op.tgl!==tgl())ambilOp(baru)}
 function cadangan(){minta(RKH_API,{aksi:'baca',kode:kode,hash:''},60000,selesai)}
 if(Date.now()<rkh.coba)return cadangan();
 minta(RKH_INTEGRASI,{aksi:'bacaIntegrasiLD',kode:kode},18000,function(j){if(j&&j.integrasi==='LD-2026-12-26'&&j.ok&&j.data)return selesai(j);rkh.coba=Date.now()+300000;cadangan()})}
function pindahT(n){geser=n;pilJob='';gambar();ambilOp()}

/* ===== tombol ===== */
$('gf').onsubmit=function(e){e.preventDefault();kode=$('gk').value.trim();if(!kode)return set('gm','Isi kode masuk dulu.');$('gb').disabled=true;set('gm','Memeriksa kode…');ambil(true)};
$('mn').onclick=function(){pindahT(geser-1)};$('pl').onclick=function(){pindahT(geser+1)};$('hi').onclick=function(){pindahT(0)};
$('td').onchange=function(){if(this.value)pindahT(Math.round((Date.parse(this.value)-Date.parse(iso(wit())))/864e5))};$('tgB').onclick=function(){$('td').value=tgl();try{$('td').showPicker()}catch(e){$('td').focus()}};
$('rl').onclick=function(){ambil();op.tolak='';ambilOp(true);setuju.pada=0;hitungSetuju(true)};
$('shf').onclick=function(e){var b=e.target.closest('[data-s]');if(b){shift=b.dataset.s;gambar()}};
$('pj').onchange=function(){pilJob=this.value;gambar()};
$('hb').onclick=function(){laci(!$('sb').classList.contains('op'))};$('ov').onclick=function(){laci(false)};
$('bl').onclick=function(){$('ntf').showModal()};$('stB').onclick=function(){kabar();$('sjI').replaceChildren();$('sjD').showModal();isiSetuju()};
$('kl').onclick=function(){if((ls('rkh-gpa-antre')||[]).length){set('klK','Belum bisa keluar: ada RKH di perangkat ini yang belum terkirim.');return}try{localStorage.removeItem(KK);localStorage.removeItem(KC)}catch(e){}location.href=location.pathname};
/* Tema tersimpan di perangkat; satu dashboard untuk semua pilihan. */
var THEMES={emas:'Hijau Emas (V2)',terang:'Hijau Terang',hutan:'Hutan',biru:'Biru Industrial',krem:'Krem Lahan',gelap:'Gelap Malam',kontras:'Kontras Tinggi'};
function warnaBingkai(f,m){try{var d=f.contentDocument;if(!d||!d.head)return;var c=getComputedStyle(D.documentElement),p=function(x){return c.getPropertyValue('--'+x).trim()},s=d.getElementById('gpa-warna-v2');if(!s){s=d.createElement('style');s.id='gpa-warna-v2';d.head.appendChild(s)};var root=':root{color-scheme:'+c.colorScheme+';--bg:'+p('bg')+';--ink:'+p('ink')+';--mut:'+p('mut')+';--redup:'+p('mut')+';--line:'+p('bd')+';--garis:'+p('bd')+';--green:'+p('act')+';--hijau:'+p('act')+';--tua:'+p('sb')+';--card:'+p('pan')+';--kartu:'+p('pan')+';--muda:'+p('pan2')+';--lunak:'+p('pan2')+';--diatas:'+p('on')+'}';s.textContent=root+(m==='operator'?'':('html,body{background:'+p('bg')+'!important;color:'+p('ink')+'}.card,.metric,table,button,input,select,a.linkbtn,a.btn,.sheet,.sheetlinks a,.assetbox{background:'+p('pan')+'!important;color:'+p('ink')+'!important;border-color:'+p('bd')+'!important}button.primary,.btn.primary{background:'+p('act')+'!important;color:'+p('on')+'!important}td,.tablewrap{border-color:'+p('bd')+'!important}th,.state,.sheet .symbol,.notice{background:'+p('pan2')+'!important;color:'+p('ink')+'!important;border-color:'+p('bd')+'!important}.mut,.muted,.metric small,.sheetlinks small,.empty,.assetbox small,.header p,.sheet p{color:'+p('mut')+'!important}'))}catch(e){}}
function bingkaiData(id,m,k){var host=$('v-'+id),raw=$('gpaPayloads');if(!host||!raw||host.firstElementChild)return;var f=D.createElement('iframe');f.id='f-'+id;f.className='data-frame';f.title=JUDUL[id];f.addEventListener('load',function(){warnaBingkai(f,m);if(m==='auto')try{f.contentWindow.gpaAutoView(k)}catch(e){}});var b=JSON.parse(raw.textContent)[m];f.srcdoc=new TextDecoder('utf-8').decode(Uint8Array.from(atob(b),function(a){return a.charCodeAt(0)}));host.appendChild(f)}
function tema(t){if(!THEMES[t])t='emas';D.documentElement.dataset.t=t;ls(KTM,t);set('tmT','Tema: '+THEMES[t]);if($('temaP'))$('temaP').value=t;[['fOp','operator'],['f-otomatis','auto'],['f-ameliorant','auto'],['f-bkm','bkm']].forEach(function(a){if($(a[0]))warnaBingkai($(a[0]),a[1])});if(data&&hal==='dashboard')gambar()}
function bukaTema(){if(!$('temaD'))return tema(D.documentElement.dataset.t==='emas'?'terang':'emas');if($('ntf').open)$('ntf').close();$('temaD').showModal()}
$('tm').onclick=bukaTema;if($('temaB'))$('temaB').onclick=bukaTema;if($('temaGate'))$('temaGate').onclick=bukaTema;if($('temaP'))$('temaP').onchange=function(){tema(this.value)};tema(ls(KTM)||'emas');
D.addEventListener('click',function(e){var x=e.target,b;if(!x.closest)return;
 if(x.id==='opU'){op.tolak='';return ambilOp(true)}
 if((b=x.closest('dialog'))&&(x===b||x.closest('[data-tutup]')))return b.close();
 if(b=x.closest('[data-v]')){if(b.dataset.v==='bd'){$('ntf').close();return GPABreakdown.buka()}return buka(b.dataset.v)};if(b=x.closest('[data-pad]'))return buka('paddock',b.dataset.pad);
 if(b=x.closest('[data-job]')){pilJob=b.dataset.job;return gambar()}if(b=x.closest('[data-unduh]'))return unduhTabel(b.dataset.unduh);
 if(b=x.closest('[data-dn]')){jenisDenah=b.dataset.dn;return denah()}if(b=x.closest('[data-lk]')){tabLok=b.dataset.lk;return lokasi()}
 if(b=x.closest('[data-fu]')){$('fu').value=$('fu').value===b.dataset.fu?'':b.dataset.fu;return gambar()}
 if(b=x.closest('[data-lagi]')){var o=TB[b.dataset.lagi];o.batas=(o.batas||60)+60;tabel(b.dataset.lagi,o)}});
[['qa','fa'],['qp','fp'],['qk','fk'],['qu','fu'],['qj'],['qr','fr','fd'],['qo'],['qs']].forEach(function(a){a.forEach(function(i){$(i).addEventListener(/^q/.test(i)?'input':'change',function(){if(data)halGambar[hal]()})})});
['oq','of','os'].forEach(function(i){$(i).addEventListener(i==='oq'?'input':'change',function(){if(data)tabelOp()})});
/* Mode TV: menu disembunyikan, halaman bergulir sendiri */
function setTv(b){tv=b;D.body.classList.toggle('tv',b);if(b&&D.documentElement.requestFullscreen)D.documentElement.requestFullscreen().catch(function(){});if(!b&&D.fullscreenElement)D.exitFullscreen();if(b)buka('dashboard')}
$('tv').onclick=function(){setTv(!tv)};D.addEventListener('fullscreenchange',function(){if(!D.fullscreenElement&&tv)setTv(false)});
setInterval(function(){if(!tv)return;var e=D.scrollingElement;if(e.scrollTop+innerHeight>=e.scrollHeight-8)scrollTo({top:0});else scrollBy({top:innerHeight*.8,behavior:'smooth'})},12000);
addEventListener('gpa-breakdown',function(){if(data&&H)gambarTunda()});
addEventListener('popstate',function(){buka(location.hash.slice(1)||'dashboard')});
var hr=iso(wit());function detik(){var d=wit();set('jam',p2(d.getUTCHours())+'.'+p2(d.getUTCMinutes())+' WIT');if(iso(d)!==hr){hr=iso(d);if(data)pindahT(0)}}
detik();setInterval(detik,1000);
setInterval(function(){if(!D.hidden&&data){ambil();if(!op.muat&&geser<=0)ambilOp()}},120000);
D.addEventListener('visibilitychange',function(){if(!D.hidden&&data){ambil();hitungSetuju()}});
var tr;addEventListener('resize',function(){clearTimeout(tr);tr=setTimeout(function(){if(data&&hal==='dashboard')denah()},200)});

var MODUL={data:function(){return data},E:E,num:num,nf:nf,has:has,kn:kn,iso:iso,wit:wit,plus:plus,tglS:tglS,tglP:tglP,done:done,bd:bd,opr:opr,jmlU:jmlU,petaPad:petaPad,luas:luasR,jns:jns,beda:beda,cocok:cocok,TANPA:TANPA,gps:function(){return gpsBanding()},segar:function(){if(!data||!H)return;if(hal==='dashboard')GPAModul.kartuCuaca();else if(/cuaca|kesehatan|pekerjaan/.test(hal))halGambar[hal]();gambarTunda()}};
GPALaporan.pasang(MODUL);GPAModul.pasang(MODUL);
buka(location.hash.slice(1)||'dashboard');
if(kode){var c=ls(KC);if(c&&c.data&&c.data.rkh){data=satukan(c.data);$('app').hidden=false;gambar()}else gerbang('Memuat data…');ambil();ambilOp()}else gerbang();
setTimeout(function(){hitungSetuju();setInterval(hitungSetuju,5000)},3000);
})();
