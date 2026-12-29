export const NAV=[['overview','◉','Ringkasan'],['field','▦','Areal & GIS'],['activities','▤','Kegiatan & Opr Code'],['weather','☀','Cuaca Sermayam'],['operations','▥','Plan vs Actual'],['fleet','▰','Fleet & workshop'],['cost','▤','Biaya & laporan'],['tasks','☑','Jadwal & tugas'],['records','▱','Data lokal']];
export const CODES=[
['10306121','Harrowing','Mekanis','Traktor + offset harrow','Pengolahan dan penghancuran bongkah tanah.'],
['10306122','Scooping','Mekanis','Traktor / alat sesuai penugasan','Pengumpulan material atau perataan sesuai metode lapangan.'],
['10306123','Ripping','Mekanis','Traktor + deep ripper','Pemecahan lapisan tanah sesuai spesifikasi kerja.'],
['10306124','Grubbing','Mekanis','Traktor + spring grubber','Pengolahan tanah dengan tine / grubber.'],
['10306125','Manual Picking','Manual','Tenaga kerja manual','Pengambilan sisa akar, kayu atau material sesuai standar.'],
['10306126','Wood Mulching','Mekanis','Traktor + wood mulcher','Pencacahan sisa vegetasi dan kayu.'],
['10306127','Zonal','Mekanis','Traktor + zonal ripper','Pengolahan jalur tanah sesuai desain.'],
['10306128','Bed Forming','Mekanis','Traktor + bed former','Pembentukan bed berdasarkan rencana pekerjaan.'],
['10307129','EC Soil Mapping','Survei','Peralatan EC / GPS','Pemetaan konduktivitas tanah untuk perencanaan.'],
['10308130','Manual Ameliorant Application','Manual','Tenaga kerja manual','Aplikasi ameliorant sesuai arahan agronomi.'],
['10308131','Ameliorant Application','Mekanis','Unit aplikasi / spreader','Aplikasi ameliorant mekanis sesuai takaran resmi.'],
['10308132','Filter Cake Broadcasting','Mekanis','Unit broadcaster','Penyebaran filter cake sesuai rencana.'],
['10308133','Ash Broadcasting','Mekanis','Unit broadcaster','Penyebaran abu sesuai rencana.'],
['10309134','Material Loading/Unloading','Support','Loader / unit penugasan','Muat dan bongkar material.'],
['10309135','Ameliorant Transport','Support','Unit transport','Mobilisasi ameliorant.'],
['10309136','Machinery Transport','Support','Lowbed / transport','Mobilisasi mesin dan alat.'],
['10309137','Workforce Transport','Support','Transport tenaga kerja','Mobilisasi tenaga kerja.'],
['10309113','Support Operations','Support','Sesuai penugasan','Dukungan operasional Land Development.']];
export const BLOCKS=[
{code:'SIM-F1-A',area:24.0,progress:92,activity:'Harrowing',status:'Proses'},
{code:'SIM-F2-B',area:30.5,progress:75,activity:'Ripping',status:'Proses'},
{code:'SIM-F3-C',area:20.0,progress:54,activity:'Manual Picking',status:'Proses'},
{code:'SIM-F4-D',area:31.0,progress:100,activity:'Bed Forming',status:'Selesai'},
{code:'SIM-F5-E',area:20.0,progress:70,activity:'Wood Mulching',status:'Proses'}];
export const FORM_CODES=CODES.map(x=>x[0]+' · '+x[1]);
export const FORMS={
weather:{title:'Catatan cuaca lapangan',fields:[['location','Lokasi / pos hujan','text'],['rain','Curah hujan (mm)','number'],['temp','Suhu (°C)','number'],['workability','Kondisi kerja',['Layak berdasarkan pemeriksaan lapangan','Terbatas','Tunda / inspeksi']],['notes','Catatan / jam pengukuran','textarea']]},
field:{title:'Progres paddock',fields:[['paddock','Paddock','text'],['area','Luas baku (ha)','number'],['actual','Luas pekerjaan hari ini (ha)','number'],['activity','Opr Code / pekerjaan',FORM_CODES],['notes','Catatan','textarea']]},
activity:{title:'Dokumentasi kegiatan LD',fields:[['activity','Opr Code / pekerjaan',FORM_CODES],['location','Paddock / lokasi','text'],['plan','Target pekerjaan','number'],['actual','Realisasi pekerjaan','number'],['unit','Satuan',['Ha','HM','HK','Ton','Trip','Unit']],['pic','PIC / kode mandor','text'],['equipment','Kode unit / jumlah tenaga kerja','text'],['notes','Catatan kondisi / hasil','textarea']]},
task:{title:'Jadwal pekerjaan',fields:[['job','Opr Code / pekerjaan',FORM_CODES],['paddock','Lokasi / unit','text'],['pic','PIC (kode)','text'],['due','Target tanggal','date'],['priority','Prioritas',['Normal','Tinggi','Kritis']],['notes','Catatan','textarea']]},
cost:{title:'Rekap biaya operasional',fields:[['coa','Opr Code / pekerjaan',FORM_CODES],['cost','Biaya (Rp)','number'],['ha','Realisasi (ha)','number'],['hm','HM efektif','number'],['notes','Catatan','textarea']]}
};
