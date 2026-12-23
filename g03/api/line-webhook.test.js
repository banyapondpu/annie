import test from 'node:test'
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import {
  buildPlayFlexMessage,
  handleWebhookRequest,
  resolveGameUrl,
  verifyLineSignature,
} from './line-webhook.js'

const SECRET = 'channel-secret'
const TOKEN = 'channel-token'

function sign(raw, secret = SECRET) {
  return crypto.createHmac('sha256', secret).update(raw).digest('base64')
}

function env(extra = {}) {
  return {
    LINE_CHANNEL_SECRET: SECRET,
    LINE_CHANNEL_ACCESS_TOKEN: TOKEN,
    VITE_LIFF_ID: '',
    GAME_URL: '',
    ...extra,
  }
}

test('GET reports the webhook and the game url', async () => {
  const result = await handleWebhookRequest({ method: 'GET' }, {
    env: env({ GAME_URL: 'https://annie-g03.vercel.app/g03/' }),
  })
  assert.equal(result.status, 200)
  assert.deepEqual(result.body, {
    ok: true,
    service: 'annie-g03-line-webhook',
    gameUrl: 'https://annie-g03.vercel.app/g03/',
  })
  assert.equal(resolveGameUrl({ VITE_LIFF_ID: ' 200123-AbCd ', GAME_URL: 'https://example.test/' }), 'https://liff.line.me/200123-AbCd')
  assert.equal(resolveGameUrl({}), 'https://annie-g03.vercel.app/g03/')
})

test('POST rejects a missing or wrong LINE signature', async () => {
  const raw = JSON.stringify({ events: [{ type: 'message', replyToken: 'tok', message: { type: 'text', text: 'hi' } }] })
  const calls = []
  const fetch = async () => {
    calls.push(1)
    return { ok: true }
  }
  const missing = await handleWebhookRequest({
    method: 'POST',
    headers: {},
    rawBody: raw,
  }, { env: env(), fetch })
  assert.equal(missing.status, 401)
  assert.deepEqual(missing.body, { error: 'Invalid signature' })

  const wrong = await handleWebhookRequest({
    method: 'POST',
    headers: { 'x-line-signature': sign('other-body') },
    rawBody: raw,
  }, { env: env(), fetch })
  assert.equal(wrong.status, 401)
  assert.equal(verifyLineSignature(raw, sign(raw), SECRET), true)
  assert.equal(verifyLineSignature(raw, 'nope', SECRET), false)
  assert.equal(calls.length, 0)
})

test('POST with no events is the LINE console verify ping', async () => {
  const raw = JSON.stringify({ destination: 'Uxxx', events: [] })
  const result = await handleWebhookRequest({
    method: 'POST',
    headers: { 'X-Line-Signature': sign(raw) },
    rawBody: raw,
  }, { env: env(), fetch: async () => { throw new Error('should not reply') } })
  assert.equal(result.status, 200)
  assert.deepEqual(result.body, { ok: true, verified: true })

  const parsed = await handleWebhookRequest({
    method: 'POST',
    body: { events: [] },
  }, { env: env({ LINE_CHANNEL_SECRET: '' }) })
  assert.equal(parsed.status, 200)
  assert.equal(parsed.body.verified, true)
})

test('message and follow events reply with the play card', async () => {
  const calls = []
  const fetch = async (url, options) => {
    calls.push({ url, options })
    return { ok: true }
  }
  const liffRaw = JSON.stringify({
    events: [
      { type: 'message', replyToken: 'reply-message', message: { type: 'text', text: 'เล่น' } },
      { type: 'follow', replyToken: 'reply-follow' },
      { type: 'unfollow' },
    ],
  })
  const liff = await handleWebhookRequest({
    method: 'POST',
    headers: { 'x-line-signature': sign(liffRaw) },
    rawBody: liffRaw,
  }, {
    env: env({ VITE_LIFF_ID: ' 200999-Play ' }),
    fetch,
  })
  assert.equal(liff.status, 200)
  assert.deepEqual(liff.body, { ok: true })
  assert.equal(calls.length, 2)
  assert.equal(calls[0].url, 'https://api.line.me/v2/bot/message/reply')
  assert.equal(calls[0].options.headers.Authorization, `Bearer ${TOKEN}`)
  const first = JSON.parse(calls[0].options.body)
  const second = JSON.parse(calls[1].options.body)
  assert.equal(first.replyToken, 'reply-message')
  assert.equal(second.replyToken, 'reply-follow')
  assert.equal(first.messages[0].type, 'flex')
  const card = JSON.stringify(first.messages[0])
  assert.match(card, /https:\/\/liff\.line\.me\/200999-Play/)
  assert.match(card, /HORROR COMIC · G03/)
  assert.match(card, /ศพล่อเสือ · Sop Lor Suea/)
  assert.match(card, /การ์ตูนสยองขวัญอินเทอร์แอ็กทีฟ เรื่องเล่าอาจารย์ยอด — แตะเพื่อเปิดเล่นใน LINE ได้ทันที/)
  assert.match(card, /เล่นเลย · Play Now/)
  assert.match(card, /#0B0B0D/)
  assert.match(card, /#C81E2B/)

  calls.length = 0
  const webRaw = JSON.stringify({
    events: [{ type: 'message', replyToken: 'web', message: { type: 'text', text: 'go' } }],
  })
  await handleWebhookRequest({
    method: 'POST',
    headers: { 'x-line-signature': sign(webRaw) },
    rawBody: webRaw,
  }, { env: env({ VITE_LIFF_ID: '  ' }), fetch })
  const web = JSON.parse(calls[0].options.body)
  assert.equal(web.messages[0].contents.footer.contents[0].action.uri, 'https://annie-g03.vercel.app/g03/')
  const built = buildPlayFlexMessage('https://annie-g03.vercel.app/g03/')
  assert.equal(built.contents.footer.contents[0].action.label, 'เล่นเลย · Play Now')
  assert.equal(built.contents.hero.type, 'image')
  assert.equal(built.contents.hero.url, 'https://annie-g03.vercel.app/og-cover.png')
  assert.equal(built.contents.hero.size, 'full')
  assert.equal(built.contents.hero.aspectRatio, '1200:630')
  assert.equal(built.contents.hero.aspectMode, 'cover')
  assert.deepEqual(built.contents.hero.action, {
    type: 'uri',
    uri: 'https://annie-g03.vercel.app/g03/',
  })
  assert.equal(first.messages[0].contents.hero.url, 'https://annie-g03.vercel.app/og-cover.png')
  assert.equal(first.messages[0].contents.hero.action.uri, 'https://liff.line.me/200999-Play')
})
