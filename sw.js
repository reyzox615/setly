const CACHE = 'setly-17';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'body.js', 'sync.js', 'chrono.js', 'pics.bin', 'lib.js', 'libui.js', 'ui.js', 'extra.js', 'live.js', 'coach.js', 'photos.js', 'body3d.js', 'muscles.bin', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, {cache:'reload'}))))));
// les caches des anciennes versions sont supprimés, sinon ils répondraient en premier hors ligne
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('setly-') && k !== CACHE).map(k => caches.delete(k))))));
// Réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.open(CACHE).then(c => c.match(e.request))));
});
