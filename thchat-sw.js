// THE HISOBCHI Chat: bildirişnomalar. Sahifalarni keşlamaydi — ilova doim yangi oçiladi.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var d = {}; try { d = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (ro) {
    var url = d.url || '/thchat.html', s = (url.split('#')[1] || '');
    // şu suhbat ekranda oçiq turgan bölsa — ortiqça signal bermaymiz
    if (ro.some(function (c) { return c.focused && c.visibilityState === 'visible' && c.url.indexOf('/thchat') >= 0 && s && c.url.split('#')[1] === s; })) return;
    return self.registration.showNotification(d.sarlavha || 'THE HISOBCHI Chat', { body: d.matn || '', icon: '/thchat-192.png', badge: '/thchat-badge.png', tag: d.tag || 'thchat', renotify: true, data: { url: url }, vibrate: [120, 60, 120] });
  }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close(); var url = (e.notification.data && e.notification.data.url) || '/thchat.html';
  if (url.indexOf('/operator.html') === 0) url = '/thchat.html#murojaat';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (ro) {
    for (var i = 0; i < ro.length; i++) if (ro[i].url.indexOf('/thchat') >= 0) { ro[i].postMessage({ och: url }); return ro[i].focus(); }
    return self.clients.openWindow(url);
  }));
});
