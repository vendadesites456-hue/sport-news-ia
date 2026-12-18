const CACHE_NAME = 'arenapress-v3';
const SHELL_ASSETS = [
  '/',
  '/manifest.webmanifest',
  '/assets/aistudio/image_251fe1e5__1__a87ad51c.jpg',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/apple-touch-icon.png',
  '/favicon.ico',
  '/icon.svg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_ASSETS)).catch(() => undefined)
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }

  // Skip browser extension & non-HTTP(S) schemes (Chrome/Firefox/Safari extensions)
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  if (url.pathname.startsWith('/api/')) {
    if (url.pathname === '/api/stream') return;
    event.respondWith(
      fetch(req).catch(async () => {
        const cachedApi = await caches.match(req);
        if (cachedApi) return cachedApi;
        return new Response(JSON.stringify({ error: 'Offline', articles: [] }), {
          status: 503,
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
        });
      })
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => {
      const networkFetch = fetch(req)
        .then((res) => {
          if (res && res.status === 200 && url.origin === self.location.origin) {
            const copy = res.clone();
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(req, copy))
              .catch(() => undefined);
          }
          return res;
        })
        .catch(async () => {
          if (cached) return cached;
          if (req.mode === 'navigate') {
            const shell = await caches.match('/');
            if (shell) return shell;
          }
          return new Response('', { status: 504, statusText: 'Gateway Timeout' });
        });
      return cached || networkFetch;
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl =
    event.notification.data && event.notification.data.url
      ? event.notification.data.url
      : '/';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          client.postMessage({ type: 'OPEN_ARTICLE', url: targetUrl });
          return;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
      return undefined;
    })
  );
});
