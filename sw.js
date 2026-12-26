/* Réseau d'abord, copie locale si le réseau manque. */
const C = 'points-v4', FILES = ['./', 'app.js', 'charts.js', 'engine.js', 'figtree-400.woff2', 'figtree-600.woff2', 'foods-base.js', 'foods-plats.js', 'gabarito-600.woff2', 'gabarito-800.woff2', 'icon-180.png', 'icon-192.png', 'icon-512.png', 'icon-mask.png', 'index.html', 'manifest.webmanifest', 'pwa.js', 'recipes-fr.js', 'recipes-monde.js', 'recipes.js', 'sports.js', 'store.js'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C && x.startsWith('points-')).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; }).catch(() => caches.match(e.request, {ignoreSearch: true}).then(r => r || (e.request.mode === 'navigate' ? caches.match('./') : Response.error()))));
});
