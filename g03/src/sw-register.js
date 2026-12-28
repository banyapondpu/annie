// Register the game service worker for both `/` and `/g03/`.
// A failed registration must never block standalone play or LINE LIFF.

export function gameBasePath(pathname = '') {
  if (pathname === '/g03' || pathname.startsWith('/g03/')) return '/g03/'
  return './'
}

export function registerGameWorker(nav = globalThis.navigator, loc = globalThis.location) {
  if (!nav?.serviceWorker || !loc?.href) return Promise.resolve(null)
  const base = gameBasePath(loc.pathname || '')
  const script = base === './' ? new URL('./sw.js', loc.href).href : `${loc.origin}/g03/sw.js`
  const scope = base === './' ? new URL('./', loc.href).pathname : '/g03/'
  return nav.serviceWorker.register(script, { scope }).catch(() => null)
}
