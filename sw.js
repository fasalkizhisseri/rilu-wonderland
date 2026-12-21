// Ludo Championship Manager · service worker
const VERSION='ludo-v8.9.2';
const SHELL=['./','./index.html','./config.js','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/apple-touch-icon.png','./icons/favicon-32.png','./version.json'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k!=='ludo-av').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const url=new URL(req.url);
  // never cache Firebase live traffic
  if(/googleapis\.com|firebaseio\.com|identitytoolkit|securetoken/.test(url.hostname))return;
  if(url.origin===location.origin){
    // network first, so updates arrive; cache fallback when offline
    e.respondWith(fetch(req).then(r=>{const c=r.clone();caches.open(VERSION).then(ca=>ca.put(req,c));return r}).catch(()=>caches.match(req).then(r=>r||caches.match('./index.html'))));
    return}
  if(url.hostname==='api.dicebear.com'){
    // avatar pictures: cache first, kept across updates
    e.respondWith(caches.open('ludo-av').then(ca=>ca.match(req).then(r=>r||fetch(req).then(n=>{if(n.ok)ca.put(req,n.clone());return n}))));
    return}
  if(url.hostname==='www.gstatic.com'){
    // Firebase SDK files: cache first
    e.respondWith(caches.match(req).then(r=>r||fetch(req).then(n=>{const c=n.clone();caches.open(VERSION).then(ca=>ca.put(req,c));return n})));
  }
});
