const PREFIX = 'nederlands900:' + self.registration.scope + ':';
const CACHE = PREFIX + 'v3-pwa-1';
const BASE = self.registration.scope;
const INDEX = new URL('index.html', BASE).href;
const FILES = ['index.html','practice-audio.js','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'].map(x => new URL(x,BASE).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(url=>new Request(url,{cache:"reload"})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if(req.method!=='GET'||!req.url.startsWith(BASE)) return;
  if(req.mode==='navigate') {
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      try {
        const response=await fetch(req,{cache:"no-store"});
        if(response.ok && response.headers.get('content-type')?.includes('text/html')) {
          await cache.put(INDEX,response.clone());
          return response;
        }
        return (await cache.match(INDEX)) || response;
      } catch(e) { return (await cache.match(INDEX)) || Response.error(); }
    })());
  } else if(FILES.includes(req.url)) {
    event.respondWith(caches.open(CACHE).then(async cache => (await cache.match(req)) || fetch(req)));
  }
});
