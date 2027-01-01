/* Offline copy of this site only. The network comes first, so an update shows at once: the page itself is always checked, and its css and js addresses change with their content. The copy is used without a connection. */
const NAME="medicine-study-v1",SCOPE=new URL("./",self.location).href;
const ids=(p,n)=>Array.from({length:n},(_,i)=>`data/${p}${String(i+1).padStart(2,"0")}.js`);
const FILES=["./","css/app.css",...["lib-fsrs","lib-fuse","art","art-med","art-mind","app"].map(f=>`js/${f}.js`),"manifest.webmanifest","icons/icon.svg","icons/icon-192.png",...ids("m",8),...ids("y",12),
 ...["plex-400","plex-600","plex-700"].flatMap(f=>[`fonts/${f}-arabic.woff2`,`fonts/${f}-latin.woff2`])];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(NAME).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"reload"})))))});
/* other sites on the same address keep their own caches: only old copies of this one are removed */
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("medicine-study-")&&x!==NAME).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||!r.url.startsWith(SCOPE))return;
 e.respondWith((r.mode==="navigate"?fetch(r,{cache:"no-cache"}):fetch(r)).then(x=>{if(x.ok&&x.type==="basic"&&x.status===200){const c=x.clone();e.waitUntil(caches.open(NAME).then(s=>s.put(r.url.split("?")[0],c)))}return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==="navigate"?caches.match(SCOPE):Response.error()))))});
