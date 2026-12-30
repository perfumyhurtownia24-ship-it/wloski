// Najpierw internet (żeby nowe słowa były od razu), a bez internetu kopia z telefonu.
const C='wloski-3',F=['./','index.html','draw.js','words.js','words2.js','blocks.js','app.js','manifest.webmanifest','icon-180.png','icon-192.png',...['baloo-2-latin-700','baloo-2-latin-ext-700','nunito-latin-400','nunito-latin-700','nunito-latin-ext-400','nunito-latin-ext-700'].map(x=>`fonts/${x}-normal.woff2`)];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('wloski-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith((async()=>{const c=await caches.open(C);
    try{const r=await fetch(e.request,{cache:'no-cache',signal:AbortSignal.timeout(6000)});if(r.ok)e.waitUntil(c.put(e.request,r.clone()));return r}
    catch{return await c.match(e.request,{ignoreSearch:true})||(e.request.mode==='navigate'&&await c.match('index.html'))||Response.error()}})());
});
