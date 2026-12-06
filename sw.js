// THE HISOBCHI ilovasi: har doim avval internetdan yangi nusxa olinadi (o'zgarishlar darhol ko'rinadi),
// internet bo'lmasa — oxirgi saqlangan nusxa ko'rsatiladi.
var KESH = 'th-v2';
var ASOS = ['/', '/index.html', '/sayt.css', '/sayt.js', '/favicon.svg', '/favicon-192.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(KESH).then(function (c) { return c.addAll(ASOS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (n) { return n !== KESH; }).map(function (n) { return caches.delete(n); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin) return;   // server (api) so'rovlari keshlanmaydi
  e.respondWith(fetch(r, { cache: 'no-cache' }).then(function (j) {
    if (j && j.ok && j.type === 'basic') { var n = j.clone(); caches.open(KESH).then(function (c) { c.put(r, n); }); }
    return j;
  }).catch(function () {
    return caches.match(r, { ignoreSearch: r.mode === 'navigate' }).then(function (m) {
      if (m) return m;
      if (r.mode !== 'navigate') return Response.error();
      return caches.match('/index.html').then(function (b) { return b || Response.error(); });
    });
  }));
});
