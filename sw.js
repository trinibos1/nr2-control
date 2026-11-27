const VERSION = "0a149b9f91331be8";
const SHELL = ["./assets/index-BQOVK8CN.css","./assets/index-wwhGvqLk.js","./icon-192.png","./icon-512.png","./index.html","./manifest.webmanifest"];
const scope = self.registration.scope;
const prefix = 'nr2-control:' + scope + ':';
const cacheName = prefix + VERSION;
const shell = new Set(SHELL.map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll([...shell])));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return;
  if (request.mode === 'navigate') {
    const url = new URL(request.url);
    if (url.pathname !== new URL(scope).pathname && url.pathname !== new URL('index.html', scope).pathname) return;
    event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(new URL('index.html', scope))) ?? fetch(request)));
  } else if (shell.has(request.url)) {
    event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(request)) ?? fetch(request)));
  }
});
