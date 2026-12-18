import test from 'node:test'
import assert from 'node:assert/strict'
import {
  createLiff,
  defaultLangFromLine,
  initLiff,
  type LiffAdapter,
  type LiffProfile,
} from './liff.ts'

const PROFILE: LiffProfile = {
  userId: 'U123',
  displayName: 'นิวัฒน์',
  pictureUrl: 'https://example.test/n.jpg',
}

function mockAdapter(partial: Partial<LiffAdapter> = {}): LiffAdapter & { calls: Record<string, number> } {
  const calls: Record<string, number> = {}
  const bump = (name: string) => {
    calls[name] = (calls[name] || 0) + 1
  }
  return {
    calls,
    init: async () => { bump('init') },
    isInClient: () => { bump('isInClient'); return false },
    isLoggedIn: () => { bump('isLoggedIn'); return false },
    login: () => { bump('login') },
    getOS: () => { bump('getOS'); return 'ios' },
    getLanguage: () => { bump('getLanguage'); return 'th-TH' },
    getProfile: async () => { bump('getProfile'); return PROFILE },
    isApiAvailable: () => { bump('isApiAvailable'); return false },
    shareTargetPicker: async () => { bump('shareTargetPicker'); return { status: 'success' } },
    closeWindow: () => { bump('closeWindow') },
    ...partial,
  }
}

test('an empty LIFF id stays standalone and does not init', async () => {
  const adapter = mockAdapter()
  const client = createLiff({ liffId: '   ', adapter })
  const state = await client.init()
  assert.equal(state.ready, true)
  assert.equal(state.configured, false)
  assert.equal(state.mode, 'standalone')
  assert.equal(state.error, null)
  assert.equal(state.profile, null)
  assert.equal(adapter.calls.init || 0, 0)
  const again = await client.init()
  assert.equal(again.mode, 'standalone')
  assert.equal(adapter.calls.init || 0, 0)
  client.login()
  client.close()
  assert.equal(adapter.calls.login || 0, 0)
  assert.equal(adapter.calls.closeWindow || 0, 0)
})

test('in-client init loads a profile only after login', async () => {
  let loggedIn = true
  const adapter = mockAdapter({
    isInClient: () => true,
    isLoggedIn: () => loggedIn,
    getLanguage: () => 'th',
    getOS: () => 'android',
  })
  const client = createLiff({ liffId: '1234-AbCd', adapter })
  const [first, second] = await Promise.all([client.init(), client.init()])
  assert.equal(adapter.calls.init, 1)
  assert.equal(first.mode, 'liff')
  assert.equal(second.configured, true)
  assert.equal(first.isInClient, true)
  assert.equal(first.isLoggedIn, true)
  assert.equal(first.os, 'android')
  assert.equal(first.language, 'th')
  assert.equal(first.profile?.displayName, 'นิวัฒน์')
  assert.equal(adapter.calls.getProfile, 1)
  assert.equal(adapter.calls.login || 0, 0)

  loggedIn = false
  const quiet = createLiff({
    liffId: '1234-AbCd',
    adapter: mockAdapter({
      isInClient: () => true,
      isLoggedIn: () => false,
    }),
  })
  const guest = await quiet.init()
  assert.equal(guest.isLoggedIn, false)
  assert.equal(guest.profile, null)
  assert.equal(guest.mode, 'liff')
  quiet.login()
  const guestAdapterCalls = quiet.getState()
  assert.equal(guestAdapterCalls.isInClient, true)
})

test('login is available once init succeeded and the player is logged out', async () => {
  const adapter = mockAdapter({
    isInClient: () => true,
    isLoggedIn: () => false,
  })
  const client = createLiff({ liffId: '200-line', adapter })
  await client.init()
  client.login()
  client.login()
  assert.equal(adapter.calls.login, 2)
  client.close()
  assert.equal(adapter.calls.closeWindow, 1)
})

test('init failure and a hung init both leave the game playable', async () => {
  const broken = mockAdapter({
    init: async () => {
      throw new Error('endpoint mismatch')
    },
  })
  const failed = await createLiff({ liffId: '9999-bad', adapter: broken }).init()
  assert.equal(failed.ready, true)
  assert.equal(failed.configured, true)
  assert.equal(failed.mode, 'standalone')
  assert.equal(failed.error, 'endpoint mismatch')
  assert.equal(failed.profile, null)

  const hung = mockAdapter({
    init: () => new Promise(() => {}),
  })
  const timed = await createLiff({ liffId: '9999-slow', adapter: hung, timeoutMs: 20 }).init()
  assert.equal(timed.ready, true)
  assert.equal(timed.mode, 'standalone')
  assert.equal(timed.error, 'liff init timed out')
  assert.equal(hung.calls.getProfile || 0, 0)
})

test('a profile error keeps the LIFF session and skips the name', async () => {
  const adapter = mockAdapter({
    isLoggedIn: () => true,
    getProfile: async () => {
      throw new Error('profile denied')
    },
  })
  const state = await createLiff({ liffId: '123-ok', adapter }).init()
  assert.equal(state.mode, 'liff')
  assert.equal(state.ready, true)
  assert.equal(state.profile, null)
  assert.equal(state.error, 'profile denied')
})

test('share uses the target picker, then the web share sheet, then the clipboard', async () => {
  let sent = ''
  const picker = mockAdapter({
    isInClient: () => true,
    isLoggedIn: () => true,
    isApiAvailable: (api) => api === 'shareTargetPicker',
    shareTargetPicker: async (messages) => {
      sent = messages[0].text
      return { status: 'success' }
    },
  })
  const lined = createLiff({ liffId: '123-share', adapter: picker })
  await lined.init()
  const picked = await lined.share('จบเรื่อง', 'https://annie-g03.vercel.app/')
  assert.deepEqual(picked, { ok: true, method: 'shareTargetPicker' })
  assert.match(sent, /จบเรื่อง/)
  assert.match(sent, /annie-g03\.vercel\.app/)

  const cancelled = mockAdapter({
    isApiAvailable: () => true,
    shareTargetPicker: async () => {
      throw new Error('cancel')
    },
  })
  const cancelClient = createLiff({ liffId: '123-share', adapter: cancelled })
  await cancelClient.init()
  const cancelResult = await cancelClient.share('hello')
  assert.deepEqual(cancelResult, { ok: false, method: 'shareTargetPicker' })

  let web = ''
  const webClient = createLiff({
    liffId: '',
    share: async (data) => {
      web = `${data.text}|${data.url}`
    },
  })
  const shared = await webClient.share('Sop Lor Suea', 'https://annie-g03.vercel.app/')
  assert.deepEqual(shared, { ok: true, method: 'navigator.share' })
  assert.match(web, /Sop Lor Suea/)

  const aborted = createLiff({
    liffId: '',
    share: async () => {
      const error = new Error('abort')
      error.name = 'AbortError'
      throw error
    },
    clipboardWrite: async () => {
      throw new Error('should not copy after cancel')
    },
  })
  assert.deepEqual(await aborted.share('nope'), { ok: false, method: 'navigator.share' })

  let copied = ''
  const clip = createLiff({
    liffId: '',
    clipboardWrite: async (text) => {
      copied = text
    },
  })
  const pasted = await clip.share('ศพล่อเสือ', 'https://annie-g03.vercel.app/')
  assert.deepEqual(pasted, { ok: true, method: 'clipboard' })
  assert.match(copied, /ศพล่อเสือ/)
  assert.match(copied, /https:\/\/annie-g03\.vercel\.app/)

  const none = createLiff({
    liffId: '',
    clipboardWrite: async () => {
      throw new Error('denied')
    },
  })
  assert.deepEqual(await none.share('x'), { ok: false, method: 'none' })
})

test('LINE language defaults to Thai only when it starts with th', () => {
  assert.equal(defaultLangFromLine('th'), 'th')
  assert.equal(defaultLangFromLine('th-TH'), 'th')
  assert.equal(defaultLangFromLine(' TH '), 'th')
  assert.equal(defaultLangFromLine('en'), 'en')
  assert.equal(defaultLangFromLine('en-US'), 'en')
  assert.equal(defaultLangFromLine('ja'), 'en')
  assert.equal(defaultLangFromLine(''), 'en')
  assert.equal(defaultLangFromLine(null), 'en')
  assert.equal(defaultLangFromLine(undefined), 'en')
})

test('the app client with no id resolves standalone', async () => {
  const state = await initLiff()
  assert.equal(state.mode, 'standalone')
  assert.equal(state.ready, true)
  assert.equal(state.configured, false)
  const again = await initLiff()
  assert.equal(again.ready, true)
})
