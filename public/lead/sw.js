// Lead in 21 service worker: offline lessons + daily reminder notifications.
// Pages: network first, saved copy when offline. Pictures, audio and app code: saved copy first.
const VERSION = 'lead-v6';
const STATIC = `${VERSION}-static`;
const AUDIO = `${VERSION}-audio`;
const PAGES = `${VERSION}-pages`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((c) => c.addAll(['/lead', '/lead/manifest.webmanifest', '/lead/icon-192.png']).catch(() => {}))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('lead-') && !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const isStatic = (u) =>
  (u.origin === self.location.origin &&
    (u.pathname.startsWith('/_next/static/') || /^\/lead\/(art|shots|icon|badge|apple-touch|og-|baobab)/.test(u.pathname) || /\.(webp|png|jpg|svg|woff2?)$/.test(u.pathname))) ||
  u.hostname === 'fonts.googleapis.com' ||
  u.hostname === 'fonts.gstatic.com';
const isAudio = (u) => u.origin === self.location.origin && (u.pathname.startsWith('/lead/audio/') || u.pathname.startsWith('/lead/voice/'));
const isAppPage = (u) => u.origin === self.location.origin && (u.pathname === '/' || u.pathname.startsWith('/lead') || u.pathname === '/start');

async function cacheFirst(req, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(req, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok && (res.type === 'basic' || res.type === 'cors')) cache.put(req, res.clone()).catch(() => {});
  return res;
}

// Audio elements ask for byte ranges; serve them from the saved full file.
async function audio(req) {
  const cache = await caches.open(AUDIO);
  const key = req.url.split('#')[0];
  let full = await cache.match(key);
  if (!full) {
    try {
      const res = await fetch(key);
      if (res.ok && res.status === 200) {
        await cache.put(key, res.clone());
        full = res;
      } else return fetch(req);
    } catch (e) {
      return fetch(req);
    }
  }
  const range = req.headers.get('range');
  if (!range) return full;
  const buf = await full.clone().arrayBuffer();
  const m = /bytes=(\d*)-(\d*)/.exec(range) || [];
  const start = m[1] ? parseInt(m[1], 10) : 0;
  const end = m[2] ? Math.min(parseInt(m[2], 10), buf.byteLength - 1) : buf.byteLength - 1;
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': full.headers.get('Content-Type') || 'audio/mpeg',
      'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`,
      'Content-Length': String(end - start + 1),
      'Accept-Ranges': 'bytes',
    },
  });
}

async function networkFirst(req) {
  const cache = await caches.open(PAGES);
  try {
    const res = await fetch(req);
    if (res.ok && res.type === 'basic') cache.put(req, res.clone()).catch(() => {});
    return res;
  } catch (e) {
    const hit = (await cache.match(req, { ignoreVary: true })) || (req.mode === 'navigate' ? await cache.match('/lead') : null);
    if (hit) return hit;
    throw e;
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  let u;
  try {
    u = new URL(req.url);
  } catch (e) {
    return;
  }
  if (isAudio(u)) return event.respondWith(audio(req));
  if (isStatic(u)) return event.respondWith(cacheFirst(req, STATIC));
  // Next.js page data (client-side navigation) must always match the running app code: never serve it from the cache.
  if (u.searchParams.has('_rsc') || req.headers.get('RSC') === '1' || req.headers.get('Next-Router-State-Tree')) return;
  if (isAppPage(u) && !u.pathname.startsWith('/lead/admin') && !u.pathname.startsWith('/lead/leaders/admin')) return event.respondWith(networkFirst(req));
});

// Ask the worker to save files ahead of time (e.g. today's audio).
self.addEventListener('message', (event) => {
  const d = event.data || {};
  if (d.type === 'prefetch' && Array.isArray(d.urls)) {
    event.waitUntil(
      Promise.all(
        d.urls.map((url) =>
          (url.includes('/lead/audio/') ? caches.open(AUDIO) : caches.open(STATIC)).then((c) =>
            c.match(url).then((hit) => hit || fetch(url).then((r) => (r.ok && r.status === 200 ? c.put(url, r) : null)).catch(() => null))
          )
        )
      )
    );
  }
});

self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { body: event.data ? event.data.text() : '' };
  }
  const title = data.title || 'Equip2Lead';
  event.waitUntil(
    self.registration.showNotification(title, {
      body: data.body || '',
      icon: '/lead/icon-192.png',
      badge: '/lead/badge-96.png',
      tag: 'lead21-daily',
      renotify: false,
      data: { url: data.url || '/lead' },
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || '/lead';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ('focus' in c) {
          c.navigate(url);
          return c.focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});
