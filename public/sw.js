const CACHE = "ams-tools-v3";
const PRECACHE = [
  "/offline",
  "/manifest.webmanifest",
  "/images/logo-ams.png",
  "/images/android-chrome-192x192.png",
  "/images/android-chrome-512x512.png",
];

function shouldCacheRequest(view) {
  if (view.method !== "GET" || !view.sameOrigin || view.mode === "navigate") return false;
  if (view.hasRscHeader) return false;
  if (new URLSearchParams(view.search).has("_rsc")) return false;
  const accept = String(view.accept || "").toLowerCase();
  if (accept.includes("text/html") && view.pathname !== "/offline") return false;
  if (view.pathname === "/media" || view.pathname.startsWith("/media/")) return false;
  if (view.pathname.includes("/export")) return false;
  if (view.pathname.startsWith("/_next/static/")) return true;
  if (view.pathname.startsWith("/images/")) return true;
  if (
    view.pathname === "/manifest.webmanifest" ||
    view.pathname === "/favicon.ico" ||
    view.pathname === "/offline"
  ) {
    return true;
  }
  return false;
}

function isCacheableResponse(response, pathname) {
  if (!response || !response.ok) return false;
  const type = String(response.headers.get("content-type") || "").toLowerCase();
  if (type.includes("text/html") && pathname !== "/offline") return false;
  return true;
}

function requestView(request) {
  const url = new URL(request.url);
  return {
    method: request.method,
    mode: request.mode,
    sameOrigin: url.origin === self.location.origin,
    pathname: url.pathname,
    search: url.search,
    hasRscHeader: request.headers.has("RSC"),
    accept: request.headers.get("accept") || "",
  };
}

async function dropCaches() {
  const keys = await caches.keys();
  await Promise.all(keys.map((key) => caches.delete(key)));
  try {
    const cache = await caches.open(CACHE);
    await cache.addAll(PRECACHE);
  } catch {
    /* static precache refills on the next install */
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (event) => {
  if (!event.data || event.data.type !== "LOGOUT") return;
  event.waitUntil(dropCaches());
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const view = requestView(request);
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(() => caches.match("/offline").then((cached) => cached || Response.error())),
    );
    return;
  }

  if (!shouldCacheRequest(view)) return;

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (isCacheableResponse(response, view.pathname)) {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(() => caches.match(request).then((cached) => cached || Response.error())),
  );
});

self.shouldCacheRequest = shouldCacheRequest;
self.isCacheableResponse = isCacheableResponse;
self.CACHE_NAME = CACHE;
