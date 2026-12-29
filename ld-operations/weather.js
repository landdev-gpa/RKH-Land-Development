// Public official BMKG forecast, at village scale; no device geolocation.
export const LOCATION={name:'Sarmayam Indah',district:'Tanah Miring, Merauke, Papua Selatan',code:'93.01.06.2006',lat:-8.2803715406,lon:140.6387733297};
const CACHE='gpa-bmkg-sarmayam-v1',TTL=60*60*1000;
export const BMKG_URL='https://www.bmkg.go.id/publik/cuaca/'+LOCATION.code;
export function cachedWeather(){try{let a=JSON.parse(localStorage.getItem(CACHE));if(Array.isArray(a?.slots)&&a.slots.length)return a}catch{}return null}
export function parseWeather(j,fetched=Date.now()){if(j?.lokasi?.adm4!==LOCATION.code)throw Error('Kode lokasi tidak cocok');let raw=j?.data?.flatMap(x=>x.cuaca?.flat()||[])||j?.cuaca?.flat()||[];let slots=raw.filter(x=>x.local_datetime&&x.utc_datetime&&x.weather_desc&&Number.isFinite(Number(x.t))).map(x=>({time:x.local_datetime,utc:x.utc_datetime.replace(/Z$/,''),temperature:Number(x.t),humidity:x.hu,condition:x.weather_desc,code:x.weather,wind:x.ws,direction:x.wd,cloud:x.tcc,analysis:x.analysis_date}));if(!slots.length)throw Error('Format data tidak tersedia');return {slots,fetched,source:'BMKG',location:j.lokasi,analysis:slots[0].analysis||null}}
export async function getWeather(force=false){const cached=cachedWeather();if(!force&&cached&&!cached.stale&&Date.now()-cached.fetched<TTL)return cached;const urls=[BMKG_URL,'https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4='+LOCATION.code];let failure;
 for(const url of urls){try{let r=await fetch(url,{signal:AbortSignal.timeout(8000),cache:'no-store',headers:{Accept:'application/json'}});if(!r.ok)throw Error('HTTP '+r.status);let result=parseWeather(await r.json());try{localStorage.setItem(CACHE,JSON.stringify(result))}catch{}return result}catch(e){failure=e}}
 // An explicitly labelled snapshot of BMKG public data, never treated as live.
 let fallback=cached;
 try{let r=await fetch('./bmkg-snapshot.json',{signal:AbortSignal.timeout(3000)});if(r.ok){let snap=await r.json(),result=parseWeather(snap.payload,snap.fetched);if(!fallback||result.fetched>fallback.fetched)fallback=result}}catch{}
 if(fallback)return {...fallback,stale:true};throw failure||Error('Prakiraan belum tersedia')}
