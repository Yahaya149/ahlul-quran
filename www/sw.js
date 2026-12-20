const CACHE_NAME = "ahlul-quran-v10-offline";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./style.css",
  "./manifest.json",
  "./logo.png",
  "./mqtt.min.js",
  "./hls.min.js",
  "./data.js",
  "./fun-data.js",
  "./app.js",
  "./hadith-pt.js",
  "./fun-modules.js",
  "./haq-fix.js",
  "./quiz-6000.js",
  "./ustadh-online.js",
  "./squad-quiz.js",
  "./owner-auth.js",
  "./reciters-v7.js",
  "./back-fix.js",
  "./community-chat.js",
  "./islamic-plus.js",
  "./online-games-v7.js",
  "./license-v7.js",
  "./v9-suite.js",
  "./v10-calls-fix.js",
  "./v10-stickers.js",
  "./v10-offline-10.js"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS).catch(() => {}))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request).then((cached) =>
      cached || fetch(e.request).then((resp) => {
        const clone = resp.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, clone));
        return resp;
      }).catch(() => cached)
    )
  );
});
