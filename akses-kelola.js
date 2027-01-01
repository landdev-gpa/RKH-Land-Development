// Panel "Kelola akun" di app.html. Hanya tampil bila server mengenali sesi sebagai pengelola.
// Semua teks dari server ditulis lewat textContent, tidak pernah sebagai HTML.
(()=>{
 const LAYANAN='https://vbhkgmnadjylbrntecfy.supabase.co/functions/v1/gpa-ld-access',el=i=>document.getElementById(i)
 const STATUS={belum_daftar:'Belum mendaftar',belum_konfirmasi:'Belum konfirmasi email',menunggu:'Menunggu persetujuan',menunggu_hp:'Disetujui · HP belum didaftarkan',aktif:'Aktif',nonaktif:'Nonaktif',ditutup:'Akses ditutup'}
 const AKSI={menunggu:[['setujui','Setujui'],['tutup','Tolak']],menunggu_hp:[['tutup','Tutup akses']],aktif:[['hp_baru','Izinkan HP baru'],['tutup','Tutup akses']],belum_daftar:[['tutup','Tutup akses']],belum_konfirmasi:[['tutup','Tutup akses']],ditutup:[['buka','Buka akses']]}
 const TANYA={hp_baru:n=>`Lepas HP lama milik ${n}? Ia harus mendaftarkan HP baru saat masuk berikutnya.`,tutup:n=>`Tutup akses ${n}? Ia tidak bisa masuk sampai dibuka lagi.`}
 let sesi=null,sibuk=false
 const pesan=(t='',galat=false)=>{const p=el('kPesan');p.textContent=t;p.classList.toggle('error',galat)}
 async function minta(op,isi={}){
  const r=await fetch(LAYANAN,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',cache:'no-store',redirect:'error',body:JSON.stringify({action:'kelola',op,session:sesi,...isi}),signal:AbortSignal.timeout(35e3)}).catch(()=>{throw Error('Layanan belum terhubung. Periksa internet lalu coba lagi.')})
  const d=await r.json().catch(()=>({}))
  if(!r.ok||d.error||!Array.isArray(d.daftar))throw Error(d.error||'Layanan belum tersedia.')
  return d
 }
 function gambar(d){
  const tunggu=d.daftar.filter(x=>x.status==='menunggu').length
  el('kRingkas').textContent=d.daftar.length+' orang di daftar'+(tunggu?' · '+tunggu+' menunggu persetujuan':'')
  el('kDaftar').replaceChildren(...d.daftar.map(x=>{
   const li=document.createElement('li'),siapa=document.createElement('div'),nama=document.createElement('b'),rinci=document.createElement('small'),st=document.createElement('span'),tombol=document.createElement('div')
   nama.textContent=x.name;rinci.textContent=x.email+(x.id?' · ID '+x.id:'');st.textContent=STATUS[x.status]||x.status;st.className='kSt '+x.status
   siapa.append(nama,rinci,st);tombol.className='kAksi'
   for(const[op,label]of AKSI[x.status]||[]){
    if(op==='tutup'&&x.email===d.saya)continue
    const b=document.createElement('button');b.type='button';b.textContent=label;if(op==='setujui')b.className='utama'
    b.onclick=()=>jalankan(op,{email:x.email},x.name);tombol.append(b)
   }
   li.append(siapa,tombol);return li
  }))
  el('kelola').hidden=false
 }
 async function jalankan(op,isi,nama){
  if(!sesi||sibuk)return false
  if(TANYA[op]&&!confirm(TANYA[op](nama)))return false
  const s=sesi;sibuk=true;pesan('Memproses…')
  try{const d=await minta(op,isi);if(s!==sesi)return false;gambar(d);pesan(op==='lihat'?'':'Tersimpan.');return true}
  catch(e){if(s===sesi)pesan(e.message,true);return false}
  finally{sibuk=false}
 }
 function tutup(){sesi=null;el('kelola').hidden=true;el('kDaftar').replaceChildren();el('kRingkas').textContent='';pesan()}
 addEventListener('gpa-sesi',async e=>{
  tutup();if(typeof e.detail!=='string')return
  const s=sesi=e.detail
  try{const d=await minta('lihat');if(s===sesi)gambar(d)}catch{/* bukan pengelola atau layanan belum siap: panel tetap tersembunyi */}
 })
 el('logout').addEventListener('click',tutup)
 el('kTambah').addEventListener('submit',async e=>{
  e.preventDefault()
  const name=el('kNama').value.trim().replace(/\s+/g,' '),email=el('kEmail').value.trim().toLowerCase()
  if(name.length<2||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))return pesan('Isi nama dan alamat email yang benar.',true)
  if(await jalankan('tambah',{email,name})){el('kNama').value='';el('kEmail').value=''}
 })
})()
