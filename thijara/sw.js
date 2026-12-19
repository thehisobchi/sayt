// THIjara — oflayn ishlash uchun fayllar keşi (telefonda internetsiz ochiladi)
var V = 'thijara-21', F = ['./', 'index.html', 'style.css', 'hisob.js', 'model.js', 'store.js', 'hujjat.js', 'hujjat-ru.js', 'sana.js', 'pdf.js', 'pdfmake.min.js', 'pdf-shrift.js', 'app.js', 'alifbo.js', 'tarjima.js', 'belgi.svg', 'manifest.webmanifest', 'Jost.ttf'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(F); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x !== V; }).map(function (x) { return caches.delete(x); })); })); });
self.addEventListener('fetch', function (e) { e.respondWith(fetch(e.request).then(function (r) { var c = r.clone(); caches.open(V).then(function (k) { k.put(e.request, c); }); return r; }).catch(function () { return caches.match(e.request); })); });
