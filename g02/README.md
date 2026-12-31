# ซ้อนข้าวเหนียวมะม่วง · Mango Sticky Stack

One-tap portrait stacking game. A sticky rice or mango slab slides above the tower. Tap to drop it. The overhang is trimmed away. A complete miss ends the run. Score is the height of the stack.

## Play

```bash
cd g02
npm install
npm run dev
```

`npm test` runs the rules tests. `npm run build` writes `g02/dist`.

Thai and English, with a TH/EN toggle. Best height is kept in the browser. Sound can be muted.

## Rules

- Drop within about 6 px of the slab below for a perfect. Three perfects in a row regrow the next slab by 10% of the original width, up to that original width.
- If a previous best exists, a dashed `สถิติ` / `Best` line marks that height. Beating it once in a run plays a short celebration.
- Every 10 layers unlocks a topping for later layers in that run: coconut milk at 10, toasted sesame at 20, mung beans at 30, pandan at 40, and butterfly pea flowers at 50 and above.
- Unlocked toppings are saved in `localStorage` under `g02-mango-sticky-stack-toppings`. The title and game-over screens show the collection and how many layers remain until the next locked topping.

## Vercel

- Root Directory: `g02`
- Framework Preset: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

`g02/vercel.json` sets the same build command and output directory.
