// Macht Würfelschmied offline spielbar. Mit Internet wird immer die neueste Version geladen.
const SPEICHER='wuerfelschmied-788f55da';
const DATEIEN=['./','index.html','manifest.json','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(SPEICHER).then(c=>c.addAll(DATEIEN)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('wuerfelschmied-')&&n!==SPEICHER).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url),schrift=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if(e.request.method!=='GET'||(u.origin!==location.origin&&!schrift))return;
  e.respondWith((async()=>{
    const c=await caches.open(SPEICHER),da=await c.match(e.request,{ignoreSearch:!schrift})||(e.request.mode==='navigate'?await c.match('./'):undefined);
    if(schrift&&da)return da;
    const netz=fetch(e.request).then(a=>{if(a.ok||a.type==='opaque')c.put(e.request,a.clone()).catch(()=>{});return a});
    if(!da)return netz;
    netz.catch(()=>{});
    return Promise.race([netz.then(a=>a.ok?a:da,()=>da),new Promise(r=>setTimeout(()=>r(da),3000))]);
  })());
});
