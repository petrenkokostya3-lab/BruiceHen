// sw.js — Service Worker с кэшированием для HTTPS/localhost хостинга
var CACHE_NAME = "ps4-goldhen-1352-1402-v9";
var PRECACHE_URLS = [
  "./",
  "./index.html",
  "./exploit-bridge.js",
  "./payloads/goldhen_1352.bin",
  "./payloads/goldhen_1400.bin",
  "./payloads/goldhen_1402.bin",
  "./payloads_goldhen_1352.bin",
  "./payloads_goldhen_1400.bin",
  "./payloads_goldhen_1402.bin"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) {
      return Promise.all(
        PRECACHE_URLS.map(function (url) {
          return fetch(url, { cache: "no-store" })
            .then(function (response) {
              if (response && response.ok) {
                return cache.put(url, response);
              }
            })
            .catch(function () {});
        })
      );
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(
        keys.filter(function (k) { return k !== CACHE_NAME; })
            .map(function (k) { return caches.delete(k); })
      );
    }).then(function () {
      return self.clients.claim();
    })
  );
});

self.addEventListener("fetch", function (event) {
  if (event.request.method !== "GET") return;
  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(function (cached) {
      return cached || fetch(event.request);
    })
  );
});
