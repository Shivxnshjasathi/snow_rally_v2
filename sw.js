/* POLAR DRIFT service worker: instant repeat loads + offline play.
   Bump VERSION whenever you deploy changed models/icons so players get the new files. */
const VERSION = 'polar-drift-v6';
const CORE = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const cacheFirst = async (req) => {
  const c = await caches.open(VERSION), hit = await c.match(req);
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok && res.type !== 'opaque') c.put(req, res.clone());
  return res;
};
const networkFirst = async (req) => {
  const c = await caches.open(VERSION);
  try { const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res; }
  catch (err) { return (await c.match(req)) || (await c.match('./index.html')) || Response.error(); }
};

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (req.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('.html')) { e.respondWith(networkFirst(req)); return; }
  if (url.origin === location.origin) {
    if (url.pathname.endsWith('/models/assets.js')) return; // only used for file:// play
    if (/\/(models|icons)\//.test(url.pathname) || url.pathname.endsWith('.webmanifest')) e.respondWith(cacheFirst(req));
    return;
  }
  if (url.hostname === 'cdn.jsdelivr.net') e.respondWith(cacheFirst(req)); // version-pinned, immutable
});
