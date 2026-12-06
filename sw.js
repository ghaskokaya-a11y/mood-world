// Çevrimdışı çalışma: önce ağ (güncellemeler hemen gelsin), bağlantı yoksa önbellek.
const VERSION = 'moodworld-v24';
const SHELL = [
  './', './index.html', './admin.html', './manifest.webmanifest', './assets/icons/icon.svg', './assets/icons/apple-touch-icon.png',
  './src/app.js', './src/admin/admin.js', './src/admin/transport.js', './src/engine/util.js', './src/engine/stage.js',
  './src/scenes/room.js', './src/scenes/day.js', './src/characters/hero.js', './src/characters/cat.js', './src/characters/dog.js', './src/animations/effects.js',
  './src/moods/moods.js', './src/moods/promo.js', './src/audio/audio.js', './src/events/bus.js', './src/events/gifts.js', './src/events/giftMood.js',
  './src/voting/voting.js', './src/security/commands.js', './src/analytics/session.js', './src/localization/strings.js',
];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.endsWith('/events')) return;
  e.respondWith(fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
