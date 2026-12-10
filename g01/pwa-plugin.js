function cacheId(files) {
  let hash = 2166136261
  for (const file of [...files].sort()) {
    for (let i = 0; i < file.length; i++) hash = Math.imul(hash ^ file.charCodeAt(i), 16777619)
  }
  return (hash >>> 0).toString(36)
}

function serviceWorker(files) {
  const list = JSON.stringify([...files].sort())
  return `const CACHE = 'g01-pretty-please-${cacheId(files)}'
const ASSETS = ${list}

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

async function cached(request) {
  const cache = await caches.open(CACHE)
  const direct = await cache.match(request)
  if (direct) return direct
  const path = new URL(request.url).pathname
  const keys = await cache.keys()
  const hit = keys.find((key) => new URL(key.url).pathname === path)
  return hit ? cache.match(hit) : null
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  event.respondWith((async () => {
    const found = await cached(event.request)
    if (found) return found
    try {
      const response = await fetch(event.request)
      if (response && response.ok) {
        const cache = await caches.open(CACHE)
        await cache.put(event.request, response.clone())
      }
      return response
    } catch {
      if (event.request.mode === 'navigate') {
        const home = await cached(new Request('./index.html'))
        if (home) return home
      }
      const path = new URL(event.request.url).pathname
      return new Response('', { status: 504, statusText: path })
    }
  })())
})
`
}

export function prettyPleasePwa() {
  return {
    name: 'pretty-please-pwa',
    apply: 'build',
    generateBundle(_options, bundle) {
      const files = new Set([
        './index.html',
        './manifest.webmanifest',
        './favicon.svg',
        './apple-touch-icon.png',
        './icons/icon-192.png',
        './icons/icon-512.png',
        './icons/icon-maskable-192.png',
        './icons/icon-maskable-512.png',
      ])
      for (const name of Object.keys(bundle)) {
        if (name.endsWith('.map')) continue
        files.add(`./${name}`)
      }
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: serviceWorker(files) })
    },
  }
}
