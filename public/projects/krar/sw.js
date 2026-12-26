// Filled in by vite.config.ts at build time.
const CACHE = 'krar-90e37398d577'
const FILES = ['./', ...["assets/anybody-extra-standard-normal-DPJ5ZEKO.woff2","assets/anybody-latin-ext-standard-normal-m33-jUX6.woff2","assets/anybody-latin-standard-normal-DRWA8oM5.woff2","assets/anybody-vietnamese-standard-normal-BRhVL_H0.woff2","assets/esm-B95Pc2BZ.js","assets/esm-Bd9GIuHM.js","assets/esm-oUG64TS2.js","assets/index-BAzV0GgN.js","assets/index-D1b1ueiL.css","assets/noto-sans-ethiopic-ethiopic-wght-normal-CoRe3KhL.woff2","assets/noto-sans-ethiopic-latin-ext-wght-normal-BSxUnUom.woff2","assets/noto-sans-ethiopic-latin-wght-normal-CQHT-QJw.woff2","assets/web-46NxKBe0.js","assets/web-BIE0serS.js","assets/web-D3JssO-A.js","favicon.svg","icons/apple-180.png","icons/icon-192.png","icons/icon-512.png","icons/maskable-512.png","manifest.webmanifest","strings/strings.json"]]
// Some servers mark files as different for each kind of request ("Vary"). Here they never are.
const KEPT = { cacheName: CACHE, ignoreSearch: true, ignoreVary: true }

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })))).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (event) => {
  // Only this app's own old copies, because other projects can live on the same site.
  event.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((key) => key.startsWith('krar-') && key !== CACHE).map((key) => caches.delete(key)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return
  if (request.mode === 'navigate') {
    // The page itself: newest when online, the kept copy when not.
    event.respondWith(fetch(request).catch(async () => (await caches.match('./', KEPT)) ?? Response.error()))
    return
  }
  event.respondWith(caches.match(request, KEPT).then((kept) => kept ?? fetch(request)))
})
