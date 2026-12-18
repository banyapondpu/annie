# ศพล่อเสือ

A portrait horror comic. You walk Khun Niwat between places in a northern village, read the tale, and open the flat black-and-white panels.

The story is an original retelling of อาจารย์ยอด's "ศพล่อเสือ", and it stops before the forest-monk tale that follows it in the source video.

```bash
cd g03
npm install
npm test
npm run dev
```

`npm run build` writes `dist/`. On Vercel, set the root directory to `g03`.

To open the same build inside LINE, set `VITE_LIFF_ID`. The site also answers at `/g03/`. The Game Creator account webhook is `https://annie-g03.vercel.app/api/line-webhook`. See [LINE_LIFF_SETUP.md](LINE_LIFF_SETUP.md). An empty id leaves the comic as a normal web page.

## Language, sound, vibration

TH/EN is on every screen and is remembered in `g03-sop-lor-suea`, along with your place in the story.

Sound starts only after the first tap. Vibration is on by default and is stored separately as `g03-haptics` (`1` on, `0` off), next to the sound button. If the device asks for reduced motion, the shakes and flashes are much smaller. The words stay still enough to read.

## Loading

The ink plates are a few megabytes. A lantern screen, "กำลังจุดตะเกียง…" / "Lighting the lantern…", fills while they load, then fades into the title. You should not sit on a blank black page.

## Reading feel

Narration and dialogue type on at about forty characters a second. Thai vowel and tone marks stay on their consonant. The first tap finishes the line; the next tap turns the page. A soft paper tick marks the typing, and a small triangle blinks when the line is ready. A panel slams in under a quick ink wipe, then drifts a little while you read. The biggest scares add a few pixels of shake on top of the ones they already have. Speech sits in a flat black-on-white bubble with a tail aimed at the speaker. Lines from the corpse are blood red. If the device asks for reduced motion, the words appear at once and the panel only fades in.

## Chapters and the plate gallery

เลือกบท / Chapters and อัลบั้มภาพ / Gallery open from the title once a chapter or a plate has been unlocked, from the ending, and from the menu while you play. A new telling keeps what you already unlocked.

Chapter select lists the ten chapters. An open chapter starts at its first page, in that place, so the hide can be played again, including the breath game under the platform. A chapter you have not reached stays dim.

The gallery is the fourteen plates. Open ones show the drawing and the line that belongs to it. Closed ones stay an ink frame marked `???`. Tap an open plate to read it large, then swipe or use the page buttons. The count on the header is how many plates are open.

Both screens keep TH/EN, sound, and vibration. Reduced motion skips the small zoom glide.

## Scares

The clap, the tiger stepping out, the corpse pointing, the crouch under the hide, and the shot each shake the frame, flash the panel, pulse a vignette, and play a short synthesized sting. They get stronger in that order. Vibration follows the same beats when it is switched on.

Under the hide, the crouch is a short touch game. The prompt is "แตะค้างไว้เพื่อกลั้นหายใจ" / "Hold to hold your breath". Hold anywhere on the screen and the ink breath bar drains. Lift your finger and it refills, with a breath sound. The tiger sniffs closer and turns its head two or three times. Each turn is warned about 0.6 seconds ahead by a growl, a vignette pulse, and a light buzz. Breathing while it looks, or gasping when the bar runs out, fills its suspicion. About twelve seconds of survival wins: you exhale, and the shot plays as before. Full suspicion is a jump-scare flash, then the same moment starts again. There is no game over. After two failures the head-turns slow by about 30%. Leaving and coming back starts that moment over, and remembers how many times you have failed.
