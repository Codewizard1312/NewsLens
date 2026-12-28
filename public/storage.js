// IndexedDB is the primary persistence store; browser storage fallback for unavailable/legacy clients.
// Reads hydrate a synchronous in-memory snapshot; no account credentials or uploaded image content.
const PREFIX='nl_'; let db=null, cache=new Map();
export async function initializeStorage(){
 try{
  db=await new Promise((resolve,reject)=>{const r=indexedDB.open('newslens-demo',1);r.onupgradeneeded=()=>r.result.createObjectStore('workspace');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
  await new Promise((resolve,reject)=>{let tx=db.transaction('workspace','readonly'),s=tx.objectStore('workspace'),r=s.openCursor();r.onsuccess=()=>{const c=r.result;if(c){cache.set(c.key,c.value);c.continue()}else resolve()};r.onerror=()=>reject(r.error)});
 }catch{db=null}
}
export function readStorage(k,f){if(cache.has(k))return cache.get(k);try{const v=JSON.parse(localStorage.getItem(PREFIX+k));return v??f}catch{return f}}
export function writeStorage(k,v){cache.set(k,v);try{localStorage.setItem(PREFIX+k,JSON.stringify(v))}catch{}if(db)try{db.transaction('workspace','readwrite').objectStore('workspace').put(v,k)}catch{}}
export function removeStorage(k){cache.delete(k);try{localStorage.removeItem(PREFIX+k)}catch{}if(db)try{db.transaction('workspace','readwrite').objectStore('workspace').delete(k)}catch{}}
