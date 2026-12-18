/* Kárdex Bluwall — service worker: la app abre y funciona sin internet */
var V='kx-2026-12-18-k';
var SHELL=['./','index.html','manifest.json','vendor/supabase.js','vendor/xlsx.full.min.js',
  'vendor/fonts/manrope-latin-wght-normal.woff2','vendor/fonts/outfit-latin-wght-normal.woff2',
  'icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png','icons/icon.svg','icons/logo-blanco.png','icons/logo-color.png',
  'Plantilla_Carga_Productos.xlsx'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(V).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}));
});
function pagina(req){
  return new Promise(function(res){
    var listo=false;
    function dar(r){if(!listo){listo=true;res(r)}}
    var t=setTimeout(function(){caches.match('index.html').then(function(c){if(c)dar(c)})},3500);
    fetch(req).then(function(r){
      clearTimeout(t);
      if(r&&r.ok){var cp=r.clone();caches.open(V).then(function(c){c.put('index.html',cp)})}
      dar(r);
    }).catch(function(){
      clearTimeout(t);
      caches.match('index.html').then(function(c){dar(c||Response.error())});
    });
  });
}
self.addEventListener('fetch',function(e){
  var rq=e.request,u=new URL(rq.url);
  if(rq.method!=='GET'||u.origin!==self.location.origin)return;
  if(rq.mode==='navigate'){e.respondWith(pagina(rq));return}
  e.respondWith(caches.match(rq,{ignoreSearch:true}).then(function(c){
    if(c)return c;
    return fetch(rq).then(function(r){
      if(r&&r.ok){var cp=r.clone();caches.open(V).then(function(k){k.put(rq,cp)})}
      return r;
    });
  }));
});
