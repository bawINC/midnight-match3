// Bump VERSION whenever index.html changes so phones pick up the update.
const VERSION='mm3-v11';
const CORE=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VERSION&&x!=='fonts').map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin&&(r.mode==='navigate'||u.pathname.endsWith('index.html')||u.pathname.endsWith('/'))){
    e.respondWith(fetch(r,{cache:'no-store'}).then(x=>{const c=x.clone();caches.open(VERSION).then(ch=>ch.put(r,c));return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match('index.html'))));
  }else if(u.origin===location.origin){
    e.respondWith(caches.match(r,{ignoreSearch:true}).then(m=>m||fetch(r).then(x=>{const c=x.clone();caches.open(VERSION).then(ch=>ch.put(r,c));return x}).catch(()=>caches.match('index.html'))));
  }else if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.open('fonts').then(ch=>ch.match(r).then(m=>m||fetch(r).then(x=>{ch.put(r,x.clone());return x}).catch(()=>m))));
  }
});
