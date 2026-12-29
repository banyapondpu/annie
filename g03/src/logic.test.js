import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { DRAW, panelFile } from './art.js'
import {
  ACTORS,
  BEATS,
  CHAPTERS,
  CLUE_IDS,
  HOTSPOTS,
  PANEL_IDS,
  SOURCE_CREDIT,
  UI,
  HAPTICS_KEY,
  arrivalX,
  atmosphereFor,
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
  archiveReady,
  chapterEntries,
  galleryEntries,
  isChapterUnlocked,
  jumpToChapterState,
  recordClue,
  recordReachedChapter,
  recordSeenPanel,
  restartState,
  saveGame,
  scareFor,
  stepBreath,
  TYPE_CPS,
  WALK_FRAME_COUNT,
  WALK_FRAME_MS,
  cardAction,
  cardProgress,
  buildShareMessage,
  cardProgressLabel,
  clueEntries,
  endingSummary,
  faceLeft,
  graphemes,
  walkContact,
  walkFrameIndex,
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
        : step.type === 'hunt'
          ? { type: 'hunt' }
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
  const state = {
    beat: 4,
    location: 'house',
    done: false,
    lang: 'en',
    mute: true,
    haptics: false,
    breathFails: 0,
    seen: ['title', 'stretcher'],
    chapters: ['dusk', 'morning'],
    cluesFound: [],
  }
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

test('old saves gain chapters and panels without losing the place', () => {
  const storage = memory()
  const painted = BEATS.findIndex((beat) => beat.id === 'painted')
  storage.setItem('g03-sop-lor-suea', JSON.stringify({
    v: 1,
    beat: painted,
    location: 'bait',
    done: false,
    lang: 'th',
    mute: false,
    haptics: true,
    breathFails: 1,
  }))
  const loaded = loadGame(storage)
  assert.equal(loaded.beat, painted)
  assert.equal(loaded.location, 'bait')
  assert.equal(loaded.lang, 'th')
  assert.equal(loaded.mute, false)
  assert.equal(loaded.haptics, true)
  assert.equal(loaded.breathFails, 1)
  assert.deepEqual(loaded.cluesFound, [])
  assert.equal(loaded.done, false)
  assert.ok(loaded.chapters.includes('dusk'))
  assert.ok(loaded.chapters.includes('painted'))
  assert.equal(loaded.chapters.includes('hide'), false)
  assert.deepEqual(loaded.seen, ['title', 'stretcher'])

  storage.setItem('g03-sop-lor-suea', JSON.stringify({
    v: 1, beat: 3, location: 'house', done: false, lang: 'en', mute: true, haptics: false, breathFails: 0,
    seen: [],
    chapters: ['dusk'],
  }))
  const explicit = loadGame(storage)
  assert.deepEqual(explicit.seen, [])
  assert.deepEqual(explicit.chapters, ['dusk'])
  assert.equal(explicit.beat, 3)

  storage.setItem('g03-sop-lor-suea', JSON.stringify({
    v: 1, beat: 99, location: 'porch', done: true, lang: 'en', mute: true, haptics: false,
    seen: ['nope', 'clap', 'clap'],
    chapters: ['merit', 'bogus', 'merit'],
  }))
  const cleaned = loadGame(storage)
  assert.equal(cleaned.done, true)
  assert.equal(cleaned.beat, BEATS.length)
  assert.deepEqual(cleaned.seen, ['clap'])
  assert.deepEqual(cleaned.chapters, ['merit'])
})

test('chapters and panels unlock, and a jump stays playable', () => {
  let state = freshState({ lang: 'en', mute: true, haptics: false, breathFails: 2 })
  assert.equal(archiveReady(state), false)
  assert.equal(recordSeenPanel(state, 'nope'), state)
  state = recordSeenPanel(state, 'painted')
  assert.equal(recordSeenPanel(state, 'painted'), state)
  assert.deepEqual(state.seen, ['painted'])
  assert.equal(recordReachedChapter(state, 'bogus'), state)
  state = recordReachedChapter(state, 'dusk')
  state = recordReachedChapter(state, 'tiger')
  assert.equal(isChapterUnlocked(state, 'hide'), false)
  assert.equal(jumpToChapterState(state, 'hide'), state)
  assert.equal(archiveReady(state), true)

  const jumped = jumpToChapterState(state, 'tiger')
  assert.equal(BEATS[jumped.beat].id, 'rustle')
  assert.equal(jumped.location, 'bait')
  assert.equal(jumped.done, false)
  assert.equal(jumped.lang, 'en')
  assert.equal(jumped.mute, true)
  assert.equal(jumped.haptics, false)
  assert.equal(jumped.breathFails, 2)
  assert.deepEqual(jumped.seen, ['painted'])
  assert.deepEqual(jumped.chapters, ['dusk', 'tiger'])
  assert.equal(nextStep(jumped).type, 'read')

  let cursor = jumped
  let guard = 0
  while (BEATS[cursor.beat]?.id !== 'shot' && !cursor.done && guard++ < 40) {
    const step = nextStep(cursor)
    assert.notEqual(step.type, 'stuck')
    cursor = confirm(cursor, step.type === 'go'
      ? { type: 'go', to: step.to }
      : step.type === 'read'
        ? { type: 'read' }
        : { type: 'act', hotspot: step.hotspot })
  }
  assert.equal(BEATS[cursor.beat].id, 'shot')
  assert.equal(nextStep(cursor).hotspot, 'tiger-below')

  const done = { ...freshState({ lang: 'th', seen: ['title'], chapters: ['dusk'] }), done: true, beat: BEATS.length, location: 'porch' }
  const replay = jumpToChapterState(done, 'hide')
  assert.equal(replay.done, false)
  assert.equal(BEATS[replay.beat].chapter, 'hide')
  assert.equal(replay.location, 'bait')
  assert.deepEqual(replay.chapters, Object.keys(CHAPTERS))
  assert.deepEqual(replay.seen, ['title'])
  assert.notEqual(nextStep(replay).type, 'stuck')

  const again = restartState(jumped)
  assert.equal(again.beat, 0)
  assert.equal(again.location, 'entrance')
  assert.equal(again.done, false)
  assert.equal(again.lang, 'en')
  assert.equal(again.haptics, false)
  assert.deepEqual(again.seen, jumped.seen)
  assert.deepEqual(again.chapters, jumped.chapters)
  assert.equal(again.breathFails, 0)

  for (const id of Object.keys(CHAPTERS)) {
    const opened = jumpToChapterState(replay, id)
    assert.equal(BEATS[opened.beat].chapter, id)
    assert.equal(opened.location, BEATS[opened.beat].location)
    assert.equal(BEATS.findIndex((beat) => beat.chapter === id), opened.beat)
    assert.notEqual(nextStep(opened).type, 'stuck')
  }
})

test('gallery captions are the story text, and locks follow what was seen', () => {
  const state = recordSeenPanel(recordSeenPanel(freshState(), 'title'), 'clap')
  const entries = galleryEntries(state)
  assert.equal(entries.length, PANEL_IDS.length)
  assert.deepEqual(entries.map((entry) => entry.id), PANEL_IDS)
  for (const entry of entries) {
    if (entry.id === 'title') {
      assert.equal(entry.titleTh, UI.title.th)
      assert.equal(entry.titleEn, UI.title.en)
      assert.equal(entry.captionTh, UI.subtitle.th)
      assert.equal(entry.captionEn, UI.subtitle.en)
    } else {
      const page = BEATS.flatMap((beat) => beat.pages || []).find((item) => item.art === entry.id)
      const chapter = CHAPTERS[BEATS.find((beat) => beat.pages?.some((item) => item.art === entry.id)).chapter]
      assert.equal(entry.captionTh, page.text.th)
      assert.equal(entry.captionEn, page.text.en)
      assert.equal(entry.titleTh, chapter.th)
      assert.equal(entry.titleEn, chapter.en)
    }
    assert.equal(entry.unlocked, entry.id === 'title' || entry.id === 'clap')
  }
  const list = chapterEntries(recordReachedChapter(state, 'path'))
  assert.equal(list.length, Object.keys(CHAPTERS).length)
  assert.equal(list.find((item) => item.id === 'path').unlocked, true)
  assert.equal(list.find((item) => item.id === 'tiger').unlocked, false)
  assert.equal(list[0].titleTh, CHAPTERS.dusk.th)
  assert.deepEqual(validateStory(), [])
})

test('the walk cycle has four frames and faces the way he moves', () => {
  assert.equal(WALK_FRAME_COUNT, 4)
  assert.equal(walkFrameIndex(0), 0)
  assert.equal(walkFrameIndex(WALK_FRAME_MS - 1), 0)
  assert.equal(walkFrameIndex(WALK_FRAME_MS), 1)
  assert.equal(walkFrameIndex(WALK_FRAME_MS * 2), 2)
  assert.equal(walkFrameIndex(WALK_FRAME_MS * 3), 3)
  assert.equal(walkFrameIndex(WALK_FRAME_MS * 4), 0)
  assert.equal(walkFrameIndex(-20), 0)
  const seen = new Set([0, 1, 2, 3].map((step) => walkFrameIndex(step * WALK_FRAME_MS)))
  assert.equal(seen.size, 4)
  assert.equal(faceLeft(400, 120), true)
  assert.equal(faceLeft(120, 400), false)
  assert.equal(faceLeft(200, 200), false)
  for (const name of ['niwat-walk-0', 'niwat-walk-1', 'niwat-walk-2', 'niwat-walk-3', 'niwatRifle-walk-0', 'niwatRifle-walk-1', 'niwatRifle-walk-2', 'niwatRifle-walk-3']) {
    assert.equal(existsSync(fileURLToPath(new URL(`./assets/sprites/${name}.webp`, import.meta.url))), true, name)
  }
})

test('the story card starts, continues, or stays on the ending', () => {
  assert.equal(cardAction(freshState()), 'start')
  assert.equal(cardAction({ ...freshState(), beat: 4, location: 'house' }), 'continue')
  assert.equal(cardAction({ ...freshState(), done: true, beat: BEATS.length, location: 'porch' }), 'end')
  assert.equal(cardAction(null), 'end')
})

test('the story card reports chapter and plate progress', () => {
  const fresh = cardProgress(freshState({ seen: ['title'] }))
  assert.equal(fresh.chapter, 1)
  assert.equal(fresh.chapters, 10)
  assert.equal(fresh.plates, 1)
  assert.equal(fresh.plateTotal, 14)
  assert.equal(fresh.completed, false)
  assert.equal(cardProgressLabel(freshState({ seen: ['title'] }), 'th'), 'บท 1/10 · ภาพ 1/14 · เบาะแส 0/3')
  assert.equal(cardProgressLabel(freshState({ seen: ['title'] }), 'en'), 'Chapters 1/10 · Plates 1/14 · Clues 0/3')

  const painted = BEATS.findIndex((beat) => beat.id === 'painted')
  const mid = cardProgress({ ...freshState(), beat: painted, location: 'bait', seen: ['title', 'stretcher', 'painted'] })
  assert.equal(mid.chapter, Object.keys(CHAPTERS).indexOf('painted') + 1)
  assert.equal(mid.plates, 3)
  assert.equal(mid.completed, false)

  const done = cardProgress({
    ...freshState(),
    done: true,
    beat: BEATS.length,
    location: 'porch',
    seen: [...PANEL_IDS],
  })
  assert.equal(done.chapter, 10)
  assert.equal(done.plates, 14)
  assert.equal(done.completed, true)
  assert.equal(cardProgressLabel({ ...freshState(), done: true, seen: PANEL_IDS }, 'th'), 'บท 10/10 · ภาพ 14/14 · เบาะแส 0/3')
  assert.equal(cardProgressLabel({ ...freshState(), done: true, seen: PANEL_IDS, cluesFound: ['tiger-tracks'] }, 'en'), 'Chapters 10/10 · Plates 14/14 · Clues 1/3')
  assert.equal(cardProgress({ ...freshState(), seen: ['nope', 'title', 'title'] }).plates, 1)
})

test('atmosphere and walk contact follow the mood and the stride', () => {
  assert.equal(atmosphereFor('day'), 'dust')
  assert.equal(atmosphereFor('end'), 'dust')
  assert.equal(atmosphereFor('dusk'), 'mist')
  assert.equal(atmosphereFor('forest'), 'mist')
  assert.equal(atmosphereFor('night'), 'lantern')
  assert.equal(atmosphereFor('horror'), 'lantern')
  assert.equal(walkContact(0), true)
  assert.equal(walkContact(1), false)
  assert.equal(walkContact(2), true)
  assert.equal(walkContact(3), false)
  const html = readFileSync(fileURLToPath(new URL('../index.html', import.meta.url)), 'utf8')
  assert.match(html, /property="og:image" content="https:\/\/annie-g03\.vercel\.app\/og-cover\.png"/)
  assert.match(html, /property="og:image:width" content="1200"/)
  assert.match(html, /property="og:image:height" content="630"/)
  assert.match(html, /property="og:url" content="https:\/\/annie-g03\.vercel\.app\/"/)
  assert.match(html, /name="twitter:image" content="https:\/\/annie-g03\.vercel\.app\/og-cover\.png"/)
  assert.match(html, /rel="manifest" href="\.\/manifest\.webmanifest"/)
  assert.match(html, /rel="apple-touch-icon" href="\.\/icon-192\.png"/)
})

test('the ending summary names the breath and the unlocked progress', () => {
  const finished = {
    ...freshState(),
    done: true,
    breathFails: 0,
    chapters: Object.keys(CHAPTERS),
    seen: [...PANEL_IDS],
  }
  assert.equal(
    endingSummary(finished, 'th'),
    'กลั้นหายใจผ่านในครั้งเดียว\nบท 10/10 · ภาพ 14/14 · เบาะแส 0/3',
  )
  assert.equal(
    endingSummary(finished, 'en'),
    'Survived on the first breath\nChapters 10/10 · Plates 14/14 · Clues 0/3',
  )
  assert.equal(endingSummary({ ...finished, breathFails: 1 }, 'th'), 'รอดหวุดหวิด (พลาด 1 ครั้ง)\nบท 10/10 · ภาพ 14/14 · เบาะแส 0/3')
  assert.equal(endingSummary({ ...finished, breathFails: 2 }, 'en'), 'Barely escaped (2 misses)\nChapters 10/10 · Plates 14/14 · Clues 0/3')
  assert.equal(endingSummary({ ...finished, breathFails: 3 }, 'th'), 'เฉียดคมเขี้ยว (พลาด 3 ครั้ง)\nบท 10/10 · ภาพ 14/14 · เบาะแส 0/3')
  assert.equal(endingSummary({ ...finished, breathFails: 5 }, 'en'), 'By the skin of your teeth (5 misses)\nChapters 10/10 · Plates 14/14 · Clues 0/3')
  assert.equal(
    endingSummary({ ...finished, cluesFound: ['corpse-mark', 'tiger-tracks', 'corpse-mark', 'nope'] }, 'th'),
    'กลั้นหายใจผ่านในครั้งเดียว\nบท 10/10 · ภาพ 14/14 · เบาะแส 2/3',
  )
  assert.equal(
    endingSummary({ ...finished, cluesFound: [...CLUE_IDS] }, 'en'),
    'Survived on the first breath\nChapters 10/10 · Plates 14/14 · Clues 3/3\nAll clues uncovered',
  )

  const moral = BEATS[BEATS.length - 1].pages[0].text
  const th = buildShareMessage({ ...finished, breathFails: 1 }, moral, 'th')
  const en = buildShareMessage({ ...finished, breathFails: 1 }, moral, 'en')
  assert.match(th, /ศพล่อเสือ/)
  assert.match(th, /จบเรื่อง/)
  assert.match(th, /รอดหวุดหวิด \(พลาด 1 ครั้ง\)/)
  assert.match(th, /บท 10\/10 · ภาพ 14\/14 · เบาะแส 0\/3/)
  assert.match(th, /ความดีและความชั่ว/)
  assert.match(en, /Sop Lor Suea/)
  assert.match(en, /End of the tale/)
  assert.match(en, /Barely escaped \(1 misses\)/)
  assert.match(en, /Chapters 10\/10 · Plates 14\/14 · Clues 0\/3/)
  assert.match(en, /Good and evil come from what we ourselves do/)
})

test('clues persist, dedupe, and ignore unknown ids', () => {
  assert.deepEqual(CLUE_IDS, ['tiger-tracks', 'snapped-thread', 'corpse-mark'])
  assert.deepEqual(freshState().cluesFound, [])
  assert.deepEqual(freshState({ cluesFound: ['tiger-tracks', 'tiger-tracks', 'nope', 'corpse-mark'] }).cluesFound, ['tiger-tracks', 'corpse-mark'])
  let state = freshState()
  assert.equal(recordClue(state, 'nope'), state)
  state = recordClue(state, 'snapped-thread')
  state = recordClue(state, 'snapped-thread')
  assert.deepEqual(state.cluesFound, ['snapped-thread'])
  const storage = memory()
  saveGame(storage, state)
  assert.deepEqual(loadGame(storage).cluesFound, ['snapped-thread'])
  const jumped = jumpToChapterState(recordReachedChapter(state, 'hide'), 'hide')
  assert.equal(BEATS[jumped.beat].id, 'lantern')
  assert.deepEqual(jumped.cluesFound, ['snapped-thread'])
  assert.deepEqual(restartState(state).cluesFound, [])
  const hunt = nextStep({ ...freshState(), beat: BEATS.findIndex((beat) => beat.id === 'lantern'), location: 'bait' })
  assert.equal(hunt.type, 'hunt')
  const after = confirm({ ...freshState(), beat: BEATS.findIndex((beat) => beat.id === 'lantern'), location: 'bait' }, { type: 'hunt' })
  assert.equal(BEATS[after.beat].id, 'rifles')
})

test('the clue notebook lists found clues and hides the rest', () => {
  const none = clueEntries(freshState())
  assert.deepEqual(none.map((entry) => entry.id), CLUE_IDS)
  assert.equal(none.every((entry) => entry.found === false), true)
  assert.equal(none[0].chapter, 'hide')
  assert.equal(none[0].chapterIndex, Object.keys(CHAPTERS).indexOf('hide'))
  assert.match(none[0].hintTh, /[\u0E00-\u0E7F]/)
  assert.match(none[0].hintEn, /[A-Za-z]/)
  assert.notEqual(none[0].hintTh, none[0].textTh)

  const partial = clueEntries(freshState({ cluesFound: ['snapped-thread', 'nope', 'snapped-thread'] }))
  assert.deepEqual(partial.map((entry) => entry.found), [false, true, false])
  assert.equal(partial[1].textTh, 'สายสิญจน์ขาด กองอยู่ข้างรากไม้')
  assert.equal(partial[1].textEn, 'The sacred thread is snapped, lying by the roots.')

  const all = clueEntries(freshState({ cluesFound: [...CLUE_IDS] }))
  assert.equal(all.every((entry) => entry.found), true)
  assert.equal(cardProgress(freshState({ cluesFound: ['tiger-tracks', 'corpse-mark'] })).clues, 2)
  assert.equal(
    cardProgressLabel(freshState({ seen: ['title'], cluesFound: CLUE_IDS }), 'th'),
    'บท 1/10 · ภาพ 1/14 · เบาะแส 3/3',
  )
  assert.equal(
    cardProgressLabel(freshState({ seen: ['title'], cluesFound: CLUE_IDS }), 'en'),
    'Chapters 1/10 · Plates 1/14 · Clues 3/3',
  )

  const finished = {
    ...freshState(),
    done: true,
    breathFails: 0,
    chapters: Object.keys(CHAPTERS),
    seen: [...PANEL_IDS],
    cluesFound: [...CLUE_IDS],
  }
  assert.match(endingSummary(finished, 'th'), /ตาไวครบทุกเบาะแส/)
  assert.match(endingSummary(finished, 'en'), /All clues uncovered/)
  assert.equal(endingSummary({ ...finished, cluesFound: ['tiger-tracks'] }, 'th').includes('ตาไวครบทุกเบาะแส'), false)
  assert.match(buildShareMessage(finished, BEATS[BEATS.length - 1].pages[0].text, 'en'), /All clues uncovered/)
})

test('the service worker base stays under /g03 when the game is opened there', async () => {
  const { gameBasePath } = await import('./sw-register.js')
  assert.equal(gameBasePath('/'), './')
  assert.equal(gameBasePath('/index.html'), './')
  assert.equal(gameBasePath('/g03'), '/g03/')
  assert.equal(gameBasePath('/g03/'), '/g03/')
  assert.equal(gameBasePath('/g03/index.html'), '/g03/')
})

test('chapter plate groups cover every story plate once', async () => {
  const { assetGroups, assetsNeededForChapter, criticalAssetFiles, referencedPlates } = await import('./plates.js')
  const groups = assetGroups()
  assert.equal(groups[0].id, 'critical')
  assert.deepEqual(groups.slice(1).map((group) => group.id), Object.keys(CHAPTERS).slice(1))
  const seen = new Map()
  for (const group of groups) {
    for (const asset of group.assets) {
      assert.equal(seen.has(asset.key), false, `${asset.key} repeated`)
      seen.set(asset.key, group.id)
    }
  }
  for (const key of referencedPlates()) assert.equal(seen.has(key), true, key)
  for (const id of PANEL_IDS) assert.equal(seen.has(`comic-${id}`), true, id)
  const critical = new Set(groups[0].assets.map((asset) => asset.key))
  assert.equal(critical.has('comic-title'), true)
  for (const asset of assetsNeededForChapter('dusk')) assert.equal(critical.has(asset.key), true, asset.key)
  assert.equal(critical.has('bg-entrance'), true)
  assert.equal(critical.has('comic-merit'), false)
  assert.equal(criticalAssetFiles().includes('title.webp'), true)
  assert.equal(criticalAssetFiles().includes('merit.webp'), false)
  const later = groups.find((group) => group.id === 'path')
  assert.equal(later.assets.some((asset) => asset.key === 'sp-niwat'), false)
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
