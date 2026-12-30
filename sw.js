const VERSION = "pawstudio-29f52bcbcf0a659d", FILES = ["/PawStudio/","/PawStudio/models/pawstudio_multitask_int8.onnx","/PawStudio/paw.svg","/PawStudio/assets/runtime-f449137daba6.bin","/PawStudio/samples/dog.jpg","/PawStudio/samples/cat.jpg","/PawStudio/samples/kitten.jpg","/PawStudio/samples/pup.jpg","/PawStudio/assets/index-HkDgcC7J.js","/PawStudio/assets/browser-BkkkfK2h.js","/PawStudio/assets/export-BG__2KKM.js","/PawStudio/assets/html2canvas-DO064qLz.js","/PawStudio/assets/index.es-BfFVtyAY.js","/PawStudio/assets/pdfExporter-CNwivmiG.js","/PawStudio/assets/purify.es-DpYQ8KxK.js","/PawStudio/assets/barlow-condensed-latin-700-normal-Dmwat-ge.woff","/PawStudio/assets/barlow-condensed-latin-700-normal-v1xN8_Wq.woff2","/PawStudio/assets/bodoni-moda-latin-700-normal-B4v_frWu.woff","/PawStudio/assets/bodoni-moda-latin-700-normal-_PBEXphw.woff2","/PawStudio/assets/bricolage-grotesque-latin-ext-wght-normal-BzvOKk0a.woff2","/PawStudio/assets/bricolage-grotesque-latin-wght-normal-CSj8YlpE.woff2","/PawStudio/assets/bricolage-grotesque-vietnamese-wght-normal-CP_kUC2S.woff2","/PawStudio/assets/caveat-latin-700-normal-D8_1Nw6V.woff2","/PawStudio/assets/caveat-latin-700-normal-cPyBTTZN.woff","/PawStudio/assets/index-CXnKkOuS.css","/PawStudio/assets/inference.worker-DmStjND0.js","/PawStudio/index.html"];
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
