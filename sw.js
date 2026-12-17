const CACHE = 'thermalab-app5';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('thermalab-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// index.html: se abre la copia guardada (la app la reemplaza al pulsar "Actualizar").
// Lo demás: primero la red y, sin internet, la copia.
self.addEventListener('fetch', e => {
  const scope = self.registration.scope, path = e.request.url.split(/[?#]/)[0];
  if (e.request.method !== 'GET' || e.request.cache === 'no-store' || !path.startsWith(scope)) return;
  if (path === scope || path === scope + 'index.html') {
    e.respondWith(caches.open(CACHE).then(c => c.match(scope + 'index.html')).then(r => r || fetch(e.request)));
    return;
  }
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
