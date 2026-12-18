# LINE LIFF

ศพล่อเสือ runs as a normal site when `VITE_LIFF_ID` is empty. Set the id and the same build opens inside the LINE app.

## Local

```bash
cd g03
cp .env.example .env
```

Put the id in `.env`:

```bash
VITE_LIFF_ID=1234567890-AbCdEfGh
```

Restart `npm run dev`. The id is public in the client bundle. `.env` stays off git.

## Vercel

Project: `annie-g03`. Site: `https://annie-g03.vercel.app/`.

In the project settings, add `VITE_LIFF_ID` for Production (and Preview, if those URLs are also registered as LIFF endpoints). Redeploy so the value is baked into the build. The Vercel root directory for this app is `g03`.

## LINE Login channel

Create a LIFF app on a LINE Login channel:

- Endpoint URL: `https://annie-g03.vercel.app/`
- Size: **Full**
- Scopes: `profile`, `openid`

Copy the LIFF ID into `VITE_LIFF_ID`.

Inside LINE, a logged-in player gets a small `LINE · name` badge on the title. The ending Share button uses LINE's share target picker when that API is available, otherwise the device share sheet, otherwise the clipboard. Outside LINE, the comic does not ask anyone to log in.
