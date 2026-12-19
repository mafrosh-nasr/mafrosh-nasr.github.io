var CACHE = 'mafrosh-nasr-v1';
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function (e) {
    var req = e.request;
    if (req.method !== 'GET') return;
    var url = new URL(req.url);
    if (url.origin !== location.origin) return;
    if (/\.(webp|png|jpe?g|svg|ico)$/i.test(url.pathname)) {
        e.respondWith(caches.open(CACHE).then(function (c) {
            return c.match(req).then(function (hit) {
                if (hit) return hit;
                return fetch(req).then(function (res) {
                    if (res.ok) c.put(req, res.clone());
                    return res;
                });
            });
        }));
        return;
    }
    e.respondWith(fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
        return res;
    }).catch(function () { return caches.match(req); }));
});
