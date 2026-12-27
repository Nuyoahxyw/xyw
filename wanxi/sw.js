// This worker controls only wanxi/. The user saves the static resources from 学习记录.
// No study records are handled here. Online navigation always prefers the latest page.
const base = self.registration.scope;
const cacheName = 'wanxi-static-v1:' + new URL(base).pathname;
const index = new URL('./',base).href;
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
  const req=event.request, url=new URL(req.url);
  if(req.method!=='GET'||!url.href.startsWith(base))return;
  const local=url.pathname.slice(new URL(base).pathname.length);
  if(req.mode==='navigate'&&(local===''||local==='index.html')){
    event.respondWith((async()=>{
      try{
        const res=await fetch(req);
        if(res.ok||res.status<500)return res;
        return await caches.match(index,{cacheName})||res
      }catch{
        return await caches.match(index,{cacheName})||Response.error()
      }
    })());
  }else if(/^(?:assets\/[a-z0-9.-]+\.(?:webp|png)|figures\/[a-z0-9.-]+\.(?:png|jpg)|app\.webmanifest)$/.test(local)){
    event.respondWith(caches.match(req,{cacheName}).catch(()=>null).then(stored=>stored||fetch(req)))
  }
});
