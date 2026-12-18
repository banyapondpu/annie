// LINE LIFF, with a standalone fallback when no LIFF ID is configured.
// The game never waits on a failed init, and never calls liff.login() by itself.

export const LIFF_INIT_TIMEOUT_MS = 4000

export type LiffMode = 'standalone' | 'liff'

export type ShareMethod = 'shareTargetPicker' | 'navigator.share' | 'clipboard' | 'none'

export type ShareResult = {
  ok: boolean
  method: ShareMethod
}

export type LiffProfile = {
  userId: string
  displayName: string
  pictureUrl?: string
  statusMessage?: string
}

export type LiffState = {
  ready: boolean
  configured: boolean
  mode: LiffMode
  isInClient: boolean
  isLoggedIn: boolean
  os: string | null
  language: string | null
  profile: LiffProfile | null
  error: string | null
}

export type SharePayload = {
  title?: string
  text?: string
  url?: string
}

export type LiffTextMessage = {
  type: 'text'
  text: string
}

export type LiffAdapter = {
  init: (config: { liffId: string }) => Promise<void>
  isInClient: () => boolean
  isLoggedIn: () => boolean
  login: () => void
  getOS: () => string | null | undefined
  getLanguage: () => string | null | undefined
  getProfile: () => Promise<LiffProfile>
  isApiAvailable: (api: string) => boolean
  shareTargetPicker: (messages: LiffTextMessage[]) => Promise<{ status?: string } | void>
  closeWindow: () => void
}

export type CreateLiffOptions = {
  liffId?: string
  adapter?: LiffAdapter
  loadAdapter?: () => Promise<LiffAdapter>
  timeoutMs?: number
  share?: (data: SharePayload) => Promise<void>
  clipboardWrite?: (text: string) => Promise<void>
}

export type LiffClient = {
  init: () => Promise<LiffState>
  login: () => void
  share: (message: string, url?: string) => Promise<ShareResult>
  close: () => void
  getState: () => LiffState
  subscribe: (listener: (state: LiffState) => void) => () => void
}

const EMPTY: LiffState = {
  ready: false,
  configured: false,
  mode: 'standalone',
  isInClient: false,
  isLoggedIn: false,
  os: null,
  language: null,
  profile: null,
  error: null,
}

export function defaultLangFromLine(language: string | null | undefined): 'th' | 'en' {
  return (language || '').trim().toLowerCase().startsWith('th') ? 'th' : 'en'
}

export function readLiffId(explicit?: string): string {
  if (explicit !== undefined) return explicit.trim()
  const value = import.meta.env?.VITE_LIFF_ID
  return typeof value === 'string' ? value.trim() : ''
}

function errorText(error: unknown, fallback: string): string {
  if (error instanceof Error && error.message) return error.message
  if (typeof error === 'string' && error) return error
  return fallback
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('liff init timed out')), ms)
    promise.then(
      (value) => {
        clearTimeout(timer)
        resolve(value)
      },
      (error) => {
        clearTimeout(timer)
        reject(error)
      },
    )
  })
}

function shareBody(message: string, url?: string): string {
  const text = (message || '').trim()
  const link = (url || '').trim()
  if (text && link) return `${text}\n${link}`
  return text || link
}

export function createLiff(options: CreateLiffOptions = {}): LiffClient {
  let state: LiffState = { ...EMPTY }
  let adapter: LiffAdapter | null = options.adapter || null
  let pending: Promise<LiffState> | null = null
  const listeners = new Set<(state: LiffState) => void>()

  function snapshot(): LiffState {
    return {
      ...state,
      profile: state.profile ? { ...state.profile } : null,
    }
  }

  function emit() {
    const next = snapshot()
    for (const listener of listeners) listener(next)
  }

  function standDown(configured: boolean, error: string | null) {
    state = {
      ...EMPTY,
      ready: true,
      configured,
      mode: 'standalone',
      error,
    }
  }

  async function init(): Promise<LiffState> {
    if (pending) return pending
    pending = runInit()
    return pending
  }

  async function runInit(): Promise<LiffState> {
    const liffId = readLiffId(options.liffId)
    if (!liffId) {
      standDown(false, null)
      emit()
      return snapshot()
    }
    try {
      if (!adapter) {
        const load = options.loadAdapter || loadDefaultAdapter
        adapter = await load()
      }
      const started = adapter.init({ liffId })
      started.catch(() => {})
      await withTimeout(started, options.timeoutMs ?? LIFF_INIT_TIMEOUT_MS)
      const loggedIn = safeBool(() => adapter?.isLoggedIn())
      let profile: LiffProfile | null = null
      let error: string | null = null
      if (loggedIn && adapter) {
        try {
          profile = await adapter.getProfile()
        } catch (caught) {
          error = errorText(caught, 'liff profile failed')
        }
      }
      state = {
        ready: true,
        configured: true,
        mode: 'liff',
        isInClient: safeBool(() => adapter?.isInClient()),
        isLoggedIn: loggedIn,
        os: textOrNull(safeCall(() => adapter?.getOS())),
        language: textOrNull(safeCall(() => adapter?.getLanguage())),
        profile,
        error,
      }
    } catch (caught) {
      standDown(true, errorText(caught, 'liff init failed'))
    }
    emit()
    return snapshot()
  }

  function login() {
    if (state.mode !== 'liff' || state.isLoggedIn || !adapter) return
    try {
      adapter.login()
    } catch (caught) {
      state = { ...state, error: errorText(caught, 'liff login failed') }
      emit()
    }
  }

  async function share(message: string, url?: string): Promise<ShareResult> {
    const text = shareBody(message, url)
    if (state.mode === 'liff' && adapter && safeBool(() => adapter?.isApiAvailable('shareTargetPicker'))) {
      try {
        const result = await adapter.shareTargetPicker([{ type: 'text', text }])
        return { ok: result?.status === 'success', method: 'shareTargetPicker' }
      } catch {
        return { ok: false, method: 'shareTargetPicker' }
      }
    }
    if (options.share) {
      try {
        await options.share({ title: (message || '').split('\n')[0] || undefined, text: message, url })
        return { ok: true, method: 'navigator.share' }
      } catch (caught) {
        const name = caught instanceof Error ? caught.name : ''
        if (name === 'AbortError') return { ok: false, method: 'navigator.share' }
      }
    } else if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: (message || '').split('\n')[0] || undefined, text: message, url })
        return { ok: true, method: 'navigator.share' }
      } catch (caught) {
        const name = caught instanceof Error ? caught.name : ''
        if (name === 'AbortError') return { ok: false, method: 'navigator.share' }
      }
    }
    const write = options.clipboardWrite
      || (typeof navigator !== 'undefined' && navigator.clipboard ? (value: string) => navigator.clipboard.writeText(value) : null)
    if (write) {
      try {
        await write(text)
        return { ok: true, method: 'clipboard' }
      } catch {
        return { ok: false, method: 'none' }
      }
    }
    return { ok: false, method: 'none' }
  }

  function close() {
    if (!state.isInClient || !adapter) return
    try {
      adapter.closeWindow()
    } catch (caught) {
      state = { ...state, error: errorText(caught, 'liff close failed') }
      emit()
    }
  }

  function subscribe(listener: (next: LiffState) => void) {
    listeners.add(listener)
    if (state.ready) listener(snapshot())
    return () => listeners.delete(listener)
  }

  return {
    init,
    login,
    share,
    close,
    getState: snapshot,
    subscribe,
  }
}

function safeBool(read: () => boolean | undefined): boolean {
  try {
    return !!read()
  } catch {
    return false
  }
}

function safeCall<T>(read: () => T): T | null {
  try {
    return read()
  } catch {
    return null
  }
}

function textOrNull(value: unknown): string | null {
  return typeof value === 'string' && value ? value : null
}

async function loadDefaultAdapter(): Promise<LiffAdapter> {
  const mod = await import('@line/liff')
  return adapterFromLiff(mod.default)
}

type LineSdk = {
  init: (config: { liffId: string }) => Promise<void>
  isInClient: () => boolean
  isLoggedIn: () => boolean
  login: () => void
  getOS: () => string
  getLanguage: () => string
  getProfile: () => Promise<LiffProfile>
  isApiAvailable: (api: string) => boolean
  shareTargetPicker: LiffAdapter['shareTargetPicker']
  closeWindow: () => void
}

export function adapterFromLiff(liff: LineSdk): LiffAdapter {
  return {
    init: (config) => liff.init(config),
    isInClient: () => liff.isInClient(),
    isLoggedIn: () => liff.isLoggedIn(),
    login: () => liff.login(),
    getOS: () => liff.getOS(),
    getLanguage: () => liff.getLanguage(),
    getProfile: () => liff.getProfile(),
    isApiAvailable: (api) => liff.isApiAvailable(api),
    shareTargetPicker: (messages) => liff.shareTargetPicker(messages),
    closeWindow: () => liff.closeWindow(),
  }
}

let singleton: LiffClient | null = null

function appLiff(): LiffClient {
  if (!singleton) {
    singleton = createLiff({
      share: (data) => navigator.share(data),
      clipboardWrite: (text) => navigator.clipboard.writeText(text),
    })
  }
  return singleton
}

export function initLiff(): Promise<LiffState> {
  return appLiff().init()
}

export function loginLiff(): void {
  appLiff().login()
}

export function shareGameResult(message: string, url?: string): Promise<ShareResult> {
  return appLiff().share(message, url)
}

export function closeLiffWindow(): void {
  appLiff().close()
}

export function getLiffState(): LiffState {
  return appLiff().getState()
}

export function subscribeLiff(listener: (state: LiffState) => void): () => void {
  return appLiff().subscribe(listener)
}
