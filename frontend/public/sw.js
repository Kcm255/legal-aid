const CACHE_NAME = "legal-summarizer-v1";

// Cache static app shell on install
self.addEventListener("install", (event) => {
  self.skipWaiting();
});

// Clean up old caches on activation
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Intercept network requests
self.addEventListener("fetch", (event) => {
  // Never cache backend API calls (/api/session, /api/upload, /api/status, /api/audio)
  if (event.request.url.includes("/api/")) {
    return;
  }

  // Network-first strategy for frontend static assets
  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (networkResponse && networkResponse.status === 200) {
          const responseClone = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request))
  );
});