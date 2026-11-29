/* Service worker for the admin app. Network first, so updates show up at once;
   the cached copy is only used when there is no connection. The API is never cached. */
var CACHE = "nfc-admin-v20";
var SHELL = ["/admin", "/static/admin.js?v=20", "/static/card.js?v=20", "/static/card.css?v=20", "/static/kit.js?v=20", "/static/qrcode.js", "/static/icons/icon-192.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).catch(function () {}));
  self.skipWaiting();
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || u.pathname.indexOf("/api/") === 0) return;
  if (!(u.pathname === "/admin" || u.pathname.indexOf("/static/") === 0)) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok) { var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); }
    return r;
  }).catch(function () { return caches.match(e.request); }));
});
