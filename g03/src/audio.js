// Small synthesized bed. Nothing plays until a tap, so mobile autoplay rules stay intact.

export function createAudio() {
  let ctx = null
  let master = null
  let noiseGain = null
  let droneGain = null
  let heart = null
  let noiseBuffer = null
  let muted = false
  let mood = 'day'
  let started = false

  function ensure() {
    if (ctx) return true
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return false
    ctx = new AudioCtx()
    master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)

    const seconds = 2
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    noiseBuffer = buffer
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 420
    noiseGain = ctx.createGain()
    noiseGain.gain.value = 0.015
    source.connect(filter)
    filter.connect(noiseGain)
    noiseGain.connect(master)
    source.start()

    const drone = ctx.createOscillator()
    drone.type = 'sine'
    drone.frequency.value = 62
    droneGain = ctx.createGain()
    droneGain.gain.value = 0.03
    drone.connect(droneGain)
    droneGain.connect(master)
    drone.start()

    const thump = ctx.createOscillator()
    thump.type = 'sine'
    thump.frequency.value = 48
    const thumpGain = ctx.createGain()
    thumpGain.gain.value = 0
    thump.connect(thumpGain)
    thumpGain.connect(master)
    thump.start()
    heart = thumpGain
    return true
  }

  function level() {
    if (!master) return
    const now = ctx.currentTime
    master.gain.cancelScheduledValues(now)
    master.gain.linearRampToValueAtTime(muted || !started ? 0 : 0.7, now + 0.08)
  }

  function applyMood() {
    if (!noiseGain) return
    const quiet = mood === 'horror' || mood === 'night'
    noiseGain.gain.value = quiet ? 0.008 : mood === 'forest' ? 0.02 : 0.028
    droneGain.gain.value = mood === 'horror' ? 0.07 : mood === 'night' ? 0.04 : 0.02
  }

  function noiseHit(dur, freq, gain) {
    if (!ctx || !noiseBuffer || muted || !started) return
    const source = ctx.createBufferSource()
    source.buffer = noiseBuffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = freq
    filter.Q.value = 0.7
    const amp = ctx.createGain()
    const now = ctx.currentTime
    amp.gain.setValueAtTime(gain, now)
    amp.gain.exponentialRampToValueAtTime(0.001, now + dur)
    source.connect(filter)
    filter.connect(amp)
    amp.connect(master)
    source.start(now)
    source.stop(now + dur + 0.02)
  }

  function blip(freq, dur, type, gain) {
    if (!ctx || muted || !started) return
    const osc = ctx.createOscillator()
    const amp = ctx.createGain()
    osc.type = type
    osc.frequency.value = freq
    amp.gain.value = gain
    osc.connect(amp)
    amp.connect(master)
    const now = ctx.currentTime
    amp.gain.setValueAtTime(gain, now)
    amp.gain.exponentialRampToValueAtTime(0.001, now + dur)
    osc.start(now)
    osc.stop(now + dur + 0.02)
  }

  return {
    unlock() {
      if (!ensure()) return
      started = true
      if (ctx.state === 'suspended') ctx.resume()
      applyMood()
      level()
    },
    setMuted(next) {
      muted = !!next
      level()
    },
    setMood(next) {
      mood = next || 'day'
      applyMood()
    },
    cue(art) {
      if (art === 'blackout') this.shot()
      else if (art === 'clap') this.clap()
      else if (art === 'tiger' || art === 'crouch' || art === 'play') this.growl()
    },
    clap() {
      blip(180, 0.08, 'square', 0.04)
      blip(90, 0.12, 'triangle', 0.05)
    },
    growl() {
      blip(70, 0.45, 'sawtooth', 0.03)
    },
    shot() {
      blip(140, 0.18, 'square', 0.08)
      blip(50, 0.4, 'sawtooth', 0.06)
    },
    paper() {
      noiseHit(0.018, 3200, 0.012)
      blip(2100, 0.012, 'triangle', 0.012)
    },
    footstep() {
      noiseHit(0.035, 240, 0.028)
      blip(86, 0.045, 'triangle', 0.03)
    },
    lantern() {
      noiseHit(0.08, 180, 0.03)
      blip(140, 0.07, 'sine', 0.025)
    },
    clue() {
      blip(520, 0.08, 'square', 0.04)
      blip(180, 0.16, 'triangle', 0.035)
      noiseHit(0.12, 900, 0.04)
    },
    breath() {
      noiseHit(0.28, 420, 0.045)
      blip(160, 0.22, 'sine', 0.03)
    },
    gasp() {
      noiseHit(0.34, 900, 0.09)
      blip(280, 0.12, 'sawtooth', 0.05)
      blip(140, 0.2, 'triangle', 0.04)
    },
    sting(kind) {
      if (kind === 'clap') {
        blip(920, 0.09, 'sawtooth', 0.045)
        blip(1380, 0.16, 'square', 0.03)
        noiseHit(0.14, 2200, 0.08)
      } else if (kind === 'growl') {
        blip(52, 0.55, 'sawtooth', 0.055)
        blip(78, 0.4, 'triangle', 0.04)
        noiseHit(0.35, 180, 0.06)
      } else if (kind === 'point') {
        blip(466, 0.22, 'square', 0.035)
        blip(490, 0.28, 'sawtooth', 0.028)
        noiseHit(0.18, 900, 0.04)
      } else if (kind === 'crouch') {
        blip(42, 0.4, 'sine', 0.07)
        blip(84, 0.22, 'triangle', 0.04)
        noiseHit(0.28, 140, 0.07)
      } else if (kind === 'shot') {
        this.shot()
        noiseHit(0.22, 700, 0.1)
      }
    },
    pulse(time) {
      if (!heart || muted || mood !== 'horror') {
        if (heart) heart.gain.value = 0
        return
      }
      const beat = (time / 900) % 1
      heart.gain.value = beat < 0.08 ? 0.06 : 0
    },
  }
}
