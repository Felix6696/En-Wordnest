// Cache the application shell only. Private notebooks remain in device storage and exported files.
const CACHE='wordnest-shell-local-v50';
const SHELL=['/assets/cijian-song.woff','/','/index.html','/assets/style.css','/assets/portal.css','/assets/theme.css','/assets/theme.js','/assets/preferences.js','/assets/preferences.css','/assets/review.js','/assets/review.css','/assets/demo.js','/assets/collections.js','/assets/practice.js','/assets/local.js','/assets/portal.js','/assets/refinements.js','/assets/selects.js','/assets/learning.js','/assets/word-export.js','/assets/index-rail.js','/assets/fflate.min.js','/assets/pdf-lib.min.js','/assets/pdf-fontkit.min.js','/assets/noto-sans-sc-regular.ttf','/assets/dejavu-sans.ttf','/assets/english.js','/assets/english-translations.js','/assets/app.js','/assets/mark.svg','/assets/desk.svg','/assets/app-icon.png','/assets/app.webmanifest'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL))));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('wordnest-shell-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==self.location.origin||(!SHELL.includes(url.pathname)&&!/^\/assets\/english-(?:[a-z]{2}|other)\.json$/.test(url.pathname)))return;
 event.respondWith(fetch(event.request).then(response=>{if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,copy)))}return response}).catch(()=>caches.match(event.request).then(hit=>hit||(event.request.mode==='navigate'?caches.match('/'):Response.error()))));
});

