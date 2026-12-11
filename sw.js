/* iDT Старт — офлайн-кэш. Меняй версию CACHE при каждом обновлении файлов. */
const CACHE = 'idt-start-v4';
const DAYS = Array.from({ length: 20 }, (_, i) => 'days/d' + String(i + 1).padStart(2, '0') + '.js');
const ASSETS = ['./', 'index.html', 'course.js', 'mascot.js', 'blocks.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', ...DAYS];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(ASSETS.map(a => c.add(a).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== self.location.origin) return;
  // сначала сеть (обновления приходят сразу), без сети — кэш
  e.respondWith(fetch(e.request).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)).catch(() => {}); return res; })
    .catch(() => caches.match(e.request).then(h => h || caches.match('index.html'))));
});
