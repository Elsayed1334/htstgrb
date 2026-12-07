const CACHE='htstgrb-v3';
const SHELL=[
  './','./index.html','./style.css?v=3','./app.js?v=3','./manifest.json',
  './img/icon-192.png','./img/icon-512.png',
  './fonts/cairo-400.woff2','./fonts/cairo-700.woff2',
  './data/facts.json','./data/riddles.json'
];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>hit||fetch(e.request)));
});

/* إشعار لغز اليوم — مزامنة دورية في الخلفية */
function dayIdxSW(n){const d=new Date();return (d.getFullYear()*372+d.getMonth()*31+d.getDate())%n}
self.addEventListener('periodicsync',e=>{
  if(e.tag!=='ht-daily-riddle')return;
  e.waitUntil((async()=>{
    try{
      const resp=await caches.match('./data/riddles.json',{ignoreSearch:true});
      if(!resp)return;
      const riddles=await resp.json();
      const r=riddles[dayIdxSW(riddles.length)];
      await self.registration.showNotification('لغز اليوم 🧩 جاوب لو تقدر',{
        body:r.q+'\n\nالإجابة داخل التطبيق 👀',
        icon:'./img/icon-192.png',badge:'./img/icon-192.png',
        tag:'ht-daily-riddle',dir:'rtl',lang:'ar'
      });
    }catch(err){}
  })());
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>cs.length?cs[0].focus():clients.openWindow('./')));
});
