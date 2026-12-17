/* Disco Dasco offline cache. The app is one page plus its icons.
   Network first for the page (so updates arrive when online), cache as the fallback (so it works offline). */
const CACHE='dasco-__VERSION__';
const FILES=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png','stage-plate.webp','stage-bass.webp','stage-drums.webp','stage-perc.webp','stage-keys.webp','stage-chank.webp','stage-lead.webp','stage-hstr.webp','data/kits.json','data/lyrics.json','data/patterns.json','data/strings.json','data/hooks.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  e.respondWith(fetch(r.mode==='navigate'||/index\.html$|\/$/.test(new URL(r.url).pathname)?new Request(r.url,{cache:'no-cache'}):r).then(res=>{const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy));return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))))});
