# annie

Tiny hyper-casual mobile web games. Each game lives in its own folder (`g01`, `g02`, …) with its own `package.json` and Vite build.

| Game | Folder | What it is |
| --- | --- | --- |
| Pretty, Please! | `g01/` | A cheerful border checkpoint. Check goofy travelers' papers, swipe right to approve, swipe left to deny. |

## Play g01

```bash
cd g01
npm install
npm run dev
```

Production build: `npm run build` writes `g01/dist`.

### Vercel

- Root Directory: `g01`
- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

`g01/vercel.json` sets the same build command and output directory.

## Add a game

1. Create `gNN/` as its own Vite app.
2. Keep it portrait 9:16 and touch-first. `npm install && npm run build` should write `gNN/dist`.
3. Add `gNN/vercel.json` if the host needs an explicit output directory. On Vercel, set Root Directory to `gNN`.
4. Add a row to the table above.
