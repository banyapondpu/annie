import test from 'node:test'
import assert from 'node:assert/strict'
import {
  ORIGINAL_WIDTH,
  PERFECT_PX,
  SPEED_CAP,
  SPEED_START,
  baseSlab,
  clampSlabX,
  isMiss,
  isPerfect,
  nextCombo,
  perfectLabel,
  prefersReducedMotion,
  readBest,
  readLang,
  readMute,
  regrowWidth,
  resolveDrop,
  shareResult,
  shareText,
  shouldRegrow,
  slabKind,
  slideStep,
  speedForHeight,
  widthForNextSlab,
  writeBest,
  writeLang,
  writeMute,
  TOPPINGS_KEY,
  allToppingsCollected,
  bestLineHeight,
  didBeatBest,
  layersUntilNext,
  milestoneAt,
  nextMilestone,
  nextUncollected,
  persistUnlocks,
  reachedMilestones,
  readToppings,
  remainingCopy,
  runTopping,
  toppingForPlacedLayer,
  unlockSavedToppings,
  writeToppings,
} from './logic.js'

function memoryStore(seed = {}) {
  const data = { ...seed }
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null
    },
    setItem(key, value) {
      data[key] = String(value)
    },
  }
}

test('slabs alternate sticky rice and mango from a rice base', () => {
  assert.equal(slabKind(0), 'rice')
  assert.equal(slabKind(1), 'mango')
  assert.equal(slabKind(2), 'rice')
  assert.equal(baseSlab().kind, 'rice')
  assert.equal(baseSlab().w, ORIGINAL_WIDTH)
})

test('perfect drops sit within about 6 px of the slab below', () => {
  const below = { x: 160, w: 400 }
  assert.equal(isPerfect({ x: 160, w: 400 }, below), true)
  assert.equal(isPerfect({ x: 160 + PERFECT_PX, w: 400 }, below), true)
  assert.equal(isPerfect({ x: 160 - PERFECT_PX, w: 400 }, below), true)
  assert.equal(isPerfect({ x: 160 + PERFECT_PX + 0.1, w: 400 }, below), false)
  assert.equal(isPerfect({ x: 40, w: 80 }, below), false)
})

test('trim keeps the overlap and cuts the overhang', () => {
  const below = { x: 160, w: 400 }
  const left = resolveDrop({ x: 120, w: 400 }, below)
  assert.equal(left.miss, false)
  assert.equal(left.perfect, false)
  assert.equal(left.slab.x, 160)
  assert.equal(left.slab.w, 360)
  assert.equal(left.trims.length, 1)
  assert.equal(left.trims[0].side, -1)
  assert.equal(left.trims[0].w, 40)

  const right = resolveDrop({ x: 200, w: 400 }, below)
  assert.equal(right.slab.x, 200)
  assert.equal(right.slab.w, 360)
  assert.equal(right.trims[0].side, 1)
  assert.equal(right.trims[0].x, 560)
  assert.equal(right.trims[0].w, 40)
})

test('a perfect drop snaps to the slab below and keeps width', () => {
  const below = { x: 160, w: 360 }
  const drop = resolveDrop({ x: 164, w: 360 }, below)
  assert.equal(drop.perfect, true)
  assert.equal(drop.miss, false)
  assert.equal(drop.slab.x, 160)
  assert.equal(drop.slab.w, 360)
  assert.deepEqual(drop.trims, [])
})

test('a wider perfect slab stays wide and centers on the stack', () => {
  const below = { x: 180, w: 360 }
  const drop = resolveDrop({ x: 162, w: 400 }, below)
  assert.equal(drop.perfect, true)
  assert.equal(drop.slab.w, 400)
  assert.equal(drop.slab.x, 160)
})

test('a complete miss ends the stack', () => {
  const below = { x: 200, w: 200 }
  assert.equal(isMiss({ x: 10, w: 180 }, below), true)
  const miss = resolveDrop({ x: 10, w: 180 }, below)
  assert.equal(miss.miss, true)
  assert.equal(miss.slab, null)
  assert.equal(miss.trims[0].side, -1)
  const far = resolveDrop({ x: 420, w: 180 }, below)
  assert.equal(far.miss, true)
  assert.equal(far.trims[0].side, 1)
})

test('speed rises with height and stops at a playable cap', () => {
  assert.equal(speedForHeight(0), SPEED_START)
  assert.ok(speedForHeight(4) > speedForHeight(1))
  assert.equal(speedForHeight(400), SPEED_CAP)
  assert.ok(speedForHeight(8) <= SPEED_CAP)
})

test('three perfects in a row regrow the next slab by 10% of original width', () => {
  assert.equal(nextCombo(0, true), 1)
  assert.equal(nextCombo(2, true), 3)
  assert.equal(nextCombo(3, false), 0)
  assert.equal(shouldRegrow(2), false)
  assert.equal(shouldRegrow(3), true)
  assert.equal(shouldRegrow(6), true)
  assert.equal(regrowWidth(300), 340)
  assert.equal(regrowWidth(390), ORIGINAL_WIDTH)
  assert.equal(widthForNextSlab(300, 2), 300)
  assert.equal(widthForNextSlab(300, 3), 340)
  assert.equal(widthForNextSlab(ORIGINAL_WIDTH, 3), ORIGINAL_WIDTH)
})

test('slide reverses at the playfield edges', () => {
  const hitLeft = slideStep(20, -1, 200, 0.05, 400)
  assert.equal(hitLeft.x, 16)
  assert.equal(hitLeft.dir, 1)
  const hitRight = slideStep(300, 1, 400, 0.05, 400)
  assert.equal(hitRight.x, 304)
  assert.equal(hitRight.dir, -1)
  assert.equal(clampSlabX(-40, 400), 16)
})

test('best score, language, and mute survive missing storage', () => {
  const broken = {
    getItem() {
      throw new Error('blocked')
    },
    setItem() {
      throw new Error('blocked')
    },
  }
  assert.equal(readBest(broken), 0)
  assert.equal(writeBest(12, broken), 12)
  assert.equal(readLang(broken), 'th')
  assert.equal(writeLang('en', broken), 'en')
  assert.equal(readMute(broken), false)
  assert.equal(writeMute(true, broken), true)

  const store = memoryStore()
  assert.equal(writeBest(7, store), 7)
  assert.equal(writeBest(3, store), 7)
  assert.equal(readBest(store), 7)
  assert.equal(writeLang('en', store), 'en')
  assert.equal(readLang(store), 'en')
  writeMute(true, store)
  assert.equal(readMute(store), true)
})

test('perfect popup and share copy are localized', () => {
  assert.equal(perfectLabel(3, 'en'), 'Perfect! ×3')
  assert.equal(perfectLabel(3, 'th'), 'เป๊ะ! ×3')
  assert.match(shareText(8, 12, 'en'), /Height 8/)
  assert.match(shareText(8, 12, 'th'), /ความสูง 8/)
})

test('share uses the Web Share API and falls back to the clipboard', async () => {
  const shared = []
  const pasted = []
  const withShare = {
    share: async (payload) => {
      shared.push(payload)
    },
    clipboard: {
      writeText: async (text) => {
        pasted.push(text)
      },
    },
  }
  assert.deepEqual(await shareResult({ title: 'Stack', text: 'Height 4' }, withShare), {
    ok: true,
    method: 'share',
  })
  assert.equal(shared.length, 1)
  assert.equal(pasted.length, 0)

  const clipOnly = {
    clipboard: {
      writeText: async (text) => {
        pasted.push(text)
      },
    },
  }
  assert.deepEqual(await shareResult({ title: 'Stack', text: 'Height 4' }, clipOnly), {
    ok: true,
    method: 'clipboard',
  })
  assert.deepEqual(pasted, ['Height 4'])
})

test('reduced motion reads the media query when it exists', () => {
  assert.equal(prefersReducedMotion(() => ({ matches: true })), true)
  assert.equal(prefersReducedMotion(() => ({ matches: false })), false)
  assert.equal(prefersReducedMotion(null), false)
})

test('milestones unlock every 10 layers and name the next goal', () => {
  assert.deepEqual(reachedMilestones(9).map((item) => item.id), [])
  assert.deepEqual(reachedMilestones(10).map((item) => item.id), ['coconut'])
  assert.deepEqual(reachedMilestones(20).map((item) => item.id), ['coconut', 'sesame'])
  assert.equal(milestoneAt(10).id, 'coconut')
  assert.equal(milestoneAt(11), null)
  assert.equal(milestoneAt(50).id, 'butterfly')
  assert.equal(nextMilestone(0).id, 'coconut')
  assert.equal(nextMilestone(10).id, 'sesame')
  assert.equal(nextMilestone(49).id, 'butterfly')
  assert.equal(nextMilestone(50), null)
  assert.equal(runTopping(9), null)
  assert.equal(runTopping(10).id, 'coconut')
  assert.equal(runTopping(35).id, 'mung')
  assert.equal(runTopping(50).id, 'butterfly')
  assert.equal(toppingForPlacedLayer(10), null)
  assert.equal(toppingForPlacedLayer(11).id, 'coconut')
  assert.equal(toppingForPlacedLayer(21).id, 'sesame')
})

test('saved toppings unlock from run height and survive bad storage', () => {
  assert.deepEqual(unlockSavedToppings([], 9), [])
  assert.deepEqual(unlockSavedToppings([], 10), ['coconut'])
  assert.deepEqual(unlockSavedToppings(['coconut'], 25), ['coconut', 'sesame'])
  assert.deepEqual(unlockSavedToppings(['sesame', 'nope', 'sesame'], 0), ['sesame'])
  assert.equal(nextUncollected([]).id, 'coconut')
  assert.equal(nextUncollected(['coconut']).id, 'sesame')
  assert.equal(nextUncollected(['coconut', 'sesame', 'mung', 'pandan', 'butterfly']), null)
  assert.equal(layersUntilNext(0, []), 10)
  assert.equal(layersUntilNext(12, ['coconut']), 8)
  assert.equal(layersUntilNext(50, ['coconut', 'sesame', 'mung', 'pandan', 'butterfly']), 0)
  assert.equal(allToppingsCollected(['coconut', 'sesame', 'mung', 'pandan']), false)
  assert.equal(allToppingsCollected(['coconut', 'sesame', 'mung', 'pandan', 'butterfly']), true)
  assert.match(remainingCopy(0, [], 'en'), /10 more layers to Coconut milk/)
  assert.match(remainingCopy(0, [], 'th'), /อีก 10 ชั้นถึงกะทิ/)
  assert.equal(remainingCopy(50, ['coconut', 'sesame', 'mung', 'pandan', 'butterfly'], 'en'), 'All toppings collected')

  const store = memoryStore()
  assert.deepEqual(readToppings(store), [])
  assert.deepEqual(persistUnlocks(10, store), ['coconut'])
  assert.deepEqual(readToppings(store), ['coconut'])
  store.setItem(TOPPINGS_KEY, '{bad json')
  assert.deepEqual(readToppings(store), [])
  store.setItem(TOPPINGS_KEY, '{"unlocked":["mung","ghost"]}')
  assert.deepEqual(readToppings(store), ['mung'])
  writeToppings(['butterfly', 'coconut'], store)
  assert.deepEqual(readToppings(store), ['coconut', 'butterfly'])

  const broken = {
    getItem() {
      throw new Error('blocked')
    },
    setItem() {
      throw new Error('blocked')
    },
  }
  assert.deepEqual(readToppings(broken), [])
  assert.deepEqual(writeToppings(['coconut'], broken), ['coconut'])
  assert.deepEqual(persistUnlocks(20, broken), ['coconut', 'sesame'])
})

test('previous best line and celebration only apply when a best already exists', () => {
  assert.equal(bestLineHeight(0), 0)
  assert.equal(bestLineHeight(8), 8)
  assert.equal(didBeatBest(4, 0), false)
  assert.equal(didBeatBest(8, 8), false)
  assert.equal(didBeatBest(9, 8), true)
})
