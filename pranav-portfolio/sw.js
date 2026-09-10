/* ------------------------------------------------------------------
   Service worker.

   Two strategies, because the right answer differs by file type:

   - HTML, CSS and JS use network-first. You always get the newest
     version when you're online, and the cached copy only appears if the
     network fails. Without this, a cached page would keep serving after
     you've pushed an update.

   - Images, fonts, icons and video use cache-first. They're large and
     they never change without also changing their filename, so going to
     the network for them again is wasted time and data.

   Bump CACHE_VERSION whenever you deploy; old caches are deleted on
   activate, so nothing accumulates.
   ------------------------------------------------------------------ */

const CACHE_VERSION = 'pranav-v2';
const CORE = [
  './',
  './index.html',
  './case-studies.html',
  './case-vericred.html',
  './case-expos.html',
  './case-hospital.html',
  './case-ml.html',
  './src/style.css',
  './src/case.css',
  './src/main.js',
  './src/data.js',
  './favicon.svg',
  './site.webmanifest'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE_VERSION)
      /* one bad URL must not fail the whole install */
      .then(c => Promise.allSettled(CORE.map(u => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(k => k !== CACHE_VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const isAsset = url =>
  /\.(?:png|jpe?g|svg|webp|woff2?|mp4|ico)$/i.test(url.pathname);

self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  /* Never cache other origins — the GitHub API and the contact form
     must always hit the network or they'd return stale results. */
  if (url.origin !== location.origin) return;

  if (isAsset(url)) {
    e.respondWith(
      caches.match(request).then(hit => hit || fetch(request).then(res => {
        const copy = res.clone();
        caches.open(CACHE_VERSION).then(c => c.put(request, copy));
        return res;
      }))
    );
    return;
  }

  e.respondWith(
    fetch(request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE_VERSION).then(c => c.put(request, copy));
        return res;
      })
      .catch(() => caches.match(request).then(hit => hit || caches.match('./index.html')))
  );
});
