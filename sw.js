/* Offline support. The app shell is cached as one release; library photos are cached as they are viewed. */
const RELEASE = 'field-director-app-43.0.0-d722113d', PHOTOS = 'field-director-photos-1', SHELL = ["index.html","app.js","app.css","manifest.json","icon.svg"];
const ours = name => name.startsWith('field-director-') || /^field-director-v\d+/.test(name);

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(RELEASE);
  await cache.addAll(SHELL.map(f => new Request(f, { cache: 'reload' })));
  // Coming from v42 or earlier: its pages cannot ask for the update, so take over at the next load.
  if ((await caches.keys()).some(k => /^field-director-v\d+/.test(k))) await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (ours(k) && k !== RELEASE && k !== PHOTOS) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('message', e => { if (e.data === 'SKIP_WAITING') self.skipWaiting(); });

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  if (e.request.mode === 'navigate' && /\/(index\.html)?$/.test(url.pathname)) { e.respondWith((async () => (await caches.match('index.html', { cacheName: RELEASE })) || fetch(e.request))()); return; }
  const photo = url.pathname.includes('/assets/photos/');
  e.respondWith((async () => {
    const hit = await caches.match(e.request, { cacheName: photo ? PHOTOS : RELEASE, ignoreSearch: true }); if (hit) return hit;
    const res = await fetch(e.request);
    if (photo && res.ok) { const copy = res.clone(); e.waitUntil(caches.open(PHOTOS).then(c => c.put(e.request, copy))); }
    return res;
  })());
});
