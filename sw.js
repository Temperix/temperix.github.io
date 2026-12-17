const CACHE = 'thermalab-app12';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('thermalab-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// App instalada (?app): abre la copia guardada; solo cambia al pulsar "Actualizar".
// Web: siempre lo último de la red, sin tocar la copia de la app. Sin internet, la copia.
self.addEventListener('fetch', e => {
  const scope = self.registration.scope, url = new URL(e.request.url), path = url.origin + url.pathname;
  if (e.request.method !== 'GET' || e.request.cache === 'no-store' || !path.startsWith(scope)) return;
  const saved = () => caches.open(CACHE).then(c => c.match(scope + 'index.html'));
  if (path === scope || path === scope + 'index.html') {
    e.respondWith(url.searchParams.has('app')
      ? saved().then(r => r || fetch(e.request))
      : fetch(e.request, {cache: 'no-cache'}).catch(saved));
    return;
  }
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
