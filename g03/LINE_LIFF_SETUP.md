# LINE LIFF and the Game Creator account

ศพล่อเสือ runs as a normal site when `VITE_LIFF_ID` is empty. Set the id and the same build opens inside LINE. The Messaging API webhook on the Game Creator official account replies with a play card.

The built app is served at both:

- `https://annie-g03.vercel.app/`
- `https://annie-g03.vercel.app/g03/`

Asset URLs are relative (`base: './'`), so `/` loads `/assets/...` and `/g03/` loads `/g03/assets/...`, which rewrites onto the same files. `/api/...` stays the webhook.

## Local

```bash
cd g03
cp .env.example .env
```

```bash
VITE_LIFF_ID=1234567890-AbCdEfGh
LINE_CHANNEL_SECRET=
LINE_CHANNEL_ACCESS_TOKEN=
GAME_URL=
```

Restart `npm run dev`. `VITE_LIFF_ID` is public in the client bundle. The channel secret and access token are server-only. `.env` stays off git.

## Vercel

Project: `annie-g03`. Root directory: `g03`.

Set these for Production (and Preview, if those URLs are registered):

| Name | Where it is used |
| --- | --- |
| `VITE_LIFF_ID` | Built into the game, and read by the webhook for the play link |
| `LINE_CHANNEL_SECRET` | Webhook signature check |
| `LINE_CHANNEL_ACCESS_TOKEN` | Reply API bearer token |
| `GAME_URL` | Optional. Used only when `VITE_LIFF_ID` is empty. Default `https://annie-g03.vercel.app/g03/` |

Redeploy after changing `VITE_LIFF_ID` so the client bundle picks it up.

Webhook URL: `https://annie-g03.vercel.app/api/line-webhook`

`GET` returns `{ ok: true, service: "annie-g03-line-webhook", gameUrl }`. In the LINE Developers console, use Verify on that URL. A `follow` or any message is answered with the ศพล่อเสือ card. The button opens `https://liff.line.me/<VITE_LIFF_ID>` when the id is set, otherwise `GAME_URL`.

## LINE Login (LIFF)

On the LINE Login channel, add a LIFF app:

- Endpoint URL: `https://annie-g03.vercel.app/g03/` (or `https://annie-g03.vercel.app/`)
- Size: **Full**
- Scopes: `profile`, `openid`

Copy the LIFF ID into `VITE_LIFF_ID`.

Inside LINE, a logged-in player gets a small `LINE · name` badge on the title. The ending Share button uses LINE's share target picker when that API is available, otherwise the device share sheet, otherwise the clipboard. Outside LINE, the comic does not ask anyone to log in.

## Game Creator Messaging API

On the Game Creator official account channel:

- Webhook URL: `https://annie-g03.vercel.app/api/line-webhook`
- Use webhook: enabled
- Channel secret → `LINE_CHANNEL_SECRET`
- Channel access token (long-lived) → `LINE_CHANNEL_ACCESS_TOKEN`

Verify should return 200. Following the account, or sending it any message, replies with the black-and-red play card.
