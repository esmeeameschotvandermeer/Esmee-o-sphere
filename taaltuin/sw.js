// Network-first service worker: the app always loads the newest files when online,
// and falls back to the cached copy when offline (so the kids can practise anywhere).
// The network fetch uses cache: 'no-cache' (a cheap check with the server), so a new
// version shows on the next open instead of up to 10 minutes later from the HTTP cache.
const CACHE_NAME = 'unolinguo-shell-v15';
const SHELL_ASSETS = ['./', './index.html', './taaltuin.css?v=8', './taaltuin.js?v=13', './words.js?v=6',
  './tafels.js?v=3', './tafels.css?v=2', './mic.js?v=2', './piano.js?v=2', './piano.css?v=2', './gitaar.js?v=1', './gitaar.css?v=1', './teken.js?v=2', './teken.css?v=2', './paint.html', './gevoel.js?v=2', './gevoel.css?v=2', './schaak.js?v=1', './schaak.css?v=1', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS.map((u) => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('unolinguo-shell-') && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  event.respondWith(
    fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })
      .then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: false }).then((hit) => hit || caches.match(req, { ignoreSearch: true })))
  );
});
