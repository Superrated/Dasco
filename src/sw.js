/* Disco Dasco offline cache. The app is one page plus its icons.
   Network first for the page (so updates arrive when online), cache as the fallback (so it works offline). */
const CACHE='dasco-__VERSION__';
const FILES=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-icon.png','stage-plate.webp','stage-bass.webp','stage-drums.webp','stage-perc.webp','stage-keys.webp','stage-chank.webp','stage-lead.webp','stage-hstr.webp','data/kits.json','data/lyrics.json','data/patterns.json','data/strings.json','data/hooks.json','data/hookgram.json','lazy.js','vendor/lame/lame.min.js','art/tilesrc-style.webp','art/pxsrc-drums.webp','art/bandsrc-drums.webp','art/bandx-drums.webp','art/pxsrc-bass.webp','art/bandsrc-bass.webp','art/bandx-bass.webp','art/pxsrc-keys.webp','art/bandsrc-keys.webp','art/bandx-keys.webp','art/pxsrc-chank.webp','art/bandsrc-chank.webp','art/bandx-chank.webp','art/pxsrc-perc.webp','art/bandsrc-perc.webp','art/bandx-perc.webp','art/pxsrc-lead.webp','art/bandsrc-lead.webp','art/bandx-lead.webp','art/pxsrc-hstr.webp','art/bandsrc-hstr.webp','art/bandx-hstr.webp'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
/* v1.965 slow-network fix: the page is ~5 MB. Network first with no time limit left a phone
   on weak 4G stuck on a half-loaded page (header drawn, no app). Now the page waits for the
   network at most 4 s; past that, the cached copy opens and the fresh download carries on
   in the background, ready for the next launch. A cut-off download is never cached
   (the body is read in full before it is shown or stored). */
const PAGE_WAIT=4000;
function fresh(r,req){return fetch(req).then(res=>{if(res&&res.ok){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy)).catch(()=>{})}return res})}
function cached(r){return caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html')).then(m=>m||caches.match('./'))}
/* the page: wait for the WHOLE body (fetch resolves at the headers, the 5 MB body can crawl in after) */
function freshPage(r){return fetch(new Request(r.url,{cache:'no-cache'})).then(res=>{if(!res||!res.ok)return res;
  return res.arrayBuffer().then(buf=>{const h=new Headers(res.headers);['content-encoding','content-length'].forEach(k=>h.delete(k));const mk=()=>new Response(buf,{status:res.status,statusText:res.statusText,headers:h});
    caches.open(CACHE).then(c=>c.put(r,mk())).catch(()=>{});return mk()})})}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
  if(/\/manual\//.test(new URL(r.url).pathname))return; /* the manual is a page of its own: never answer it with the app */
  const page=r.mode==='navigate'||/index\.html$|\/$/.test(new URL(r.url).pathname);
  if(!page){e.respondWith(fresh(r,r).catch(()=>cached(r)));return}
  const net=freshPage(r);
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(new Promise(done=>{let over=false;
    const fall=()=>cached(r).then(m=>{if(m&&!over){over=true;done(m)}});
    const t=setTimeout(fall,PAGE_WAIT);
    net.then(res=>{clearTimeout(t);if(!over){over=true;done(res)}})
       .catch(()=>{clearTimeout(t);cached(r).then(m=>{if(!over){over=true;done(m||Response.error())}})});
  }));
});
