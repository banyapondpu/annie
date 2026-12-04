import test from 'node:test'
import assert from 'node:assert/strict'
import { HAPTIC, createHaptics } from './haptics.js'

function memoryStorage(initial = {}) {
  const memory = new Map(Object.entries(initial))
  return {
    getItem(key) {
      return memory.has(key) ? memory.get(key) : null
    },
    setItem(key, value) {
      memory.set(key, String(value))
    },
  }
}

function setGlobal(name, value) {
  Object.defineProperty(globalThis, name, { configurable: true, writable: true, value })
}

async function flush() {
  await new Promise((resolve) => setTimeout(resolve, 0))
}

test('haptics fire the stamp patterns and remember the toggle', async () => {
  const calls = []
  setGlobal('navigator', {
    vibrate(pattern) {
      calls.push(pattern)
      return true
    },
  })
  setGlobal('localStorage', memoryStorage())

  const haptics = createHaptics()
  assert.equal(haptics.enabled, true)

  haptics.stamp()
  haptics.correct()
  await flush()
  assert.deepEqual(calls, [[...HAPTIC.stamp, 40, ...HAPTIC.correct]])

  calls.length = 0
  haptics.wrong()
  await flush()
  assert.deepEqual(calls, [HAPTIC.wrong])

  calls.length = 0
  haptics.combo()
  haptics.day()
  await flush()
  assert.deepEqual(calls, [[...HAPTIC.combo, 40, ...HAPTIC.day]])

  assert.equal(haptics.toggle(), false)
  assert.equal(globalThis.localStorage.getItem('g01-pretty-please-haptics'), '0')
  assert.equal(calls.at(-1), 0)
  calls.length = 0
  haptics.stamp()
  haptics.correct()
  await flush()
  assert.deepEqual(calls, [])

  const again = createHaptics()
  assert.equal(again.enabled, false)
  assert.equal(again.toggle(), true)
  assert.equal(globalThis.localStorage.getItem('g01-pretty-please-haptics'), '1')
  calls.length = 0
  again.correct()
  await flush()
  assert.deepEqual(calls, [HAPTIC.correct])
})

test('haptics no-op when vibrate is missing or throws', async () => {
  setGlobal('localStorage', memoryStorage())
  setGlobal('navigator', {})
  const missing = createHaptics()
  missing.stamp()
  missing.wrong()
  missing.day()
  await flush()

  setGlobal('navigator', {
    vibrate() {
      throw new Error('not allowed')
    },
  })
  const throwing = createHaptics()
  throwing.stamp()
  throwing.combo()
  assert.equal(throwing.toggle(), false)
  await flush()
})
