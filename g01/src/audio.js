const MUTE_KEY = 'g01-pretty-please-mute'

export function createAudio() {
  let ctx = null
  let master = null
  let muted = false
  try {
    muted = localStorage.getItem(MUTE_KEY) === '1'
  } catch {
    muted = false
  }

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      ctx = new AC()
      master = ctx.createGain()
      master.gain.value = 0.22
      master.connect(ctx.destination)
    }
    if (ctx.state === 'suspended') ctx.resume()
    return ctx
  }

  function tone(freq, dur, type, gain, slide, delay = 0) {
    if (muted) return
    try {
      const c = ac()
      const t = c.currentTime + delay
      const o = c.createOscillator()
      const g = c.createGain()
      o.type = type
      o.frequency.setValueAtTime(freq, t)
      if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, slide), t + dur)
      g.gain.setValueAtTime(gain, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
      o.connect(g)
      g.connect(master)
      o.start(t)
      o.stop(t + dur + 0.02)
    } catch {
      /* audio is optional */
    }
  }

  return {
    resume() {
      try {
        ac()
      } catch {
        /* ignore */
      }
    },
    get muted() {
      return muted
    },
    toggle() {
      muted = !muted
      try {
        localStorage.setItem(MUTE_KEY, muted ? '1' : '0')
      } catch {
        /* ignore */
      }
      return muted
    },
    tap() {
      tone(740, 0.045, 'square', 0.12)
    },
    approve() {
      tone(523, 0.08, 'triangle', 0.28)
      tone(659, 0.09, 'triangle', 0.28, null, 0.07)
      tone(784, 0.16, 'triangle', 0.26, null, 0.14)
    },
    deny() {
      tone(196, 0.14, 'square', 0.18, 110)
    },
    wrong() {
      tone(174, 0.16, 'sawtooth', 0.14, 90)
      tone(130, 0.2, 'square', 0.1, null, 0.08)
    },
    nope() {
      tone(310, 0.07, 'square', 0.1, 220)
    },
    squeak() {
      tone(880, 0.06, 'square', 0.16, 1320)
      tone(660, 0.08, 'triangle', 0.14, 420, 0.07)
    },
    day() {
      tone(523, 0.09, 'triangle', 0.24)
      tone(659, 0.09, 'triangle', 0.24, null, 0.09)
      tone(784, 0.16, 'triangle', 0.24, null, 0.18)
    },
    // rank 1 = x5, 2 = x10, 3 = x20. Each step starts higher than the last.
    tier(rank) {
      const root = 660 + Math.max(0, rank - 1) * 90
      tone(root, 0.055, 'square', 0.14)
      tone(root * 1.25, 0.08, 'triangle', 0.18, null, 0.05)
      tone(root * 1.5, 0.13, 'triangle', 0.16, null, 0.11)
    },
  }
}
