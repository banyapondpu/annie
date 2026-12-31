import { readMute, writeMute } from './logic.js'

export function createAudio() {
  let ctx = null
  let master = null
  let muted = readMute()

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext
      if (!AC) return null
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
      if (!c) return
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

  function noise(dur, gain) {
    if (muted) return
    try {
      const c = ac()
      if (!c) return
      const buffer = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate)
      const data = buffer.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
      const src = c.createBufferSource()
      src.buffer = buffer
      const filter = c.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = 1400
      const g = c.createGain()
      const t = c.currentTime
      g.gain.setValueAtTime(gain, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
      src.connect(filter)
      filter.connect(g)
      g.connect(master)
      src.start(t)
      src.stop(t + dur + 0.02)
    } catch {
      /* ignore */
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
    suspend() {
      try {
        if (ctx && ctx.state === 'running') ctx.suspend()
      } catch {
        /* ignore */
      }
    },
    get muted() {
      return muted
    },
    toggle() {
      muted = !muted
      writeMute(muted)
      return muted
    },
    tap() {
      tone(620, 0.04, 'triangle', 0.12)
    },
    drop() {
      tone(240, 0.07, 'sine', 0.16, 160)
      noise(0.05, 0.05)
    },
    trim() {
      tone(180, 0.1, 'square', 0.08, 90)
      noise(0.08, 0.06)
    },
    miss() {
      tone(196, 0.16, 'sawtooth', 0.12, 80)
      tone(130, 0.22, 'triangle', 0.1, null, 0.08)
    },
    perfect(combo) {
      const step = Math.min(12, Math.max(0, combo - 1))
      const freq = 523.25 * Math.pow(2, step / 12)
      tone(freq, 0.09, 'triangle', 0.22)
      tone(freq * 1.5, 0.14, 'sine', 0.16, null, 0.06)
    },
    grow() {
      tone(392, 0.08, 'triangle', 0.16)
      tone(523, 0.1, 'triangle', 0.16, null, 0.07)
      tone(659, 0.14, 'triangle', 0.14, null, 0.14)
    },
    over() {
      tone(330, 0.12, 'triangle', 0.16, 220)
      tone(247, 0.2, 'sine', 0.14, null, 0.1)
    },
    best() {
      tone(392, 0.1, 'triangle', 0.2)
      tone(523, 0.1, 'triangle', 0.2, null, 0.08)
      tone(659, 0.12, 'triangle', 0.2, null, 0.16)
      tone(784, 0.18, 'sine', 0.18, null, 0.26)
    },
    unlock() {
      tone(494, 0.08, 'triangle', 0.16)
      tone(740, 0.14, 'sine', 0.14, null, 0.08)
    },
  }
}
