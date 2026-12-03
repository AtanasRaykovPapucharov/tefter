/* Тефтерът offline: the book keeps working without a network once it has been opened.
   Pages: network first, the saved copy when offline. Files (scripts, fonts, pictures):
   the saved copy first, since their names change with every new version. */
const CACHE = 'tefter-v2'
const CORE = ['./', 'index.html', 'favicon.svg', 'manifest.webmanifest', 'icons/icon-192.png']
const MAX_FILES = 400

// the whole book at once: the core files, then every built file from precache.json
// (written by the build). A file that fails is fetched later, when it is needed.
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches
      .open(CACHE)
      .then(async (c) => {
        await c.addAll(CORE)
        try {
          const list = await (await fetch('precache.json', { cache: 'no-store' })).json()
          await Promise.allSettled(list.filter((f) => f !== 'index.html' && !f.endsWith('.woff')).map((f) => c.add(f)))
        } catch {
          /* no list (development): files are saved as they are opened */
        }
      })
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

async function trim(cache) {
  const keys = await cache.keys()
  for (const k of keys.slice(0, Math.max(0, keys.length - MAX_FILES))) await cache.delete(k)
}

self.addEventListener('fetch', (e) => {
  const req = e.request
  const url = new URL(req.url)
  if (req.method !== 'GET' || url.origin !== self.location.origin) return // the hub and other sites: untouched

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone()
          caches.open(CACHE).then((c) => c.put('index.html', copy))
          return res
        })
        .catch(() => caches.match('index.html')),
    )
    return
  }

  e.respondWith(
    caches.match(req).then(
      (hit) =>
        hit ||
        fetch(req).then((res) => {
          if (res.ok) {
            const copy = res.clone()
            caches.open(CACHE).then((c) => c.put(req, copy).then(() => trim(c)))
          }
          return res
        }),
    ),
  )
})
