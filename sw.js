const CACHE = 'toca-discos-v6';
const CORE = [
  './', './index.html', './css/style.css',
  './js/catalog.js', './js/storage.js', './js/player.js', './js/app.js', './js/library.js',
  './favicon.svg', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png',
  './fonts/syne-700.woff2', './fonts/syne-800.woff2', './fonts/dm-sans-400.woff2',
  './fonts/dm-sans-600.woff2', './fonts/fraunces-600.woff2'
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Mostra o cache na hora e atualiza em segundo plano: a próxima visita já pega a versão nova.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;

  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const cached = await cache.match(request);
      const network = fetch(request)
        .then((response) => { if (response.ok) cache.put(request, response.clone()); return response; })
        .catch(() => null);
      return cached || (await network) || cache.match('./index.html');
    })
  );
});
