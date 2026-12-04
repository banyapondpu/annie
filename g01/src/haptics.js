const HAPTICS_KEY = 'g01-pretty-please-haptics'

// Vibration patterns alternate pulse, gap, pulse. A gap is inserted between
// queued calls so a stamp and a result can both be felt in one gesture.
const GAP = 40

export const HAPTIC = {
  correct: [15],
  stamp: [25],
  wrong: [40, 40, 60],
  combo: [10, 30, 10],
  day: [20, 40, 20, 40, 80],
}

export function createHaptics() {
  let enabled = true
  try {
    if (globalThis.localStorage?.getItem(HAPTICS_KEY) === '0') enabled = false
  } catch {
    enabled = true
  }

  let queued = null

  function vibrate(pattern) {
    try {
      const vibrateFn = globalThis.navigator?.vibrate
      if (typeof vibrateFn !== 'function') return
      vibrateFn.call(globalThis.navigator, pattern)
    } catch {
      /* iOS Safari and locked-down webviews omit or throw on vibrate */
    }
  }

  function flush() {
    const next = queued
    queued = null
    if (!enabled || !next?.length) return
    vibrate(next)
  }

  function enqueue(pattern) {
    if (!enabled) return
    const steps = Array.isArray(pattern) ? pattern : [pattern]
    if (!queued) {
      queued = []
      const schedule = globalThis.queueMicrotask || ((fn) => setTimeout(fn, 0))
      schedule(flush)
    }
    if (queued.length) queued.push(GAP)
    for (const step of steps) queued.push(step)
  }

  return {
    get enabled() {
      return enabled
    },
    toggle() {
      enabled = !enabled
      try {
        globalThis.localStorage?.setItem(HAPTICS_KEY, enabled ? '1' : '0')
      } catch {
        /* private mode */
      }
      if (!enabled) vibrate(0)
      return enabled
    },
    correct() {
      enqueue(HAPTIC.correct)
    },
    stamp() {
      enqueue(HAPTIC.stamp)
    },
    wrong() {
      enqueue(HAPTIC.wrong)
    },
    combo() {
      enqueue(HAPTIC.combo)
    },
    day() {
      enqueue(HAPTIC.day)
    },
  }
}
