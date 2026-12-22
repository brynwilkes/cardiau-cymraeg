const CACHE = "cardiau-v1";
const FILES = [
  "./",
  "index.html",
  "cardiau.html",
  "berfau.html",
  "style.css",
  "cardiau.js",
  "berfau.js",
  "manifest.json",
  "data/geiriau.csv",
  "data/berfau.csv",
  "papaparse.min.js"
];

// On install, save a copy of every file
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
  self.skipWaiting();
});

// On activation, clear out old copies
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Try the network first (so updates appear), fall back to the saved copy offline
self.addEventListener("fetch", event => {
  event.respondWith(
    fetch(event.request)
      .then(response => {
        const copy = response.clone();
        caches.open(CACHE).then(cache => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});