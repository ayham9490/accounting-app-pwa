const CACHE_NAME = 'accounting-app-v1';
const ASSETS = [
  'index.html',
  'offline.html',
  'assets/css/style.css',
  'assets/js/app.js',
  'assets/js/config.js',
  'assets/js/supabase.js',
  'assets/js/ui.js',
  'manifest.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(ASSETS))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => response || fetch(event.request))
      .catch(() => caches.match('offline.html'))
  );
});
