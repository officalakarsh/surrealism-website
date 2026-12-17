/**
 * Service worker for the installed app.
 *
 * - Page navigations: network first; when offline, the last cached copy of
 *   that page, otherwise the /offline page.
 * - Static build assets, sample photos and icons: cache first (they are
 *   content-hashed or rarely change).
 * - Never cached: API routes, checkout, order pages (they carry private
 *   magic-link tokens), server actions and anything that isn't a GET.
 *
 * Bump VERSION to drop old caches after changing this file.
 */
const VERSION = "v1";
const PAGES = `pages-${VERSION}`;
const ASSETS = `assets-${VERSION}`;
const OFFLINE_URL = "/offline";

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((cache) => cache.add(new Request(OFFLINE_URL, { cache: "reload" })))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== PAGES && k !== ASSETS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const PRIVATE = /^\/(api|checkout|orders|admin)(\/|$)/;
const STATIC = /^\/(_next\/static|samples|icons)\//;

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || PRIVATE.test(url.pathname)) return;
  // Server actions and RSC payloads must always hit the network.
  if (request.headers.has("next-action") || request.headers.get("rsc") === "1") return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(PAGES).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => (await caches.match(request)) ?? (await caches.match(OFFLINE_URL)) ?? Response.error()),
    );
    return;
  }

  if (STATIC.test(url.pathname) || url.pathname.startsWith("/_next/image")) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ??
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              caches.open(ASSETS).then((cache) => cache.put(request, copy));
            }
            return response;
          }),
      ),
    );
  }
});
