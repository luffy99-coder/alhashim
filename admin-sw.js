/* AL HASHIM - service worker de l'administration : réseau d'abord, cache si hors ligne */
var CACHE = 'alh-admin-v1';
var FILES = ['/admin.html', '/admin.js', '/style.css', '/logo.jpg'];

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).catch(function () {}));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('alh-admin-') === 0 && k !== CACHE; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  var path = url.pathname === '/admin' ? '/admin.html' : url.pathname;
  if (FILES.indexOf(path) < 0) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok && !r.redirected) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(path, copy); }); }
    return r;
  }).catch(function () { return caches.match(path); }));
});
