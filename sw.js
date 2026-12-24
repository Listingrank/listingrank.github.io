// ListingRank app: service worker. App ka dhancha (shell) phone mein yaad rehta hai, taake app foran khule.
// Data hamesha live aata hai (Google / Etsy). Shell peeche se taaza hota rehta hai.
var CACHE = 'lr-app-v2';
var SHELL = ['/', '/index.html', '/dashboard.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // Google / Etsy wala data seedha internet se
  if (e.request.cache === 'no-store') return;                               // dashboard ka link check hamesha live
  e.respondWith(caches.open(CACHE).then(function (c) {
    return c.match(e.request, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(e.request).then(function (r) { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(function () { return hit || c.match('/dashboard.html'); });
      return hit || net;          // yaad hai to foran do, saath saath taaza karo
    });
  }));
});
