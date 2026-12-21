// THE HISOBCHI Operator: bildirişnomalar (ilova yopiq bölsa ham yangi murojaat haqida xabar).
// Sahifalarni keşlamaydi — panel doim internetdan yangi oçiladi.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) { d = { matn: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.sarlavha || 'THE HISOBCHI Operator', {
    body: d.matn || 'Yangi xabar', icon: '/operator-192.png', badge: '/operator-badge.png', tag: d.tag || 'th-op', renotify: true,
    data: { url: d.url || '/operator.html' }, lang: 'uz', vibrate: [120, 60, 120]
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || '/operator.html';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (ro) {
    for (var i = 0; i < ro.length; i++) { var c = ro[i]; if (c.url.indexOf('/operator') >= 0) { c.postMessage({ och: url }); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
