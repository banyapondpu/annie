# Pretty, Please!

A 9:16 hyper-casual checkpoint game. Goofy travelers step up to the booth. Read the passport, then swipe.

## Play

```bash
cd g01
npm install
npm run dev
```

Open the local URL on a phone, or narrow the desktop window to a tall portrait size.

- **Swipe right** to approve. **Swipe left** to deny.
- **Tap a passport field** (photo, name, country, date, purpose, stamp) for a closer look. Flag it if it looks fishy.
- **Arrow keys** or **A / D** do the same as the swipes.
- Three hearts. A wrong stamp costs one. Lose them all and the shift ends.
- A combo builds when you are right in a row. The payout is `100 + combo × 25`, then ×1.5 at x5, ×2 at x10, and ×3 at x20. A caught alien is worth an extra 300.
- One **HINT** per day. A clean shift pays a bonus at the buzzer.
- **Speaker** mutes the booth. **Pause** (two bars) stops the clock. **Waves** toggle vibration. Mute and vibration are saved separately in this browser (`g01-pretty-please-mute` and `g01-pretty-please-haptics`).
- Leaving the app, hiding the tab, or the window losing focus pauses a live shift. The clock and animations stay put. When you come back, tap to continue, then a **3-2-1** countdown starts the line again. That auto-pause does not fire while a rule card or the day-one tutorial is open.
- Vibration uses `navigator.vibrate`. Android browsers feel it. iOS Safari has no vibrate API, so the call does nothing there.

`npm test` checks the day rules and the vibration patterns. `npm run build` writes `dist/`.

## Day by day

Today in the booth is **02 DEC 2026**. Each morning adds one rule. The shift timer starts at 36 seconds and drops by 2 seconds a day until it floors at 24.

| Day | What is new | Shift |
| --- | --- | --- |
| 1 | The date has to be valid. Three practice travelers, then the real line. | 36s |
| 2 | The passport name has to match the badge on their chest. | 34s |
| 3 | One country is banned, and aliens start hiding in the line. Look for odd tells. Denying one pays extra. | 32s |
| 4 | The photo has to match their hat, hair, glasses, and skin. | 30s |
| 5 | A blank entry-stamp box is a deny. | 28s |
| 6 | Only four visit purposes are allowed. The morning card lists them. | 26s |
| 7+ | Same rules. The line is faster, and more travelers are trouble. | 24s |

Swipe the wrong way on a clean traveler, or wave a bad one through, and you lose a heart.

## Daily Challenge

Tap **DAILY** on the title screen. The date under the button is your local date (`09 DEC 2026`). Everyone who plays that calendar day gets the same line: the seed is `YYYYMMDD` mixed into the game's randomizer, which picks the banned country, the allowed purposes, and every traveler.

A daily shift is one round. Every rule is on, the clock is 30 seconds, and you have 3 hearts. There is no tutorial and no hint. Passport dates still use booth today, **02 DEC 2026**.

Your best for that date is saved as `g01-pretty-please-daily-YYYYMMDD`. A run on the next calendar day continues the streak stored in `g01-pretty-please-streak`. Skip a day and the next run starts the streak over at 1. The title shows `🔥 streak N` while the streak is still alive.

The shift report adds a `DAILY · 09 DEC 2026` badge and the streak. Sharing a daily card says `Daily 09 DEC: 1,850 pts — beat me!` and still includes https://annie-g01.vercel.app.

## Shift report

When the hearts run out, a 9:16 card sums up the shift: score, best, day reached, highest combo, aliens caught, and a rank.

| Rank | How you earn it |
| --- | --- |
| Rookie Clerk | Still learning the booth |
| Sharp Eye | 1,200 points, a x10 combo, an alien caught, or day 4 |
| Border Legend | 2,500 points, a x20 combo, or day 7 |

A short bust (day 1, combo under 5, no aliens, under 400 points) is stamped **DENIED**. Anything past that is stamped **APPROVED**.

**SHARE** bounces at the bottom. It vibrates when vibration is on, then opens the device share sheet with a PNG of the card. If the browser cannot share a file, the game downloads the PNG and copies a note that includes https://annie-g01.vercel.app. Closing the share sheet does nothing else.

## Collection

Coins are saved in this browser as `g01-pretty-please-coins`. At the end of each shift the booth pays `floor(that shift's score / 100)`, plus 5 when the shift was clean, plus 3 for every alien caught. The shift report counts the coins from the run up as `+N coins`. A clean day between shifts shows the same payout before the next morning.

**COLLECTION** on the title opens the booth shelf. Nothing on it changes the rules, the timer, or the hearts. There are three tabs:

| Tab | What it changes | Pieces |
| --- | --- | --- |
| Ink | The approve stamp only. Deny stays red. | Goof Green (free), Sunny Gold 25, Booth Blue 45, Grape 75, Lagoon 100, Bubblegum 140 |
| Shape | The approve stamp's outline. Deny stays a red circle. | Round (free), Star 30, Heart 60, Cat Paw 90, Diamond 120, Burst 150 |
| Poster | The picture on the wall. | Welcome (free), Bananaria 20, Sockland 40, Pickleville 65, Jelly Bay 95, Wobble Isles 130 |

A lock and a price mark anything you have not bought. Tap it to buy. The card pops, the booth vibrates, and it chirps. Tap something you own to equip it. Owned pieces and the ones you have equipped are saved as `g01-pretty-please-cosmetics`.

When a country is banned, that red banned poster stays on the wall and stays readable. The poster you equipped sits beside it. On days without a country ban, the equipped poster is the one on the wall.

## Phone and install

The page is a portrait PWA. Add it to the home screen and the daily streak stays one tap away. After the second daily you play, the title and the daily shift report offer that hint. Dismissing it is saved as `g01-pretty-please-install-dismissed`. How many daily days you have started is saved as `g01-pretty-please-daily-plays`.

On Android the hint uses the browser install prompt. On iPhone it explains Share, then Add to Home Screen. A service worker precaches the build so the next open works offline. The canvas stays inside the notch and the home bar, and it ignores pull-to-refresh and pinch zoom.

## Deploy on Vercel

This folder is its own Vite app. In the Vercel project:

- **Root Directory:** `g01`
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`

`vercel.json` in this folder sets the same install command, build command, and output directory. The build uses a relative `base`, so the game loads from the project root or a subpath.
