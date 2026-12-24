// ListingRank app: service worker. App ka dhancha (shell) phone mein yaad rehta hai, taake app foran khule.
// Data hamesha live aata hai (Google / Etsy). Shell peeche se taaza hota rehta hai.
var CACHE = 'lr-app-v3';
var SHELL = ['/', '/index.html', '/dashboard.html', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL.map(function (u) { return new Request(u, { cache: 'reload' }); })); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); })); self.clients.claim(); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // Google / Etsy wala data seedha internet se
  if (e.request.cache === 'no-store') return;                               // dashboard ka link check hamesha live
  if (e.request.mode === 'navigate') {                 // page khud: naya version 2.5 sec mein aaye to wohi, warna yaad wala
    e.respondWith(caches.open(CACHE).then(function (c) {
      var net = fetch(e.request, { cache: 'no-cache' }).then(function (r) { if (r && r.ok) c.put(e.request, r.clone()); return r; });
      var late = new Promise(function (ok) { setTimeout(function () { c.match(e.request, { ignoreSearch: true }).then(function (h) { if (h) ok(h); }); }, 2500); });
      return Promise.race([net, late]).catch(function () { return c.match(e.request, { ignoreSearch: true }).then(function (h) { return h || c.match('/dashboard.html'); }); });
    }));
    return;
  }
  e.respondWith(caches.open(CACHE).then(function (c) {      // tasveeren waghera: yaad wala foran, peeche se taaza
    return c.match(e.request, { ignoreSearch: true }).then(function (hit) {
      var net = fetch(e.request).then(function (r) { if (r && r.ok) c.put(e.request, r.clone()); return r; }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
