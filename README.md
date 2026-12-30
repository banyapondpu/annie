# annie

Tiny hyper-casual mobile web games. Each game lives in its own folder (`g01`, `g02`, …) with its own `package.json` and Vite build.

| Game | Folder | What it is |
| --- | --- | --- |
| Pretty, Please! | `g01/` | A cheerful border checkpoint. Check goofy travelers' papers, swipe right to approve, swipe left to deny. |
| ซ้อนข้าวเหนียวมะม่วง · Mango Sticky Stack | `g02/` | A one-tap stacking game. Drop sticky rice and mango slabs, trim the overhang, and chase a taller stack. |
| ศพล่อเสือ | `g03/` | A Thai and English interactive horror comic. Read the tale, look at the panels, and walk Khun Niwat between village places to talk. |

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

## Play g02

```bash
cd g02
npm install
npm run dev
```

Portrait phone layout. Thai and English, with a TH/EN toggle. Tap to drop each sliding slab. Best height is kept in the browser.

Production build: `npm run build` writes `g02/dist`. On Vercel, set Root Directory to `g02`.

## Play g03

```bash
cd g03
npm install
npm run dev
```

Portrait phone layout. Thai and English, with a TH/EN toggle. Progress is kept in the browser.

The tale is an original retelling of อาจารย์ยอด's "ศพล่อเสือ" (the part of the telling that ends before the forest-monk story). On Vercel, set Root Directory to `g03`.

Production build: `npm run build` writes `g03/dist`.

## Add a game

1. Create `gNN/` as its own Vite app.
2. Keep it portrait 9:16 and touch-first. `npm install && npm run build` should write `gNN/dist`.
3. Add `gNN/vercel.json` if the host needs an explicit output directory. On Vercel, set Root Directory to `gNN`.
4. Add a row to the table above.
