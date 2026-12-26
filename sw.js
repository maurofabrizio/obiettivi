// Prima la rete, così gli aggiornamenti arrivano subito; senza rete si usa l'ultima copia.
const C='obiettivi-1',FILES=['./','index.html','app.json','fb.js','gate.js','config.js','manifest.webmanifest','icon-192.png','icon-180.png','barlow-400.woff2','barlow-500.woff2','barlow-600.woff2','condensed-600.woff2','condensed-700.woff2'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x.startsWith('obiettivi-')).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(async()=>await caches.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'?caches.match('index.html'):Response.error())))});
