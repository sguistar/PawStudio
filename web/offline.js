// Cache only the public build files. No user photo or filename is ever a URL request.
const paths = new Set(FILES)
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()))

self.addEventListener('message', event => {
  if (event.data === 'offline-files') event.ports[0].postMessage({version: VERSION, files: FILES})
})
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !paths.has(url.pathname)) return
  event.respondWith(caches.match(url.pathname, { cacheName: VERSION, ignoreVary: true })
    .then(hit => hit || fetch(event.request)))
})
