const CACHE = 'ii-bot-v17';
const SHELL = ['/', '/manifest.webmanifest', '/icon.svg', '/images/soundcloud.svg', '/tools/core.js', '/tools/ui.js', '/tools/i18n.js', '/tools/gallery.js', '/tools/gallery-ui.js', '/tools/compare-ui.js', '/tools/image-preparation.js', '/tools/music-ui.js', '/tools/artwork.js', '/tools/share-ui.js', '/tools/composer-core.js', '/tools/composer-store.js', '/tools/composer-ui.js', '/tools/chat-core.js', '/tools/chat-ui.js', '/tools/cutout-core.js', '/tools/cutout-worker.js', '/tools/cutout-ui.js', '/tools/navigation.js'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.pathname.startsWith('/api/')) return;
  event.respondWith(
    fetch(event.request)
      .catch(async () => (await caches.match(event.request)) ||
        (event.request.mode === 'navigate' ? await caches.match('/') : Response.error()))
  );
});
