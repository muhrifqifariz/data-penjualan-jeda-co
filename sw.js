const CACHE_NAME = "catatan-penjualan-v33";
const ASSETS = ["./index.html", "./manifest.json", "./icon-j-192.png", "./icon-opening-512.png", "./logo-j.png", "./logo-opening.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// NETWORK-FIRST: selalu coba ambil versi terbaru dulu dari server (online),
// baru fallback ke cache kalau offline/gagal. Sebelumnya cache-first bikin
// app kadang jalan pakai versi LAMA sampai user refresh manual -- sekarang
// versi terbaru langsung kepakai begitu online, cache cuma jaring pengaman
// offline.
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  event.respondWith(
    // Halaman (index.html) selalu dicek ke server, tidak pakai cache HTTP browser
    (event.request.mode === "navigate" || event.request.url.endsWith(".html")
      ? fetch(event.request.url, { cache: "no-cache", credentials: "same-origin" })
      : fetch(event.request))
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
