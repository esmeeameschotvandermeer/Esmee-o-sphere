// Minimal service worker whose only real job is to exist and control the page:
// Chrome's WebAPK minting (a real "Install app" that lands a standalone icon on
// the home screen, not just a browser-shortcut bookmark) requires an active
// service worker with a fetch handler as part of its installability criteria.
// Without one, "Install" can still appear to succeed but silently falls back to
// a plain home-screen shortcut that just opens the site in the browser.
//
// Caching strategy is deliberately network-first for the app shell (this file's
// own HTML/manifest/icons), never touching cross-origin requests at all. The
// cache is only a fallback for when the shell can't be reached at all (offline), and is always
// refreshed from the network first when online, so there's no manual "bump the
// cache version" step required to avoid serving a stale app shell.

const CACHE_NAME = 'klimaat-de-bilt-shell-v1';
const SHELL_ASSETS = ['./klimaat-de-bilt.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // never intercept cross-origin requests

  event.respondWith(
    fetch(req)
      .then((res) => {
        // Copy the response now: once the page has read it, it can no longer be copied.
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)); }
        return res;
      })
      .catch(() => caches.match(req))
  );
});
