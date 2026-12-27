// Нээгдэх файлуудыг хадгалж, интернэтгүй үед ч аппыг нээнэ.
const V = 'hog-1';
const SHELL = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (r.mode === 'navigate' && u.origin === location.origin) {
    e.respondWith(fetch(r).then(x => {
      if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(V).then(c => c.put('./', y))); }
      return x;
    }).catch(() => caches.match('./')));
  } else if (u.origin === location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(r).then(h => h || fetch(r).then(x => {
      if (x.ok) { const y = x.clone(); e.waitUntil(caches.open(V).then(c => c.put(r, y))); }
      return x;
    })));
  }
});
