const prefix = `bestiary:${self.registration.scope}:`;
const cacheName = prefix + VERSION;
const index = new URL('index.html', self.registration.scope).href;
const files = new Set(FILES.map(file => new URL(file, self.registration.scope).href));
const portraitRoot = new URL('portraits/', self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    await cache.addAll([...files].map(url => new Request(url, { cache: 'reload' })));
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !url.href.startsWith(self.registration.scope)) return;
  const key = event.request.mode === 'navigate' ? index : url.href;
  const portrait = key.startsWith(portraitRoot) && /^[a-z0-9-]+-[a-f0-9]{12}\.webp$/.test(key.slice(portraitRoot.length));
  if (!files.has(key) && !portrait) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(key);
    if (cached) return cached;
    const response = await fetch(event.request);
    if (portrait && response.ok && response.headers.get('content-type')?.startsWith('image/webp')) {
      await cache.put(key, response.clone()).catch(() => {});
    }
    return response;
  })());
});
