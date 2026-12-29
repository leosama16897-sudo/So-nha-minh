/* Giữ sẵn trang để mở được khi mất mạng. Chỉ lưu các file của chính trang này, không lưu số liệu. */
var V = 'sotc-4296aefb24';
var FILES = ['./', 'manifest.webmanifest', 'bevi-180.png', 'bevi-192.png', 'bevi-512.png', 'bevi-badge.png', 'manifest-macdinh.webmanifest', 'manifest-hong.webmanifest', 'manifest-meo.webmanifest', 'manifest-hanoi.webmanifest', 'manifest-tailoc.webmanifest', 'manifest-pixel.webmanifest', 'manifest-dangian0.webmanifest', 'manifest-dangian1.webmanifest', 'manifest-dangian2.webmanifest', 'manifest-dangian3.webmanifest', 'manifest-dangian4.webmanifest', 'manifest-dangian5.webmanifest', 'manifest-dangian6.webmanifest', 'manifest-dangian7.webmanifest', 'manifest-dangian8.webmanifest', 'manifest-dangian9.webmanifest', 'manifest-dangian10.webmanifest', 'manifest-dangian11.webmanifest', 'icon-macdinh-180.png', 'icon-macdinh-192.png', 'icon-macdinh-512.png', 'icon-hong-180.png', 'icon-hong-192.png', 'icon-hong-512.png', 'icon-meo-180.png', 'icon-meo-192.png', 'icon-meo-512.png', 'icon-hanoi-180.png', 'icon-hanoi-192.png', 'icon-hanoi-512.png', 'icon-tailoc-180.png', 'icon-tailoc-192.png', 'icon-tailoc-512.png', 'icon-pixel-180.png', 'icon-pixel-192.png', 'icon-pixel-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(V).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('sotc-') === 0 && k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
/* Thông báo nhắc việc do bộ gửi của gia đình đẩy tới */
self.addEventListener('push', function (e) {
  var d;
  try { d = e.data.json(); } catch (x) { d = { notification: { body: e.data ? e.data.text() : '' } }; }
  var n = d.notification || d;
  e.waitUntil(self.registration.showNotification(n.title || 'Sổ nhà mình', { body: n.body || '', icon: 'bevi-192.png', badge: 'bevi-badge.png', tag: n.tag || 'so-nha-minh', data: { url: n.navigate || './' } }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) if ('focus' in list[i]) return list[i].focus();
    return self.clients.openWindow((e.notification.data && e.notification.data.url) || './');
  }));
});
/* Có mạng thì lấy bản mới nhất, mất mạng thì dùng bản đã giữ. Không đụng tới các yêu cầu ra ngoài (GitHub). */
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  var key = req.mode === 'navigate' ? './' : req;
  e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(function (res) {
    if (res.ok) { var copy = res.clone(); caches.open(V).then(function (c) { c.put(key, copy); }); }
    return res;
  }).catch(function () {
    return caches.match(key, { ignoreSearch: true }).then(function (hit) { return hit || Response.error(); });
  }));
});
