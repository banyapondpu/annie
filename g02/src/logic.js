export const WORLD_W = 720
export const WORLD_H = 1280
export const SLAB_H = 56
export const ORIGINAL_WIDTH = 400
export const PERFECT_PX = 6
export const REGROW_STREAK = 3
export const REGROW_FRAC = 0.1
export const SPEED_START = 210
export const SPEED_CAP = 540
export const SPEED_GAIN = 16
export const PLAY_LEFT = 16
export const PLAY_RIGHT = 704

const BEST_KEY = 'g02-mango-sticky-stack-best'
const LANG_KEY = 'g02-mango-sticky-stack-lang'
const MUTE_KEY = 'g02-mango-sticky-stack-mute'
export const TOPPINGS_KEY = 'g02-mango-sticky-stack-toppings'

export const TOPPINGS = [
  { id: 'coconut', at: 10, th: 'กะทิ', en: 'Coconut milk' },
  { id: 'sesame', at: 20, th: 'งาคั่ว', en: 'Toasted sesame' },
  { id: 'mung', at: 30, th: 'ถั่วทอง', en: 'Mung beans' },
  { id: 'pandan', at: 40, th: 'ใบเตย', en: 'Pandan' },
  { id: 'butterfly', at: 50, th: 'ดอกอัญชัน', en: 'Butterfly pea' },
]

const TOPPING_IDS = TOPPINGS.map((item) => item.id)

export const COPY = {
  title: { th: 'ซ้อนข้าวเหนียวมะม่วง', en: 'Mango Sticky Stack' },
  subtitle: { th: 'Mango Sticky Stack', en: 'ซ้อนข้าวเหนียวมะม่วง' },
  tagline: { th: 'แตะจังหวะ  วางข้าวเหนียวกับมะม่วง', en: 'Tap the beat. Stack sticky rice and mango.' },
  tapStart: { th: 'แตะเพื่อเริ่ม', en: 'Tap to start' },
  tapDrop: { th: 'แตะเพื่อวาง', en: 'Tap to drop' },
  best: { th: 'สถิติ', en: 'Best' },
  height: { th: 'ความสูง', en: 'Height' },
  perfect: { th: 'เป๊ะ!', en: 'Perfect!' },
  gameOver: { th: 'จบเกม', en: 'Game over' },
  newBest: { th: 'สถิติใหม่!', en: 'New best!' },
  retry: { th: 'แตะเพื่อเล่นใหม่', en: 'Tap to retry' },
  share: { th: 'แชร์', en: 'Share' },
  copied: { th: 'คัดลอกแล้ว', en: 'Copied' },
  shared: { th: 'แชร์แล้ว', en: 'Shared' },
  home: { th: 'หน้าแรก', en: 'Title' },
  mute: { th: 'ปิดเสียง', en: 'Mute' },
  unmute: { th: 'เปิดเสียง', en: 'Sound' },
  langTh: { th: 'TH', en: 'TH' },
  langEn: { th: 'EN', en: 'EN' },
  unlocked: { th: 'ปลดล็อก', en: 'Unlocked' },
  collection: { th: 'ท็อปปิง', en: 'Toppings' },
  allToppings: { th: 'ครบทุกท็อปปิงแล้ว', en: 'All toppings collected' },
}

export function t(key, lang) {
  const pair = COPY[key]
  if (!pair) return key
  return pair[lang] || pair.en
}

export function slabKind(index) {
  return (index | 0) % 2 === 0 ? 'rice' : 'mango'
}

export function speedForHeight(height) {
  const h = Math.max(0, Math.floor(Number(height) || 0))
  return Math.min(SPEED_CAP, SPEED_START + h * SPEED_GAIN)
}

export function slabCenter(slab) {
  return slab.x + slab.w / 2
}

export function overlapRange(a, b) {
  const left = Math.max(a.x, b.x)
  const right = Math.min(a.x + a.w, b.x + b.w)
  return { left, right, width: right - left }
}

export function isPerfect(drop, below, tol = PERFECT_PX) {
  if (!drop || !below) return false
  if (overlapRange(drop, below).width <= 0) return false
  return Math.abs(slabCenter(drop) - slabCenter(below)) <= tol
}

export function isMiss(drop, below) {
  return overlapRange(drop, below).width <= 0
}

export function resolveDrop(drop, below, perfectPx = PERFECT_PX) {
  const moving = { x: Number(drop.x) || 0, w: Math.max(0, Number(drop.w) || 0) }
  const base = { x: Number(below.x) || 0, w: Math.max(0, Number(below.w) || 0) }
  const dropC = slabCenter(moving)
  const belowC = slabCenter(base)
  const hit = overlapRange(moving, base)

  if (hit.width <= 0) {
    return {
      miss: true,
      perfect: false,
      slab: null,
      trims: [{ x: moving.x, w: moving.w, side: dropC < belowC ? -1 : 1 }],
    }
  }

  if (Math.abs(dropC - belowC) <= perfectPx) {
    const w = moving.w
    return {
      miss: false,
      perfect: true,
      slab: { x: belowC - w / 2, w },
      trims: [],
    }
  }

  const trims = []
  if (moving.x < hit.left - 0.001) {
    trims.push({ x: moving.x, w: hit.left - moving.x, side: -1 })
  }
  const dropRight = moving.x + moving.w
  if (dropRight > hit.right + 0.001) {
    trims.push({ x: hit.right, w: dropRight - hit.right, side: 1 })
  }
  return {
    miss: false,
    perfect: false,
    slab: { x: hit.left, w: hit.width },
    trims,
  }
}

export function nextCombo(combo, perfect) {
  const n = Math.max(0, Math.floor(Number(combo) || 0))
  return perfect ? n + 1 : 0
}

export function shouldRegrow(combo) {
  const n = Math.max(0, Math.floor(Number(combo) || 0))
  return n > 0 && n % REGROW_STREAK === 0
}

export function regrowWidth(currentWidth, originalWidth = ORIGINAL_WIDTH) {
  const current = Math.max(0, Number(currentWidth) || 0)
  const original = Math.max(0, Number(originalWidth) || 0)
  return Math.min(original, current + original * REGROW_FRAC)
}

export function widthForNextSlab(placedWidth, combo, originalWidth = ORIGINAL_WIDTH) {
  const placed = Math.max(0, Number(placedWidth) || 0)
  if (shouldRegrow(combo)) return regrowWidth(placed, originalWidth)
  return placed
}

export function clampSlabX(x, w, left = PLAY_LEFT, right = PLAY_RIGHT) {
  const width = Math.max(0, w)
  const min = left
  const max = right - width
  if (max < min) return (left + right - width) / 2
  return Math.min(max, Math.max(min, x))
}

export function slideStep(x, dir, speed, dt, w, left = PLAY_LEFT, right = PLAY_RIGHT) {
  let nextDir = dir < 0 ? -1 : 1
  let nextX = x + nextDir * speed * dt
  const min = left
  const max = right - w
  if (nextX <= min) {
    nextX = min
    nextDir = 1
  } else if (nextX >= max) {
    nextX = max
    nextDir = -1
  }
  return { x: nextX, dir: nextDir }
}

export function baseSlab(originalWidth = ORIGINAL_WIDTH) {
  const w = originalWidth
  return { x: (WORLD_W - w) / 2, w, kind: slabKind(0) }
}

export function formatScore(n) {
  return String(Math.max(0, Math.floor(Number(n) || 0)))
}

export function perfectLabel(combo, lang) {
  return `${t('perfect', lang)} ×${Math.max(1, Math.floor(Number(combo) || 1))}`
}

export function shareText(score, best, lang) {
  const title = t('title', lang)
  const height = formatScore(score)
  const bestScore = formatScore(best)
  if (lang === 'th') {
    return `${title}\nความสูง ${height}  ·  สถิติ ${bestScore}`
  }
  return `${title}\nHeight ${height}  ·  Best ${bestScore}`
}

function storageOf(storage) {
  if (storage) return storage
  try {
    return globalThis.localStorage
  } catch {
    return null
  }
}

export function readBest(storage) {
  try {
    const store = storageOf(storage)
    if (!store) return 0
    const n = Number(store.getItem(BEST_KEY) || 0)
    return Number.isFinite(n) ? Math.max(0, Math.floor(n)) : 0
  } catch {
    return 0
  }
}

export function writeBest(score, storage) {
  const best = Math.max(readBest(storage), Math.floor(Number(score) || 0))
  try {
    const store = storageOf(storage)
    store?.setItem(BEST_KEY, String(best))
  } catch {
    /* private mode or missing storage */
  }
  return best
}

export function readLang(storage) {
  try {
    const store = storageOf(storage)
    const value = store?.getItem(LANG_KEY)
    if (value === 'en' || value === 'th') return value
  } catch {
    /* ignore */
  }
  return 'th'
}

export function writeLang(lang, storage) {
  const next = lang === 'en' ? 'en' : 'th'
  try {
    storageOf(storage)?.setItem(LANG_KEY, next)
  } catch {
    /* ignore */
  }
  return next
}

export function readMute(storage) {
  try {
    return storageOf(storage)?.getItem(MUTE_KEY) === '1'
  } catch {
    return false
  }
}

export function writeMute(muted, storage) {
  try {
    storageOf(storage)?.setItem(MUTE_KEY, muted ? '1' : '0')
  } catch {
    /* ignore */
  }
  return !!muted
}

export async function shareResult(payload, nav = globalThis.navigator) {
  const text = payload?.text || ''
  const title = payload?.title || ''
  if (nav && typeof nav.share === 'function') {
    try {
      await nav.share({ title, text })
      return { ok: true, method: 'share' }
    } catch (caught) {
      const name = caught && caught.name
      if (name === 'AbortError') return { ok: false, method: 'share' }
    }
  }
  try {
    if (nav?.clipboard && typeof nav.clipboard.writeText === 'function') {
      await nav.clipboard.writeText(text)
      return { ok: true, method: 'clipboard' }
    }
  } catch {
    /* ignore */
  }
  return { ok: false, method: 'none' }
}

export function prefersReducedMotion(media = globalThis.matchMedia) {
  try {
    return !!media?.('(prefers-reduced-motion: reduce)')?.matches
  } catch {
    return false
  }
}

export function toppingById(id) {
  return TOPPINGS.find((item) => item.id === id) || null
}

export function toppingName(id, lang) {
  const item = toppingById(id)
  if (!item) return ''
  return item[lang] || item.en
}

export function reachedMilestones(height) {
  const h = Math.max(0, Math.floor(Number(height) || 0))
  return TOPPINGS.filter((item) => h >= item.at)
}

export function milestoneAt(height) {
  const h = Math.max(0, Math.floor(Number(height) || 0))
  return TOPPINGS.find((item) => item.at === h) || null
}

export function runTopping(height) {
  const reached = reachedMilestones(height)
  return reached.length ? reached[reached.length - 1] : null
}

export function toppingForPlacedLayer(layer) {
  const n = Math.max(0, Math.floor(Number(layer) || 0))
  return runTopping(n - 1)
}

export function nextMilestone(height) {
  const h = Math.max(0, Math.floor(Number(height) || 0))
  return TOPPINGS.find((item) => h < item.at) || null
}

export function normalizeToppings(value) {
  let list = value
  if (typeof list === 'string') {
    try {
      list = JSON.parse(list)
    } catch {
      return []
    }
  }
  if (list && !Array.isArray(list) && Array.isArray(list.unlocked)) list = list.unlocked
  if (!Array.isArray(list)) return []
  const seen = new Set()
  const out = []
  for (const id of list) {
    if (!TOPPING_IDS.includes(id) || seen.has(id)) continue
    seen.add(id)
    out.push(id)
  }
  return TOPPING_IDS.filter((id) => seen.has(id))
}

export function unlockSavedToppings(saved, height) {
  const have = new Set(normalizeToppings(saved))
  for (const item of reachedMilestones(height)) have.add(item.id)
  return TOPPING_IDS.filter((id) => have.has(id))
}

export function nextUncollected(saved) {
  const have = new Set(normalizeToppings(saved))
  return TOPPINGS.find((item) => !have.has(item.id)) || null
}

export function layersUntilNext(height, saved) {
  const next = nextUncollected(saved)
  if (!next) return 0
  const h = Math.max(0, Math.floor(Number(height) || 0))
  return Math.max(0, next.at - h)
}

export function allToppingsCollected(saved) {
  return normalizeToppings(saved).length === TOPPINGS.length
}

export function remainingCopy(height, saved, lang) {
  if (allToppingsCollected(saved)) return t('allToppings', lang)
  const next = nextUncollected(saved)
  const left = layersUntilNext(height, saved)
  const name = toppingName(next.id, lang)
  if (lang === 'th') return `อีก ${left} ชั้นถึง${name}`
  return `${left} more ${left === 1 ? 'layer' : 'layers'} to ${name}`
}

export function unlockBanner(id, lang) {
  return `${t('unlocked', lang)}  ${toppingName(id, lang)}`
}

export function readToppings(storage) {
  try {
    const store = storageOf(storage)
    if (!store) return []
    return normalizeToppings(store.getItem(TOPPINGS_KEY))
  } catch {
    return []
  }
}

export function writeToppings(ids, storage) {
  const next = normalizeToppings(ids)
  try {
    storageOf(storage)?.setItem(TOPPINGS_KEY, JSON.stringify(next))
  } catch {
    /* private mode or missing storage */
  }
  return next
}

export function persistUnlocks(height, storage) {
  return writeToppings(unlockSavedToppings(readToppings(storage), height), storage)
}

export function didBeatBest(height, previousBest) {
  const prev = Math.max(0, Math.floor(Number(previousBest) || 0))
  const h = Math.max(0, Math.floor(Number(height) || 0))
  return prev > 0 && h > prev
}

export function bestLineHeight(previousBest) {
  const prev = Math.max(0, Math.floor(Number(previousBest) || 0))
  return prev > 0 ? prev : 0
}
