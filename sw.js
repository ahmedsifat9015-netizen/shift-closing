/* Shift Closing - offline cache (service worker) */
var V="shift-closing-v1";
var PRE=["./","index.html",
 "tesseract/tesseract.min.js","tesseract/worker.min.js",
 "tesseract/core/tesseract-core-simd-lstm.wasm.js","tesseract/core/tesseract-core-lstm.wasm.js",
 "tesseract/lang/eng.traineddata.gz"];
self.addEventListener("install",function(e){
 e.waitUntil(caches.open(V).then(function(c){
  return Promise.all(PRE.map(function(u){return c.add(u).catch(function(){})}))
 }).then(function(){return self.skipWaiting()}))});
self.addEventListener("activate",function(e){
 e.waitUntil(caches.keys().then(function(ks){
  return Promise.all(ks.filter(function(k){return k!==V}).map(function(k){return caches.delete(k)}))
 }).then(function(){return self.clients.claim()}))});
function store(req,res){
 if(res&&(res.status===200||res.type==="opaque")){var cp=res.clone();caches.open(V).then(function(c){c.put(req,cp)})}
 return res}
self.addEventListener("fetch",function(e){
 var req=e.request;if(req.method!=="GET")return;
 var u=new URL(req.url),isPage=req.mode==="navigate"||/(^|\/)(index\.html)?$/.test(u.pathname);
 if(isPage&&u.origin===location.origin){
  /* page: show saved copy at once, refresh it in the background */
  e.respondWith(caches.match(req,{ignoreSearch:true}).then(function(hit){
   var net=fetch(req).then(function(r){return store(req,r)}).catch(function(){return hit});
   return hit||net}));
  return}
 /* everything else (reader files, language data): saved copy first */
 e.respondWith(caches.match(req).then(function(hit){
  return hit||fetch(req).then(function(r){return store(req,r)})}))});
