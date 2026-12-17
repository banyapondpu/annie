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
  BREATH,
  breathLooks,
  createBreath,
  presentScare,
  saveGame,
  scareFor,
  stepBreath,
  TYPE_CPS,
  graphemes,
  t,
  typeSlice,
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
  const state = { beat: 4, location: 'house', done: false, lang: 'en', mute: true, haptics: false, breathFails: 0 }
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

function runBreath(fails, holdingAt, dt = 0.05) {
  let state = createBreath(fails)
  const seen = []
  let guard = 0
  while (state.phase === 'play' && guard++ < 400) {
    const stepped = stepBreath(state, dt, holdingAt(state.t))
    state = stepped.state
    seen.push(...stepped.events)
  }
  return { state, seen }
}

test('holding through the looks wins the breath game', () => {
  const looks = breathLooks(0)
  const played = runBreath(0, (t) => looks.some((look) => t >= look.lookAt - 0.55 && t <= look.lookAt + 0.12))
  assert.equal(played.state.phase, 'win')
  assert.ok(played.state.t >= BREATH.winAt)
  assert.ok(played.state.suspicion < 1)
  assert.equal(played.seen.filter((event) => event.type === 'look').length, 3)
  assert.equal(played.seen.some((event) => event.type === 'caught'), false)
  assert.equal(played.seen.some((event) => event.type === 'fail'), false)
})

test('breathing while the tiger looks fails, and two fails slow the next turns', () => {
  const careless = runBreath(0, () => false)
  assert.equal(careless.state.phase, 'fail')
  assert.ok(careless.state.t < BREATH.winAt)
  assert.ok(careless.seen.filter((event) => event.type === 'caught').length >= 2)
  const gasping = runBreath(0, () => true)
  assert.equal(gasping.seen.some((event) => event.type === 'gasp'), true)
  assert.ok(gasping.state.suspicion > 0)

  const normal = breathLooks(0)
  const once = breathLooks(1)
  const helped = breathLooks(2)
  assert.equal(once[0].lookAt, normal[0].lookAt)
  for (const look of normal) {
    assert.ok(Math.abs(look.lookAt - look.warnAt - BREATH.warnLead) < 0.001)
  }
  assert.ok(Math.abs(helped[1].lookAt / normal[1].lookAt - BREATH.assistScale) < 0.001)
  assert.ok(helped[2].lookAt < BREATH.winAt)
  assert.ok(helped[0].lookAt > normal[0].lookAt * 1.2)
  const storage = memory()
  saveGame(storage, { ...freshState(), beat: 8, location: 'bait', breathFails: 2 })
  assert.equal(loadGame(storage).breathFails, 2)
})

test('the typewriter keeps Thai marks on their consonant', () => {
  const sample = 'น้ำตาก็ไม่ใช่ผีสาง'
  assert.equal(graphemes('น้ำ').join(''), 'น้ำ')
  assert.equal(graphemes('น้ำ').length, 1)
  assert.equal(typeSlice('น้ำตา', 1), 'น้ำ')
  assert.equal(typeSlice('น้ำตา', 3), 'น้ำตา')
  assert.equal(typeSlice('ก็ไม่ใช่ผี', 1), 'ก็')
  const marks = /^[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]$/
  for (const part of graphemes(sample)) {
    assert.equal(part !== '\u0E32' && marks.test(part), false, part)
  }
  assert.deepEqual(graphemes(sample, null), graphemes(sample))
  assert.equal(typeSlice('Hold your breath', 4), 'Hold')
  assert.equal(typeSlice('Hold', 0), '')
  assert.equal(typeSlice('Hold', 20), 'Hold')
  assert.ok(TYPE_CPS >= 35 && TYPE_CPS <= 45)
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
