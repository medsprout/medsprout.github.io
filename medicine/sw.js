/* Offline first: the site opens from the copy on the device, also on a weak connection. tools/build.py writes VER and FILES.
   When VER changes the browser fetches the new version in the background, as a whole, and the next opening shows it. */
const VER="978bd7eee3",FILES=["css/app.css?v=a1b32985","data/y01.js?v=79a40abc","data/y02.js?v=2d1884f2","data/y03.js?v=377b7530","data/y04.js?v=d0393bb5","data/y05.js?v=effe2f56","data/y06.js?v=cce78b01","data/y07.js?v=1a7af7a5","data/y08.js?v=186d46e6","data/y09.js?v=658689b8","data/y10.js?v=91393c54","data/y11.js?v=b6c71a2c","data/y12.js?v=bece9177","data/m01.js?v=94f8bfe0","data/m02.js?v=0b6b3f0d","data/m03.js?v=0dee106f","data/m04.js?v=7f23791a","data/m05.js?v=74d1f143","data/m06.js?v=c90dd988","data/m07.js?v=781aedfe","data/m08.js?v=91790030","js/lib-fsrs.js?v=46491153","js/lib-fuse.js?v=27410da8","js/art.js?v=04d0d1eb","js/art-med.js?v=2b6a6db9","js/art-mind.js?v=ee9b6de1","js/app.js?v=3123c1bb","manifest.webmanifest","icons/icon.svg","icons/icon-180.png","icons/icon-192.png","fonts/plex-400-arabic.woff2","fonts/plex-400-latin.woff2","fonts/plex-600-arabic.woff2","fonts/plex-600-latin.woff2","fonts/plex-700-arabic.woff2","fonts/plex-700-latin.woff2"];
const NAME="medicine-study-"+VER,SCOPE=new URL("./",self.location).href;
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil((async()=>{
 const page=await fetch("./",{cache:"reload"});if(!page.ok)throw new Error("page "+page.status);
 /* the page and this list must be of the same version; if the server still sends the old page, try again later */
 const t=await page.clone().text();if(!FILES.filter(f=>f.includes("?v=")).every(f=>t.includes(f)))throw new Error("old page");
 const c=await caches.open(NAME);await c.put(SCOPE,page);
 /* a file whose address did not change is copied from the last version */
 await Promise.all(FILES.map(async f=>{const old=f.includes("?v=")&&await caches.match(f);if(old)return c.put(f,old);const x=await fetch(f,{cache:"no-cache"});if(!x.ok)throw new Error(f);return c.put(f,x)}))})())});
/* other sites on the same address keep their own caches: only old copies of this one are removed */
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("medicine-study-")&&x!==NAME).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET"||!r.url.startsWith(SCOPE))return;
 const key=r.mode==="navigate"&&/^(index\.html)?([?#]|$)/.test(r.url.slice(SCOPE.length))?SCOPE:r.url;
 e.respondWith(caches.open(NAME).then(c=>c.match(key)).then(x=>x||fetch(r)))});
