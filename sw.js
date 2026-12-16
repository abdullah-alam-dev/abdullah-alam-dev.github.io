/* PWA-lite: cache the shell so the site works offline after first visit. */
const CACHE = 'aa-8e3f4bb571';
const CORE = ['./', 'index.html', 'css/style.css', 'js/main.js', 'assets/favicon.svg', 'manifest.webmanifest'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  // This origin also hosts other project sites (/first-contact/, /livewire/, ...).
  // Only ever touch this site's own files.
  const path = new URL(req.url).pathname;
  const OWN = path === '/' || path === '/index.html' || path === '/manifest.webmanifest' || /^\/(css|js|assets)\//.test(path);
  if (!OWN) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put('index.html', copy)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  })));
});
