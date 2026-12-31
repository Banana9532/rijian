const version='rijian-2'
self.oninstall=e=>e.waitUntil(caches.open(version).then(c=>c.addAll(['./','index.html','core.js','app.js','cloud.js','style.css','manifest.webmanifest','192.png','512.png'])))
self.onfetch=e=>{if(new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(version).then(async c=>await c.match(e.request)||fetch(e.request)))}
