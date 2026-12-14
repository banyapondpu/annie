import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { DRAW, panelFile } from './art.js'
import {
  ACTORS,
  BEATS,
  CHAPTERS,
  HOTSPOTS,
  PANEL_IDS,
  SOURCE_CREDIT,
  UI,
  HAPTICS_KEY,
  arrivalX,
  baitHigh,
  beatStrings,
  canTravel,
  confirm,
  corpsePose,
  freshState,
  hasProgress,
  loadGame,
  moodFor,
  nextStep,
  playThrough,
  presentScare,
  saveGame,
  scareFor,
  t,
  validateStory,
} from './logic.js'

function memory() {
  const data = new Map()
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
  }
}

test('the story graph can be played without getting stuck', () => {
  assert.deepEqual(validateStory(), [])
})

test('every panel the story names is a committed plate', () => {
  assert.deepEqual(Object.keys(DRAW).sort(), [...PANEL_IDS].sort())
  for (const id of PANEL_IDS) {
    assert.equal(existsSync(fileURLToPath(panelFile(id))), true, id)
  }
})

test('playthrough follows the tale and ends on the porch', () => {
  const { state, log } = playThrough()
  assert.equal(state.done, true)
  assert.equal(state.location, 'porch')
  assert.equal(log.at(-1).id, 'moral')
  const ids = log.map((entry) => entry.id)
  assert.deepEqual(ids.slice(0, 4), ['verse', 'intro', 'arrive', 'boss-ask'])
  const order = ['painted', 'clap', 'play', 'point', 'shot', 'first-word', 'moral']
  let cursor = -1
  for (const id of order) {
    const at = ids.indexOf(id)
    assert.ok(at > cursor, id)
    cursor = at
  }
  assert.equal(new Set(ids).size, BEATS.length)
})

test('language, chapters, and both scripts are present on every line', () => {
  for (const beat of BEATS) {
    assert.ok(CHAPTERS[beat.chapter], beat.id)
    for (const line of beatStrings(beat)) {
      assert.notEqual(line.th, line.en, beat.id)
      assert.match(line.th, /[\u0E00-\u0E7F]/, beat.id)
      assert.match(line.en, /[A-Za-z]/, beat.id)
      assert.ok(line.th.length <= 260, `${beat.id} thai ${line.th.length}`)
      assert.ok(line.en.length <= 460, `${beat.id} english ${line.en.length}`)
      for (const token of line.th.split(/\s+/)) {
        assert.ok(token.length <= 42, `${beat.id} token ${token}`)
      }
    }
  }
  for (const value of Object.values(UI)) {
    assert.match(value.th, /[\u0E00-\u0E7F]/)
    assert.match(value.en, /[A-Za-z]/)
  }
  for (const actor of Object.values(ACTORS)) {
    assert.ok(actor.th)
    assert.ok(actor.en)
  }
})

test('the source credit names Ajarn Yod and the tale', () => {
  assert.match(SOURCE_CREDIT.th, /ดัดแปลงจากเรื่องเล่าของอาจารย์ยอด/)
  assert.match(SOURCE_CREDIT.th, /ศพล่อเสือ/)
  assert.match(SOURCE_CREDIT.en, /Ajarn Yod/)
})

test('a wrong tap does not skip the story', () => {
  let state = freshState()
  const stuck = confirm(state, { type: 'act', hotspot: 'boss-e' })
  assert.equal(stuck.beat, 0)
  state = confirm(state, { type: 'read' })
  assert.equal(state.beat, 1)
  assert.equal(confirm(state, { type: 'go', to: 'house' }).location, 'entrance')
  assert.equal(confirm(state, { type: 'act', hotspot: 'headman-e' }).beat, 1)
})

test('the hide cannot be climbed down, and the shot wakes him on the porch', () => {
  const { log } = playThrough()
  const shot = log.find((entry) => entry.id === 'shot')
  assert.equal(shot.location, 'bait')
  let state = freshState()
  for (const entry of log) {
    if (entry.id === 'shot') break
    const step = nextStep(state)
    state = confirm(state, step.type === 'go'
      ? { type: 'go', to: step.to }
      : step.type === 'read'
        ? { type: 'read' }
        : { type: 'act', hotspot: step.hotspot })
  }
  assert.equal(baitHigh(state), true)
  assert.equal(canTravel(state, 'path'), false)
  state = confirm(state, { type: 'act', hotspot: 'tiger-below' })
  assert.equal(state.location, 'porch')
  assert.equal(state.beat > 0 && !baitHigh(state), true)
  assert.equal(corpsePose({ beat: BEATS.findIndex((beat) => beat.id === 'point'), location: 'bait' }), 'point')
  assert.equal(corpsePose({ beat: BEATS.findIndex((beat) => beat.id === 'clap'), location: 'bait' }), 'clap')
})

test('save and load round-trip the language, mute, and place', () => {
  const storage = memory()
  const state = { beat: 4, location: 'house', done: false, lang: 'en', mute: true, haptics: false }
  saveGame(storage, state)
  assert.deepEqual(loadGame(storage), state)
  assert.equal(storage.getItem(HAPTICS_KEY), '0')
  assert.equal(hasProgress(state), true)
  assert.equal(hasProgress(freshState()), false)
  storage.setItem('g03-sop-lor-suea', '{')
  assert.equal(loadGame(storage), null)
})

test('horror beats map to escalating scares', () => {
  assert.equal(scareFor('verse'), null)
  assert.equal(scareFor('clap').kind, 'clap')
  assert.equal(scareFor('play', 'tiger').kind, 'emerge')
  assert.equal(scareFor('play', 'play').kind, 'play')
  assert.equal(scareFor('point').kind, 'point')
  assert.equal(scareFor('shot', 'crouch').kind, 'crouch')
  assert.equal(scareFor('shot', 'blackout').kind, 'shot')
  const order = [
    scareFor('clap'),
    scareFor('play', 'tiger'),
    scareFor('point'),
    scareFor('shot', 'crouch'),
    scareFor('shot', 'blackout'),
  ]
  for (let i = 1; i < order.length; i++) {
    assert.ok(order[i].level > order[i - 1].level, order[i].kind)
    assert.ok(order[i].shake > order[i - 1].shake, order[i].kind)
  }
  const full = scareFor('shot', 'blackout')
  const calm = presentScare(full, { reducedMotion: true })
  assert.ok(calm.shake < full.shake)
  assert.ok(calm.flashAlpha < full.flashAlpha)
  assert.ok(calm.duration < full.duration)
  assert.equal(presentScare(null), null)
})

test('mood and arrival side follow the story', () => {
  assert.equal(moodFor(freshState()), 'dusk')
  assert.equal(moodFor({ beat: BEATS.findIndex((beat) => beat.id === 'rustle'), location: 'bait', done: false }), 'horror')
  assert.equal(moodFor({ beat: BEATS.length, location: 'porch', done: true }), 'end')
  const x = arrivalX('house', 'entrance')
  assert.ok(x > 180)
  assert.equal(t(UI.begin, 'en'), 'Begin the tale')
  assert.equal(t(UI.begin, 'th'), 'เริ่มเรื่อง')
})
