/* sw.js - RUANG app shell helper.
   It keeps ONLY the small shell files (this page, the icon, the manifest)
   on your phone so the app opens quickly. It does NOT keep RUANG itself
   or any of your data. RUANG always loads fresh from Google.
   After you change a file, the phone picks up the new copy on the NEXT open.
   If it ever seems stuck on an old copy, change v1 to v2 below. */
var SHELL = 'ruang-shell-v1';
var FILES = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(SHELL).then(function (c) { return c.addAll(FILES); }));
  self.skipWaiting();
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== SHELL; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

/* Only answers for the shell's own files: shows the saved copy at once (fast),
   and quietly fetches a fresh copy for next time. Anything else (RUANG, Google)
   goes straight to the internet and is never saved. */
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(caches.open(SHELL).then(function (c) {
    return c.match(e.request, { ignoreSearch: true }).then(function (hit) {
      var fresh = fetch(e.request).then(function (res) {
        if (res && res.ok) c.put(e.request, res.clone());
        return res;
      }).catch(function () { return hit || c.match('./'); });
      return hit || fresh;
    });
  }));
});
