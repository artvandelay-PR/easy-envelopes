// Newest version when online, the last saved copy when not. Pictures never change under the same address, so saved ones are used straight away.
const C='easy-envelopes',P='easy-envelopes-art';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest','icon-192.png','icon-512.png'])))});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;const u=new URL(e.request.url);
  if(u.pathname.includes('/art/')&&u.pathname.endsWith('.webp'))return e.respondWith(caches.open(P).then(c=>c.match(e.request.url).then(r=>r||fetch(e.request).then(f=>{if(f.ok)c.put(e.request.url,f.clone());return f}))));
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put(e.request,k))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});
// quietly save every picture, so the program works with no internet, and drop old ones
let busy=false;
self.addEventListener('message',e=>{if(e.data!=='keep-art'||busy)return;busy=true;e.waitUntil((async()=>{try{const l=(await (await fetch('art/list.json',{cache:'no-cache'})).json()).map(x=>new URL(x,self.registration.scope).href),want=new Set(l),c=await caches.open(P),have=new Set((await c.keys()).map(r=>r.url));
  for(const u of have)if(!want.has(u))await c.delete(u);
  const need=l.filter(u=>!have.has(u));for(let i=0;i<need.length;i+=6)await Promise.all(need.slice(i,i+6).map(u=>fetch(u).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))}catch{}busy=false})())});
