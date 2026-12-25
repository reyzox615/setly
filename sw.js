const CACHE = 'setly-16';
const FILES = ['./', 'index.html', 'styles.css', 'app.js', 'body.js', 'sync.js', 'chrono.js', 'pics.bin', 'lib.js', 'libui.js', 'ui.js', 'extra.js', 'live.js', 'coach.js', 'photos.js', 'body3d.js', 'muscles.bin', 'manifest.webmanifest', 'icon-180.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))));
// Réseau d'abord (pour recevoir les mises à jour), cache si hors ligne
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
