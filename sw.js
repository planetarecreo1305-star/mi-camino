// Guarda solo los archivos estáticos de la app. Los datos de salud nunca pasan por aquí.
const CACHE = 'mi-camino-1798555142313';
self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(['./', './manifest.webmanifest', './icon.svg', './icon-180.png', './icon-192.png', ...(["./assets/dancing-script-latin-600-normal-CPV09LMe.woff2","./assets/felicitacion-CdTkW_0X.m4a","./assets/index-CwQV2_zt.js","./assets/index-TLL-nm-W.css","./assets/inter-latin-wght-normal-CPo4TwZS.woff2","./assets/intro-DBjTbLtr.webp","./assets/portada-Cvh8AKN-.webp"])]);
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
  if (request.url.endsWith('.mp4')) return;
  const saved = () => caches.match(request, { ignoreSearch: true, ignoreVary: true });
  const download = () => fetch(request).then((res) => {
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then((c) => c.put(request, copy))); }
    return res;
  });
  // Los archivos de assets/ cambian de nombre en cada versión: la copia guardada siempre vale.
  if (new URL(request.url).pathname.includes('/assets/')) {
    e.respondWith(saved().then((hit) => hit ?? download()));
    return;
  }
  // Lo demás, red primero para recibir versiones nuevas; con internet lento (2,5 s) o sin él, la copia.
  const fallback = async () => (await saved()) ?? (request.mode === 'navigate' ? await caches.match('./', { ignoreVary: true }) : undefined);
  const network = download();
  const slow = new Promise((r) => setTimeout(r, 2500)).then(fallback);
  e.waitUntil(network.catch(() => {}));
  e.respondWith(Promise.race([network, slow.then((hit) => hit ?? network)])
    .catch(async () => (await fallback()) ?? Response.error()));
});
