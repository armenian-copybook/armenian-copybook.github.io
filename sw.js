// Keeps the site on the phone so it opens without internet.
// With internet the newest version is taken from the site; when there is no internet (or it is very slow), the saved copy is shown.
const CACHE="copybook-fa9b2879";
const FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=="GET"||u.origin!==location.origin)return;     // the visit counter and other sites: not touched
  e.respondWith((async()=>{
    const c=await caches.open(CACHE);
    const saved=(await c.match(r,{ignoreSearch:true}))||(r.mode==="navigate"?await c.match("./"):undefined);
    const net=fetch(r).then(res=>{if(res.ok)c.put(r,res.clone());return res;});
    if(!saved)return net;                                       // first visit: wait for the site
    try{return await Promise.race([net,new Promise((_,no)=>setTimeout(()=>no(new Error("slow")),6000))]);}
    catch(err){return saved;}
  })());
});
