// Guarda solo los archivos estáticos de la app. Los datos de salud nunca pasan por aquí.
const CACHE = 'mi-camino-1798234511987';
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(['./', './manifest.webmanifest', './icon.svg', './icon-180.png', './icon-192.png', ...(["./assets/dancing-script-latin-600-normal-CPV09LMe.woff2","./assets/index-BMl4SRs2.js","./assets/index-DARO2eG9.css","./assets/inter-latin-wght-normal-CPo4TwZS.woff2","./assets/portada-Cvh8AKN-.webp"])]);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  // Red primero (para recibir versiones nuevas); sin conexión, la copia guardada.
  e.respondWith(fetch(request).then((res) => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy))); }
    return res;
  }).catch(async () => (await caches.match(request, { ignoreSearch: true, ignoreVary: true }))
    ?? (request.mode === 'navigate' ? await caches.match('./', { ignoreVary: true }) : undefined)
    ?? Response.error()));
});
