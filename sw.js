'use strict';
// Change RELEASE whenever any file changes. A failed download never replaces a working game.
const RELEASE='67e22095635d7d67';
const base=self.registration.scope;
const prefix='fruitmania@'+base+'#',cacheName=prefix+RELEASE;
const shell=['index.html','game.js','physics.js','art.js','grove.js','music.js','manifest.json','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName);
 await cache.addAll(shell.map(path=>new Request(new URL(path,base),{cache:'reload'})));
 await self.skipWaiting()
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==cacheName)await caches.delete(name);
 await self.clients.claim()
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET'||!req.url.startsWith(base))return;
 const path=req.url.slice(base.length).split('?')[0]||'index.html';
 if(!shell.includes(path))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName),url=base+path;
  let file=await cache.match(url);
  if(file)return file;
  file=await fetch(url,{cache:'no-cache'});
  if(file.ok)await cache.put(url,file.clone());
  return file
 })())
});
