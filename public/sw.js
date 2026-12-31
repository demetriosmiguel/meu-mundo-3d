const CACHE_NAME = '3demix-v2.37.1';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/vitrine.html',
  '/default-images.js',
  '/gcode-parser.js',
  '/care-card.js',
  '/badge-maker.js',
  '/invoice-importer.js',
  '/sales-tools.js',
  '/team-audit.js',
  '/workspace-access.js',
  '/notifications-center.js',
  '/manager-dashboard.js',
  '/vitrine-cliente.js',
  '/vitrine-core.js',
  '/tasks-board.js',
  '/promo-campaign.js',
  '/manifest.json',
  '/marca/icone-192.png',
  '/marca/logo-cor.webp',
  '/marca/logo-branco-ciano.webp',
  '/marca/montserrat-latin.woff2'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  // Network-first so Firebase Hosting deploys appear immediately, with cache fallback offline
  event.respondWith(
    fetch(event.request)
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
