const CACHE_NAME = "my-principles-v19";

const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./principles/css/variables.css",
  "./principles/css/layout.css",
  "./principles/css/accordion.css",
  "./principles/css/overlays.css",
  "./principles/js/defaults.js",
  "./principles/js/data.js",
  "./principles/js/icons.js",
  "./principles/js/ui.js",
  "./principles/js/drag.js",
  "./principles/js/accordion.js",
  "./principles/js/sheets.js",
  "./principles/js/modals.js",
  "./principles/js/app.js",
  "./reader/css/base.css",
  "./reader/css/library.css",
  "./reader/css/reader.css",
  "./reader/js/core.js",
  "./reader/js/db.js",
  "./reader/js/parser.js",
  "./reader/js/highlights.js",
  "./reader/js/library.js",
  "./reader/js/view.js",
  "./reader/js/app.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-192.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      caches.match("./index.html").then((cached) => {
        const networkFetch = fetch(request).then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put("./index.html", copy));
          }
          return response;
        });

        if (cached) {
          event.waitUntil(networkFetch.catch(() => {}));
          return cached;
        }

        return networkFetch.catch(() => caches.match("./index.html"));
      })
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const networkFetch = fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });

      if (cached) {
        event.waitUntil(networkFetch.catch(() => {}));
        return cached;
      }

      return networkFetch.catch(() => cached);
    })
  );
});
