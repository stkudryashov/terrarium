'use strict';
// This project can share a GitHub Pages origin with unrelated applications.
const scope = self.registration.scope;
const prefix = 'living-terrarium:' + scope + ':';
const version = prefix + 'v2';
const paths = [
  './', './index.html', './manifest.webmanifest',
  './icon-192.png', './icon-512.png', './apple-touch-icon.png'
].map(path => new URL(path, scope).href);

function fromServer(url) {
  return fetch(url, {cache: 'no-cache', mode: 'same-origin', redirect: 'error'})
    .then(res => {
      const type = res.headers.get('Content-Type') || '';
      const html = url === paths[0] || url === paths[1];
      if (!res.ok || (html && !type.includes('text/html')) ||
          (!html && type.includes('text/html'))) throw Error('Invalid PWA asset');
      return res;
    });
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(version);
    await Promise.all(paths.map(async url => cache.put(url, await fromServer(url))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k !== version)
      .map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// Serve the installed edition immediately. Refresh the next visit's copy
// without interrupting an open diary form. Never cache journal data.
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('Range')) return;
  const url = new URL(request.url);
  url.hash = '';
  url.search = '';
  if (!paths.includes(url.href)) return;
  const key = url.href;
  const hit = caches.match(key, {cacheName: version}).catch(() => undefined);
  const update = fromServer(key);
  event.waitUntil(update.then(async res => {
    const copy = res.clone();
    const cache = await caches.open(version);
    const aliases = key === paths[0] || key === paths[1] ? paths.slice(0, 2) : [key];
    await Promise.all(aliases.map(u => cache.put(u, copy.clone())));
  }).catch(() => {}));
  event.respondWith(hit.then(cached => cached || update));
});
