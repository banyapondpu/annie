import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { criticalAssetFiles } from '../src/plates.js'

const dist = fileURLToPath(new URL('../dist', import.meta.url))
const criticalFiles = criticalAssetFiles()

function isCriticalPlate(name) {
  if (!name.endsWith('.webp')) return true
  const base = name.split('/').pop()
  return criticalFiles.some((file) => {
    const stem = file.replace(/\.webp$/, '')
    return base === file || base.startsWith(`${stem}-`)
  })
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name)
    if (statSync(path).isDirectory()) walk(path, out)
    else out.push(path)
  }
  return out
}

const files = walk(dist)
  .map((path) => relative(dist, path).split('\\').join('/'))
  .filter((name) => name !== 'sw.js' && !name.startsWith('api/') && !name.endsWith('.map'))
  .sort()

const hash = createHash('sha256')
for (const name of files) {
  hash.update(name)
  hash.update(readFileSync(join(dist, name)))
}
const version = hash.digest('hex').slice(0, 12)
const precache = ['./', './index.html', ...files.filter((name) => name !== 'index.html' && isCriticalPlate(name)).map((name) => `./${name}`)]

const source = `/* g03 asset cache ${version} */
const CACHE = 'g03-${version}'
const PRECACHE = ${JSON.stringify(precache, null, 2)}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(
      keys.filter((key) => key.startsWith('g03-') && key !== CACHE).map((key) => caches.delete(key)),
    )).then(() => self.clients.claim()),
  )
})

function isApi(url) {
  return url.pathname === '/api' || url.pathname.startsWith('/api/') || url.pathname.includes('/api/')
}

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin || isApi(url)) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then((response) => {
        const copy = response.clone()
        caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {})
        return response
      }).catch(() => caches.match(request).then((hit) => hit || caches.match('./index.html') || caches.match('./'))),
    )
    return
  }

  event.respondWith(
    caches.match(request).then((hit) => {
      if (hit) return hit
      return fetch(request).then((response) => {
        if (!response || response.status !== 200 || response.type !== 'basic') return response
        const copy = response.clone()
        caches.open(CACHE).then((cache) => cache.put(request, copy)).catch(() => {})
        return response
      })
    }),
  )
})
`

writeFileSync(join(dist, 'sw.js'), source)
console.log(`wrote dist/sw.js cache g03-${version} (${precache.length} urls)`)
