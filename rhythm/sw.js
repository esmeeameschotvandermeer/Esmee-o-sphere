// Service worker: makes the app installable and lets it open without a network.
// - Pages open from the network when it answers within 2.5 seconds, so an update (and every fix)
//   is used on the very next open. Offline or on a slow network the saved copy opens instead,
//   and open pages are told when the fresh copy differs, so they can offer a refresh.
// - Files with ?v= in their address never change, so they come straight from the cache.
// - Everything else: cache first, refreshed in the background.
// All user data stays in the browser's storage and never passes through here.

const CACHE_NAME = 'rhythm-shell-v113';
const SHELL_ASSETS = ['./rhythm.html', './rhythm.css', './js/core.js', './js/now.js', './js/next.js', './js/routines.js', './js/focus.js', './js/recipes-book.js',
  './js/snack.js', './js/shopping.js', './js/calm.js', './js/move-figs.js', './js/move.js', './js/today.js', './js/fooddata.js', './js/food-worker.js', './js/foods.js', './js/goodfood.js', './js/sheets.js', './js/craft-link.js', './js/story.js', './js/scene.js', './js/cycle.js', './js/charts.js', './js/journey.js', './js/visuals.js', './js/share.js', './js/overview.js', './js/events.js',
  './craft.html', './couple.html', './manifest.json', './icon-v2-192.png', './icon-v2-512.png', './icon-v2-maskable-512.png', './d3.min.js',
  './shortcut-checkin.png', './shortcut-idea.png', './shortcut-quick.png'];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS.map((u) => new Request(u, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  // Drop caches from older shell versions, then take control of open pages.
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('rhythm-shell-') && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const fresh = (req) => fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' });
async function store(req, res) { if (res && res.ok) { const c = await caches.open(CACHE_NAME); await c.put(req, res.clone()); } return res; }

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === 'navigate') {
    // Pages: the fresh copy first, so a fix reaches you on the very next open (a gift link opens a new page
    // too). Only when the network is slow or away does the saved copy open, and the fresh one follows.
    event.respondWith((async () => {
      const cached = await caches.match(req, { ignoreSearch: true });
      const oldText = cached ? cached.clone().text() : Promise.resolve(null); // read before the page uses the body
      const update = fresh(req).then(async (res) => {
        if (!res || !res.ok) return res;
        await store(req, res.clone());
        return res;
      }).catch(() => null);
      const quick = await Promise.race([update, new Promise((r) => setTimeout(() => r('slow'), cached ? 2500 : 15000))]);
      if (quick && quick !== 'slow' && quick.ok) return quick;
      if (cached) {
        // tell open pages, including the one that is opening right now, when the fresh copy differs
        event.waitUntil(update.then(async (res) => {
          if (!res || !res.ok) return;
          const [a, b] = [await res.clone().text(), await oldText];
          if (a === b) return;
          const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
          const ids = new Set(all.map((c) => c.id)); if (event.resultingClientId && !ids.has(event.resultingClientId)) { const c = await self.clients.get(event.resultingClientId); if (c) all.push(c); }
          all.forEach((c) => c.postMessage({ type: 'rhythm-update' }));
        }));
        return cached;
      }
      return (await update) || (await caches.match('./rhythm.html')) || Response.error();
    })());
    return;
  }

  if (url.searchParams.has('v')) { // versioned: never changes
    event.respondWith(caches.match(req).then((hit) => hit || fresh(req).then((res) => store(req, res)).catch(() => caches.match(req, { ignoreSearch: true }))));
    return;
  }

  event.respondWith((async () => {
    const hit = await caches.match(req);
    const update = fresh(req).then((res) => store(req, res)).catch(() => null);
    if (hit) { event.waitUntil(update); return hit; }
    return (await update) || (await caches.match(req, { ignoreSearch: true })) || Response.error();
  })());
});

// A notification from Rhythm opens Rhythm (or brings it to the front).
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    const open = all.find((c) => /rhythm\.html/.test(c.url));
    if (open) return open.focus();
    return self.clients.openWindow((event.notification.data && event.notification.data.url) || './rhythm.html');
  })());
});
