const select=(label,options)=>({label,options});
const number=(label)=>({label,type:"number"});
const text=(label)=>({label,type:"text"});
export const MODULES={
 p2h:{label:"P2H",fields:{engine_oil:select("Oli mesin",["Baik","Rusak"]),coolant:select("Coolant",["Baik","Rusak"]),tires:select("Ban",["Baik","Rusak"]),brakes:select("Rem",["Baik","Rusak"]),steering:select("Kemudi / tie rod",["Baik","Rusak"]),fuel_filter:select("Filter solar",["Baik","Bocor"]),pto:select("PTO",["Baik","Rusak","Belum digunakan"]),scv:select("SCV",["Baik","Rusak","Belum digunakan"]),greasing:select("Greasing",["Selesai","Belum","Bukan jadwal"]),result:select("Hasil pemeriksaan",["Layak","Jangan operasikan - lapor mandor"])}},
 timesheet:{label:"Timesheet",fields:{hm_start:number("HM awal"),hm_end:number("HM akhir"),area:number("Realisasi (Ha)"),implement:text("Kode implement"),activity:text("Pekerjaan"),paddock:text("Paddock"),effective:number("Jam efektif"),standby:number("Jam standby")}},
 attendance:{label:"Absensi Mandor",roles:["mandor","assistant","manager","admin"],fields:{operator:text("Kode operator"),presence:select("Kehadiran",["Hadir","Mangkir","Izin","P1","Sakit"]),assignment:text("Penugasan")}},
 breakdown:{label:"Breakdown",fields:{component:text("Komponen"),severity:select("Kondisi",["Rusak","Bisa digunakan tetapi butuh sparepart","Baik bisa digunakan"]),description:text("Kerusakan"),hm:number("HM saat kejadian"),location:text("Lokasi")}},
 fuel:{label:"Fuel",fields:{liters:number("BBM (liter)"),hm:number("HM"),activity:text("Kegiatan"),location:text("Lokasi")}},
 maintenance:{label:"Maintenance",roles:["mandor","assistant","manager","admin"],fields:{service:text("Pekerjaan maintenance"),hm:number("HM"),next_hm:number("HM service selanjutnya"),condition:select("Status",["Selesai","Belum selesai","Menunggu part"])}}};
