const prefix = 'caderno-vistos:' + self.registration.scope + '|';
const cacheName = prefix + '1';
const assets = ['index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'].map(name => new URL(name, self.registration.scope).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  const isEntry = event.request.mode === 'navigate' && [self.registration.scope, assets[0]].includes(url.origin + url.pathname);
  if (event.request.method !== 'GET' || (!isEntry && !assets.includes(url.href))) return;
  event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(isEntry ? assets[0] : url.href)) || fetch(event.request)));
});
