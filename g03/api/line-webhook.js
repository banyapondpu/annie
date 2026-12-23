import crypto from 'node:crypto'

const REPLY_URL = 'https://api.line.me/v2/bot/message/reply'
const DEFAULT_GAME_URL = 'https://annie-g03.vercel.app/g03/'

export const config = {
  api: {
    bodyParser: false,
  },
}

export function resolveGameUrl(env = process.env) {
  const liffId = typeof env.VITE_LIFF_ID === 'string' ? env.VITE_LIFF_ID.trim() : ''
  if (liffId) return `https://liff.line.me/${liffId}`
  const gameUrl = typeof env.GAME_URL === 'string' ? env.GAME_URL.trim() : ''
  return gameUrl || DEFAULT_GAME_URL
}

export function verifyLineSignature(rawBody, signature, secret) {
  if (!secret) return true
  if (rawBody == null || signature == null || signature === '') return false
  const expected = crypto.createHmac('sha256', secret).update(rawBody).digest('base64')
  const given = Buffer.from(String(signature))
  const want = Buffer.from(expected)
  if (given.length !== want.length) return false
  return crypto.timingSafeEqual(given, want)
}

export function buildPlayFlexMessage(gameUrl) {
  return {
    type: 'flex',
    altText: 'ศพล่อเสือ · Sop Lor Suea — เล่นเลย · Play Now',
    contents: {
      type: 'bubble',
      size: 'mega',
      styles: {
        header: { backgroundColor: '#0B0B0D' },
        body: { backgroundColor: '#0B0B0D' },
        footer: { backgroundColor: '#0B0B0D' },
      },
      hero: {
        type: 'image',
        url: 'https://annie-g03.vercel.app/og-cover.png',
        size: 'full',
        aspectRatio: '1200:630',
        aspectMode: 'cover',
        action: {
          type: 'uri',
          uri: gameUrl,
        },
      },
      header: {
        type: 'box',
        layout: 'vertical',
        backgroundColor: '#0B0B0D',
        paddingAll: '20px',
        contents: [
          {
            type: 'text',
            text: 'HORROR COMIC · G03',
            color: '#C81E2B',
            weight: 'bold',
            size: 'xs',
          },
          {
            type: 'separator',
            color: '#C81E2B',
            margin: 'md',
          },
        ],
      },
      body: {
        type: 'box',
        layout: 'vertical',
        backgroundColor: '#0B0B0D',
        paddingAll: '20px',
        contents: [
          {
            type: 'text',
            text: 'ศพล่อเสือ · Sop Lor Suea',
            color: '#F3F3F0',
            weight: 'bold',
            size: 'xl',
            wrap: true,
          },
          {
            type: 'text',
            text: 'การ์ตูนสยองขวัญอินเทอร์แอ็กทีฟ เรื่องเล่าอาจารย์ยอด — แตะเพื่อเปิดเล่นใน LINE ได้ทันที',
            color: '#F3F3F0',
            size: 'sm',
            wrap: true,
            margin: 'md',
          },
        ],
      },
      footer: {
        type: 'box',
        layout: 'vertical',
        backgroundColor: '#0B0B0D',
        paddingAll: '20px',
        contents: [
          {
            type: 'button',
            style: 'primary',
            color: '#C81E2B',
            height: 'sm',
            action: {
              type: 'uri',
              label: 'เล่นเลย · Play Now',
              uri: gameUrl,
            },
          },
        ],
      },
    },
  }
}

function headerValue(headers, name) {
  if (!headers) return ''
  if (typeof headers.get === 'function') return headers.get(name) || headers.get(name.toLowerCase()) || ''
  const found = Object.keys(headers).find((key) => key.toLowerCase() === name.toLowerCase())
  return found ? String(headers[found] ?? '') : ''
}

export function rawBodyFrom(input) {
  if (typeof input?.rawBody === 'string' || Buffer.isBuffer(input?.rawBody)) return input.rawBody
  if (typeof input?.body === 'string' || Buffer.isBuffer(input?.body)) return input.body
  if (input?.body && typeof input.body === 'object') return JSON.stringify(input.body)
  return ''
}

function parsePayload(rawBody, body) {
  if (typeof rawBody === 'string' && rawBody) return JSON.parse(rawBody)
  if (Buffer.isBuffer(rawBody) && rawBody.length) return JSON.parse(rawBody.toString('utf8'))
  if (body && typeof body === 'object') return body
  return {}
}

async function sendReply(replyToken, url, token, fetchImpl) {
  if (!token || !replyToken) return
  await fetchImpl(REPLY_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      replyToken,
      messages: [buildPlayFlexMessage(url)],
    }),
  })
}

export async function handleWebhookRequest(input, deps = {}) {
  const method = String(input?.method || 'GET').toUpperCase()
  const env = deps.env || process.env
  const url = resolveGameUrl(env)
  if (method === 'GET') {
    return { status: 200, body: { ok: true, service: 'annie-g03-line-webhook', gameUrl: url } }
  }
  if (method !== 'POST') return { status: 405, body: { error: 'Method not allowed' } }

  const secret = typeof env.LINE_CHANNEL_SECRET === 'string' ? env.LINE_CHANNEL_SECRET : ''
  const rawBody = rawBodyFrom(input)
  const signature = headerValue(input?.headers, 'x-line-signature')
  if (secret && !verifyLineSignature(rawBody, signature, secret)) {
    return { status: 401, body: { error: 'Invalid signature' } }
  }

  let payload = {}
  try {
    payload = parsePayload(rawBody, input?.body)
  } catch {
    return { status: 200, body: { ok: true } }
  }
  const events = Array.isArray(payload?.events) ? payload.events : []
  if (events.length === 0) return { status: 200, body: { ok: true, verified: true } }

  const token = typeof env.LINE_CHANNEL_ACCESS_TOKEN === 'string' ? env.LINE_CHANNEL_ACCESS_TOKEN : ''
  const fetchImpl = deps.fetch || globalThis.fetch
  for (const event of events) {
    if (!event || (event.type !== 'follow' && event.type !== 'message') || !event.replyToken) continue
    try {
      await sendReply(event.replyToken, url, token, fetchImpl)
    } catch {
      /* LINE must still receive 200 so it does not retry the webhook. */
    }
  }
  return { status: 200, body: { ok: true } }
}

async function readIncoming(req) {
  if (typeof req?.rawBody === 'string' || Buffer.isBuffer(req?.rawBody)) return req.rawBody
  if (typeof req?.body === 'string' || Buffer.isBuffer(req?.body)) return req.body
  if (req?.body && typeof req.body === 'object') return req.body
  const chunks = []
  for await (const chunk of req) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  return Buffer.concat(chunks)
}

export default async function handler(req, res) {
  try {
    const method = req?.method || 'GET'
    const incoming = method.toUpperCase() === 'GET' ? '' : await readIncoming(req)
    const parsedObject = incoming && typeof incoming === 'object' && !Buffer.isBuffer(incoming)
    const result = await handleWebhookRequest({
      method,
      headers: req?.headers || {},
      rawBody: parsedObject ? undefined : incoming,
      body: parsedObject ? incoming : undefined,
    })
    res.status(result.status).json(result.body)
  } catch {
    res.status(200).json({ ok: true })
  }
}
