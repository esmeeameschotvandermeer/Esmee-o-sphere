// Service worker for the Esmee-o-sphere tracker (the site root).
// Network-first for the tracker's own files, with the cache as an offline
// fallback. It never touches the other apps' files or caches: each app in
// its own folder has its own service worker.
const PREFIX = "esmee-o-sphere-";
const CACHE = PREFIX + "v5";
const FILES = ["./", "index.html", "style.css", "app.js", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png"];
const OWN = new Set(FILES.map(f => new URL(f, self.registration.scope).href));

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  url.search = "";
  if (!OWN.has(url.href)) return; // other apps and other sites: leave alone
  e.respondWith(
    fetch(e.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
