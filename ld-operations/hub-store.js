const DB='gpa-ld-hub-v1',STORE='queue';
let db;
async function open(){if(db)return db;db=await new Promise((ok,no)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});return db}
async function tx(mode,action){const b=await open();return new Promise((ok,no)=>{const t=b.transaction(STORE,mode),r=action(t.objectStore(STORE));t.oncomplete=()=>ok(r.result);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error)})}
export const save=x=>tx('readwrite',s=>s.put(x)), all=()=>tx('readonly',s=>s.getAll()), remove=id=>tx('readwrite',s=>s.delete(id));
