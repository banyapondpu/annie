export const TODAY = { y: 2026, m: 12, d: 2 }

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']

export function formatDate(date) {
  return `${String(date.d).padStart(2, '0')} ${MONTHS[date.m - 1]} ${date.y}`
}

export const TODAY_LABEL = formatDate(TODAY)

export function shiftDate(base, days) {
  const dt = new Date(Date.UTC(base.y, base.m - 1, base.d))
  dt.setUTCDate(dt.getUTCDate() + days)
  return { y: dt.getUTCFullYear(), m: dt.getUTCMonth() + 1, d: dt.getUTCDate() }
}

export const FIRST = [
  'Bibble', 'Noodle', 'Pippa', 'Zoomer', 'Mango', 'Tutu', 'Gizmo', 'Lulu',
  'Bobbin', 'Fizz', 'Pudding', 'Squish', 'Bean', 'Poppy', 'Wiggly', 'Doodle',
  'Cheddar', 'Bubbles', 'Niblet', 'Jelly', 'Pebble', 'Moony', 'Waffle', 'Snip',
]

export const LAST = [
  'Crumb', 'Honk', 'Snax', 'Fluff', 'Puddle', 'Biscuit', 'Waffle', 'Pickle',
  'Sprout', 'McButton', 'Lane', 'Marlow', 'Thunder', 'Niblet', 'Boop', 'Fern',
  'Moon', 'Kite', 'Jones', 'Button', 'Dumpling', 'Nimbus', 'Toffee', 'Wobble',
]

export const COUNTRIES = [
  'Bananaria', 'Sockland', 'Mumbleton', 'Fizzland', 'Cloudonia', 'Pickleville',
  'Wobble Isles', 'Snaxonia', 'Glowdonia', 'Jelly Bay', 'Puffistan', 'Honkville',
]

export const PURPOSES = [
  'Tourism', 'Snacks', 'Dance-off', 'Hug run', 'Work', 'Parade', 'Nap tour', 'Concert',
]

export const SKINS = [0xffe0cc, 0xf6c7a1, 0xe0b07a, 0xc48a5a, 0x8d5a3c, 0xffd0e0]
export const HAIR_COLORS = [0x2b2118, 0xff7a1a, 0xe23e8c, 0x7b3ff0, 0x1f6f8b, 0x243056, 0xf2c14e, 0xff5c33, 0xc23b6e]
export const BODY_COLORS = [0x3d7eff, 0x14c8b8, 0x7b3ff0, 0xff7a1a, 0xe23e8c, 0x243056, 0xf2c14e, 0x2ec4b6]
export const HAT_COLORS = [0x7b3ff0, 0x14c8b8, 0xff7a1a, 0x3d7eff, 0xf2c14e, 0xe23e8c, 0x243056, 0xff8ec7]
export const EYE_COLORS = [0x3d2b1f, 0x2e6bff, 0x2e8b57, 0x6c4ab6, 0x1f6f8b]
export const ACCENTS = [0xffe08a, 0xffffff, 0xbde0fe, 0xcdb4db, 0x95d5b2]

const EYES = ['dot', 'oval']
const MOUTHS = ['grin', 'pursed', 'smile']
const HATS = ['none', 'beanie', 'fedora', 'police', 'cap']
const HAIRS = ['bald', 'bob', 'bun', 'afro', 'curly', 'mohawk', 'bangs']
const GLASSES = ['none', 'round', 'square', 'sun']
const BEARDS = ['none', 'none', 'full', 'goatee']
const BODY_STYLES = ['plain', 'dots', 'buttons']

export const PROBLEM_COPY = {
  alien: 'Disguise popped!',
  expiry: 'That date is old!',
  name: 'Name does not match!',
  country: 'That country is banned!',
  photo: 'Photo is a faker!',
  stamp: 'Missing the stamp!',
  purpose: 'Purpose not allowed!',
}

const BEST_KEY = 'g01-pretty-please-best'

export function mulberry32(seed) {
  let a = seed >>> 0
  return function rng() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function pick(list, rng) {
  return list[Math.floor(rng() * list.length)]
}

function shuffle(list, rng) {
  const next = list.slice()
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[next[i], next[j]] = [next[j], next[i]]
  }
  return next
}

export function randomTraits(rng) {
  return {
    skin: pick(SKINS, rng),
    body: pick(BODY_COLORS, rng),
    bodyStyle: pick(BODY_STYLES, rng),
    accent: pick(ACCENTS, rng),
    eyes: pick(EYES, rng),
    mouth: pick(MOUTHS, rng),
    hat: pick(HATS, rng),
    hatColor: pick(HAT_COLORS, rng),
    hair: pick(HAIRS, rng),
    hairColor: pick(HAIR_COLORS, rng),
    glasses: pick(GLASSES, rng),
    beard: pick(BEARDS, rng),
    mustache: rng() < 0.28,
    freckles: rng() < 0.35,
    earring: rng() < 0.3,
    blush: true,
  }
}

export function traitsMatch(a, b) {
  return (
    a.skin === b.skin &&
    a.hat === b.hat &&
    a.hatColor === b.hatColor &&
    a.hair === b.hair &&
    a.hairColor === b.hairColor &&
    a.glasses === b.glasses &&
    a.eyes === b.eyes &&
    a.mouth === b.mouth &&
    a.beard === b.beard &&
    a.body === b.body
  )
}

export function rulesForDay(day, seed = 1) {
  const d = Math.max(1, day | 0)
  const rng = mulberry32(((seed >>> 0) + d * 9973) >>> 0)
  const bannedCountry = pick(COUNTRIES, rng)
  const allowedPurposes = shuffle(PURPOSES, rng).slice(0, 4)
  return {
    day: d,
    checkExpiry: true,
    checkName: d >= 2,
    checkCountry: d >= 3,
    bannedCountry,
    checkPhoto: d >= 4,
    checkStamp: d >= 5,
    checkPurpose: d >= 6,
    checkAlien: d >= 3,
    alienChance: d >= 3 ? Math.min(0.4, 0.22 + (d - 3) * 0.04) : 0,
    allowedPurposes,
    seconds: Math.max(24, 36 - (d - 1) * 2),
    badChance: Math.min(0.72, 0.42 + (d - 1) * 0.05),
  }
}

export function activeProblems(rules) {
  const list = ['expiry']
  if (rules.checkName) list.push('name')
  if (rules.checkCountry) list.push('country')
  if (rules.checkPhoto) list.push('photo')
  if (rules.checkStamp) list.push('stamp')
  if (rules.checkPurpose) list.push('purpose')
  return list
}

function fullName(rng) {
  return `${pick(FIRST, rng)} ${pick(LAST, rng)}`
}

export function compareDates(a, b) {
  if (a.y !== b.y) return a.y - b.y
  if (a.m !== b.m) return a.m - b.m
  return a.d - b.d
}

export function makeCleanPerson(rules, rng = Math.random, today = TODAY) {
  const traits = randomTraits(rng)
  const name = fullName(rng)
  let country = pick(COUNTRIES, rng)
  if (rules.checkCountry) {
    const ok = COUNTRIES.filter((c) => c !== rules.bannedCountry)
    country = pick(ok, rng)
  }
  const purpose = rules.checkPurpose ? pick(rules.allowedPurposes, rng) : pick(PURPOSES, rng)
  const expiry = shiftDate(today, 30 + Math.floor(rng() * 420))
  return {
    traits,
    photoTraits: { ...traits },
    name,
    docName: name,
    country,
    purpose,
    expired: false,
    expiry,
    expiryLabel: formatDate(expiry),
    hasStamp: true,
    problem: null,
    alien: false,
    tells: [],
  }
}

export function injectProblem(person, type, rules, rng = Math.random, today = TODAY) {
  const next = {
    ...person,
    traits: { ...person.traits },
    photoTraits: { ...person.photoTraits },
    problem: type,
  }
  if (type === 'expiry') {
    const expiry = shiftDate(today, -(12 + Math.floor(rng() * 520)))
    next.expiry = expiry
    next.expiryLabel = formatDate(expiry)
    next.expired = true
  } else if (type === 'name') {
    let docName = next.name
    for (let guard = 0; guard < 12 && docName === next.name; guard++) {
      const parts = next.name.split(' ')
      if (rng() < 0.5) parts[0] = pick(FIRST, rng)
      else parts[1] = pick(LAST, rng)
      docName = parts.join(' ')
    }
    next.docName = docName
  } else if (type === 'country') {
    next.country = rules.bannedCountry
  } else if (type === 'photo') {
    const photo = { ...next.traits }
    photo.hat = pick(HATS.filter((h) => h !== photo.hat), rng)
    photo.hatColor = pick(HAT_COLORS.filter((c) => c !== photo.hatColor), rng)
    photo.skin = pick(SKINS.filter((c) => c !== photo.skin), rng)
    photo.glasses = photo.glasses === 'none' ? 'square' : 'none'
    photo.hair = pick(HAIRS.filter((h) => h !== photo.hair), rng)
    photo.beard = photo.beard === 'full' ? 'none' : 'full'
    next.photoTraits = photo
  } else if (type === 'stamp') {
    next.hasStamp = false
  } else if (type === 'purpose') {
    const bad = PURPOSES.filter((p) => !rules.allowedPurposes.includes(p))
    next.purpose = pick(bad.length ? bad : PURPOSES, rng)
  }
  return next
}

const ALIEN_TELLS = ['neck', 'antenna', 'thirdEye', 'grin', 'hands', 'finger', 'shadow', 'glitch', 'planet', 'symbols']

export function disguiseAlien(person, rules, rng = Math.random) {
  const pool = ALIEN_TELLS.filter((tell) => tell !== 'symbols' || !rules.checkPurpose)
  const first = pick(pool, rng)
  let second = null
  if (rng() < 0.65) {
    const rest = pool.filter((tell) => tell !== first)
    second = pick(rest, rng)
  }
  const tells = second ? [first, second] : [first]
  const next = {
    ...person,
    traits: { ...person.traits },
    photoTraits: { ...person.photoTraits },
    tells,
    alien: true,
    problem: person.problem || 'alien',
  }
  if (tells.includes('planet')) {
    next.country = 'Planet Zorp'
    if (next.problem === 'country') next.problem = 'alien'
  }
  if (tells.includes('symbols')) next.purpose = '✧ ZORP ✧'
  if (tells.includes('grin')) next.traits = { ...next.traits, mouth: 'grin' }
  return next
}

export function buildTraveler(rules, rng = Math.random, today = TODAY) {
  let person = makeCleanPerson(rules, rng, today)
  if (rng() < rules.badChance) {
    const type = pick(activeProblems(rules), rng)
    person = injectProblem(person, type, rules, rng, today)
  }
  if (rules.checkAlien && rng() < rules.alienChance) person = disguiseAlien(person, rules, rng)
  return person
}

export function problemsOf(person, rules) {
  const problems = []
  if (rules.checkExpiry && person.expired) problems.push('expiry')
  if (rules.checkName && person.docName !== person.name) problems.push('name')
  if (rules.checkCountry && person.country === rules.bannedCountry) problems.push('country')
  if (rules.checkPhoto && !traitsMatch(person.traits, person.photoTraits)) problems.push('photo')
  if (rules.checkStamp && !person.hasStamp) problems.push('stamp')
  if (rules.checkPurpose && !rules.allowedPurposes.includes(person.purpose)) problems.push('purpose')
  if (rules.checkAlien && person.alien) problems.push('alien')
  return problems
}

export function decisionCorrect(person, rules, approve) {
  const bad = problemsOf(person, rules).length > 0
  return approve ? !bad : bad
}

export function tutorialPerson(step) {
  const rules = rulesForDay(1, 1)
  const rng = mulberry32(80 + step * 17)
  const person = makeCleanPerson(rules, rng)
  person.traits = {
    ...person.traits,
    skin: 0xf2c09a,
    body: 0x14c8b8,
    bodyStyle: 'dots',
    accent: 0xf2c14e,
    eyes: 'dot',
    mouth: 'grin',
    hat: 'beanie',
    hatColor: 0xff7a1a,
    hair: 'bob',
    hairColor: 0xe23e8c,
    glasses: 'round',
    beard: 'none',
    freckles: true,
    mustache: false,
    earring: true,
  }
  person.photoTraits = { ...person.traits }
  person.hasStamp = true
  person.expired = false

  if (step === 0) {
    person.name = 'Pippa Snax'
    person.docName = 'Pippa Snax'
    person.country = 'Jelly Bay'
    person.purpose = 'Snacks'
    person.expiry = shiftDate(TODAY, 128)
    person.expiryLabel = formatDate(person.expiry)
    person.problem = null
    return person
  }

  if (step === 1) {
    person.name = 'Bibble Crumb'
    person.docName = 'Bibble Crumb'
    person.country = 'Cloudonia'
    person.purpose = 'Tourism'
    person.traits = {
      ...person.traits,
      hat: 'fedora',
      hatColor: 0x243056,
      body: 0x3d7eff,
      mouth: 'grin',
      hair: 'bald',
      hairColor: 0x2b2118,
      beard: 'full',
      mustache: true,
      glasses: 'square',
      freckles: false,
    }
    person.photoTraits = { ...person.traits }
    return injectProblem(person, 'expiry', rules, rng)
  }

  person.name = 'Noodle Honk'
  person.docName = 'Noodle Honk'
  person.country = 'Snaxonia'
  person.purpose = 'Parade'
  person.traits = {
    ...person.traits,
    hat: 'police',
    hatColor: 0x243056,
    hair: 'afro',
    hairColor: 0x7b3ff0,
    body: 0xff7a1a,
    bodyStyle: 'plain',
    eyes: 'oval',
    glasses: 'none',
    mouth: 'pursed',
    skin: 0xffe0cc,
    beard: 'none',
    mustache: false,
    freckles: true,
    earring: true,
  }
  person.photoTraits = { ...person.traits }
  person.expiry = shiftDate(TODAY, 46)
  person.expiryLabel = formatDate(person.expiry)
  person.problem = null
  return person
}

export function rulePills(rules) {
  const pills = [{ text: 'VALID DATE', hot: false }]
  if (rules.checkName) pills.push({ text: 'NAME MATCH', hot: false })
  if (rules.checkAlien) pills.push({ text: 'SPOT ALIENS', alien: true })
  if (rules.checkCountry) pills.push({ text: `NO ${rules.bannedCountry.toUpperCase()}`, hot: true })
  if (rules.checkPhoto) pills.push({ text: 'MATCH PHOTO', hot: false })
  if (rules.checkStamp) pills.push({ text: 'NEED STAMP', hot: false })
  if (rules.checkPurpose) pills.push({ text: rules.allowedPurposes.join(' · '), hot: false })
  return pills
}

export function introFor(rules) {
  if (rules.day === 1) {
    return {
      kicker: 'DAY 1',
      title: 'Check the date',
      body: `Today is ${TODAY_LABEL}.\n\nExpired? Swipe LEFT to deny.\nAll good? Swipe RIGHT to approve.`,
      button: "I'M READY",
    }
  }
  if (rules.day === 2) {
    return {
      kicker: 'NEW RULE',
      title: 'Names must match',
      body: 'The badge on their chest\nhas to match the passport.',
      button: 'GOT IT',
    }
  }
  if (rules.day === 3) {
    return {
      kicker: 'WARNING',
      title: 'Aliens inbound',
      body: 'Aliens are hiding among the travelers.\nLook for anomalies!\n\nAlso banned today:\n' + rules.bannedCountry,
      button: "I'LL LOOK",
    }
  }
  if (rules.day === 4) {
    return {
      kicker: 'NEW RULE',
      title: 'Photo check',
      body: 'The photo must match their\nhat, hair, glasses, and skin.',
      button: 'GOT IT',
    }
  }
  if (rules.day === 5) {
    return {
      kicker: 'NEW RULE',
      title: 'Entry stamp',
      body: 'A blank stamp box\nmeans deny.',
      button: 'GOT IT',
    }
  }
  if (rules.day === 6) {
    return {
      kicker: 'NEW RULE',
      title: 'Purpose check',
      body: `Only these visits:\n${rules.allowedPurposes.join(' · ')}`,
      button: 'GOT IT',
    }
  }
  return {
    kicker: `DAY ${rules.day}`,
    title: 'Faster line',
    body: `Same rules. ${rules.seconds} seconds.\nTrust your eyes.`,
    button: 'BRING THEM IN',
  }
}

export function overQuip(score) {
  if (score >= 2500) return 'The gate fears you.'
  if (score >= 1200) return 'Not bad, officer.'
  if (score >= 400) return 'The goofs got a few.'
  return 'The stamp is still dry.'
}

function stat(value, fallback = 0) {
  const n = Math.floor(Number(value))
  return Number.isFinite(n) ? Math.max(fallback, n) : fallback
}

// Shift-report titles, checked from the top:
// Border Legend — score ≥ 2500, best combo ≥ 20, or day ≥ 7
// Sharp Eye — score ≥ 1200, best combo ≥ 10, an alien caught, or day ≥ 4
// Rookie Clerk — everyone else
// The stamp is DENIED only for a short bust: day 1, combo under 5, no aliens, score under 400.
export function shiftReport(stats = {}) {
  const score = stat(stats.score)
  const day = stat(stats.day, 1)
  const bestCombo = stat(stats.bestCombo)
  const aliens = stat(stats.aliens)
  let title = 'Rookie Clerk'
  if (score >= 2500 || bestCombo >= 20 || day >= 7) title = 'Border Legend'
  else if (score >= 1200 || bestCombo >= 10 || aliens >= 1 || day >= 4) title = 'Sharp Eye'
  const approved = score >= 400 || day >= 2 || bestCombo >= 5 || aliens >= 1
  const report = { title, approved, score, day, bestCombo, aliens }
  if (stats.daily) {
    report.daily = true
    report.dailyLabel = String(stats.dailyLabel || '')
    report.streak = stat(stats.streak)
    report.stamp = stat(stats.stamp)
  }
  return report
}

export function formatScore(n) {
  return Math.max(0, Math.floor(n) || 0).toLocaleString('en-US')
}

export function dateStamp(date = new Date()) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()
}

export function stampParts(stamp) {
  const n = stat(stamp)
  return { y: Math.floor(n / 10000), m: Math.floor((n % 10000) / 100), d: n % 100 }
}

export function formatStamp(stamp) {
  return formatDate(stampParts(stamp))
}

export function previousStamp(stamp) {
  const { y, m, d } = stampParts(stamp)
  const dt = new Date(y, m - 1, d)
  dt.setDate(dt.getDate() - 1)
  return dateStamp(dt)
}

// Mix YYYYMMDD into a uint32 seed for mulberry32. Same date, same seed.
export function dailySeed(stamp) {
  let h = stat(stamp) >>> 0
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d)
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b)
  h = (h ^ (h >>> 16)) >>> 0
  return h || 1
}

export function openDaily(stamp) {
  const seed = dailySeed(stamp)
  const rng = mulberry32(seed)
  const bannedCountry = pick(COUNTRIES, rng)
  const allowedPurposes = shuffle(PURPOSES, rng).slice(0, 4)
  const rules = {
    day: 1,
    daily: true,
    checkExpiry: true,
    checkName: true,
    checkCountry: true,
    bannedCountry,
    checkPhoto: true,
    checkStamp: true,
    checkPurpose: true,
    checkAlien: true,
    alienChance: 0.3,
    allowedPurposes,
    seconds: 30,
    badChance: 0.6,
  }
  const today = stampParts(stat(stamp))
  return {
    stamp: stat(stamp),
    seed,
    rules,
    today,
    todayLabel: formatStamp(stat(stamp)),
    nextTraveler() {
      return buildTraveler(rules, rng, today)
    },
  }
}

export const INSTALL_DISMISS_KEY = 'g01-pretty-please-install-dismissed'
export const DAILY_PLAYS_KEY = 'g01-pretty-please-daily-plays'

export function gateInstallHint({ playCount = 0, dismissed = false, standalone = false } = {}) {
  return Number(playCount) >= 2 && !dismissed && !standalone
}

export function bumpDailyPlays(stamp, stored) {
  const [countRaw, lastRaw] = String(stored ?? '').split(':')
  const count = Number(countRaw) || 0
  const last = Number(lastRaw) || 0
  const day = stat(stamp)
  if (last === day && count > 0) return { playCount: count, stored: `${count}:${day}` }
  const playCount = count + 1
  return { playCount, stored: `${playCount}:${day}` }
}

export function readDailyPlayCount() {
  try {
    const [countRaw] = String(localStorage.getItem(DAILY_PLAYS_KEY) || '').split(':')
    return Number(countRaw) || 0
  } catch {
    return 0
  }
}

export function recordDailyPlay(stamp) {
  let stored = null
  try {
    stored = localStorage.getItem(DAILY_PLAYS_KEY)
  } catch {
    stored = null
  }
  const next = bumpDailyPlays(stamp, stored)
  try {
    localStorage.setItem(DAILY_PLAYS_KEY, next.stored)
  } catch {
    /* private mode */
  }
  return next.playCount
}

export function installDismissed() {
  try {
    return localStorage.getItem(INSTALL_DISMISS_KEY) === '1'
  } catch {
    return false
  }
}

export function dismissInstallHint() {
  try {
    localStorage.setItem(INSTALL_DISMISS_KEY, '1')
  } catch {
    /* private mode */
  }
}

export function dailyBestKey(stamp) {
  return `g01-pretty-please-daily-${stat(stamp)}`
}

const STREAK_KEY = 'g01-pretty-please-streak'

export function readDailyBest(stamp) {
  try {
    const n = Number(localStorage.getItem(dailyBestKey(stamp)) || 0)
    return Number.isFinite(n) ? n : 0
  } catch {
    return 0
  }
}

export function writeDailyBest(stamp, score) {
  const best = Math.max(readDailyBest(stamp), Math.floor(score) || 0)
  try {
    localStorage.setItem(dailyBestKey(stamp), String(best))
  } catch {
    /* private mode */
  }
  return best
}

export function readStreak() {
  try {
    const raw = JSON.parse(localStorage.getItem(STREAK_KEY) || 'null')
    if (!raw || !Number.isFinite(Number(raw.last)) || !Number.isFinite(Number(raw.count))) return null
    return { last: Number(raw.last), count: Number(raw.count) }
  } catch {
    return null
  }
}

function writeStreak(record) {
  try {
    localStorage.setItem(STREAK_KEY, JSON.stringify({ last: record.last, count: record.count }))
  } catch {
    /* private mode */
  }
}

export function nextStreak(today, record) {
  if (!record || record.last == null || !(record.count > 0)) return { last: today, count: 1 }
  if (record.last === today) return { last: today, count: record.count }
  if (record.last === previousStamp(today)) return { last: today, count: record.count + 1 }
  return { last: today, count: 1 }
}

export function visibleStreak(today, record = readStreak()) {
  if (!record || record.last == null || !(record.count > 0)) return 0
  if (record.last === today || record.last === previousStamp(today)) return record.count
  return 0
}

export function commitStreak(today) {
  const next = nextStreak(today, readStreak())
  writeStreak(next)
  return next
}

export function readBest() {
  try {
    const n = Number(localStorage.getItem(BEST_KEY) || 0)
    return Number.isFinite(n) ? n : 0
  } catch {
    return 0
  }
}

export function writeBest(score) {
  const best = Math.max(readBest(), Math.floor(score) || 0)
  try {
    localStorage.setItem(BEST_KEY, String(best))
  } catch {
    /* private mode */
  }
  return best
}

export const COINS_KEY = 'g01-pretty-please-coins'
export const COSMETICS_KEY = 'g01-pretty-please-cosmetics'

// Cosmetics never touch rules, timers, or hearts. Deny ink is not in this list:
// the deny stamp stays red. Other inks color the approve stamp only.
export const BOOTH_ITEMS = [
  { id: 'ink-green', slot: 'ink', name: 'Goof Green', price: 0, color: 0x22c55e },
  { id: 'ink-gold', slot: 'ink', name: 'Sunny Gold', price: 25, color: 0xffb703 },
  { id: 'ink-blue', slot: 'ink', name: 'Booth Blue', price: 45, color: 0x3d7eff },
  { id: 'ink-purple', slot: 'ink', name: 'Grape', price: 75, color: 0x7b61ff },
  { id: 'ink-teal', slot: 'ink', name: 'Lagoon', price: 100, color: 0x14c8b8 },
  { id: 'ink-pink', slot: 'ink', name: 'Bubblegum', price: 140, color: 0xff8ec7 },
  { id: 'shape-round', slot: 'shape', name: 'Round', price: 0, shape: 'round' },
  { id: 'shape-star', slot: 'shape', name: 'Star', price: 30, shape: 'star' },
  { id: 'shape-heart', slot: 'shape', name: 'Heart', price: 60, shape: 'heart' },
  { id: 'shape-paw', slot: 'shape', name: 'Cat Paw', price: 90, shape: 'paw' },
  { id: 'shape-diamond', slot: 'shape', name: 'Diamond', price: 120, shape: 'diamond' },
  { id: 'shape-burst', slot: 'shape', name: 'Burst', price: 150, shape: 'burst' },
  { id: 'poster-welcome', slot: 'poster', name: 'Welcome', price: 0 },
  { id: 'poster-bananaria', slot: 'poster', name: 'Bananaria', price: 20 },
  { id: 'poster-sockland', slot: 'poster', name: 'Sockland', price: 40 },
  { id: 'poster-pickleville', slot: 'poster', name: 'Pickleville', price: 65 },
  { id: 'poster-jelly', slot: 'poster', name: 'Jelly Bay', price: 95 },
  { id: 'poster-wobble', slot: 'poster', name: 'Wobble Isles', price: 130 },
]

const STARTER_LOOK = {
  owned: ['ink-green', 'shape-round', 'poster-welcome'],
  equipped: { ink: 'ink-green', shape: 'shape-round', poster: 'poster-welcome' },
}

export function shiftCoins(stats = {}) {
  const score = Number(stats.score)
  const safeScore = Number.isFinite(score) ? Math.max(0, score) : 0
  const aliens = Number(stats.aliens)
  const caught = Number.isFinite(aliens) ? Math.max(0, Math.floor(aliens)) : 0
  return Math.floor(safeScore / 100) + (stats.clean ? 5 : 0) + caught * 3
}

function boothState(state = {}) {
  return {
    coins: Math.max(0, Math.floor(Number(state.coins) || 0)),
    owned: Array.isArray(state.owned) ? state.owned.slice() : [],
    equipped: {
      ink: STARTER_LOOK.equipped.ink,
      shape: STARTER_LOOK.equipped.shape,
      poster: STARTER_LOOK.equipped.poster,
      ...(state.equipped || {}),
    },
  }
}

export function buyItem(id, state = {}) {
  const item = BOOTH_ITEMS.find((entry) => entry.id === id)
  const next = boothState(state)
  if (!item) return { ok: false, reason: 'missing', ...next }
  if (next.owned.includes(item.id)) return { ok: false, reason: 'owned', ...next }
  if (next.coins < item.price) return { ok: false, reason: 'coins', ...next }
  next.owned.push(item.id)
  next.equipped[item.slot] = item.id
  next.coins -= item.price
  return { ok: true, ...next }
}

export function equipItem(id, state = {}) {
  const item = BOOTH_ITEMS.find((entry) => entry.id === id)
  const next = boothState(state)
  if (!item || !next.owned.includes(item.id)) return { ok: false, reason: 'locked', ...next }
  next.equipped[item.slot] = item.id
  return { ok: true, ...next }
}

export function readCoins() {
  try {
    const n = Math.floor(Number(localStorage.getItem(COINS_KEY) || 0))
    return Number.isFinite(n) ? Math.max(0, n) : 0
  } catch {
    return 0
  }
}

export function writeCoins(n) {
  const coins = Math.max(0, Math.floor(Number(n) || 0))
  try {
    localStorage.setItem(COINS_KEY, String(coins))
  } catch {
    /* private mode */
  }
  return coins
}

export function addCoins(n) {
  return writeCoins(readCoins() + Math.max(0, Math.floor(Number(n) || 0)))
}

export function normalizeCosmetics(raw) {
  const known = new Map(BOOTH_ITEMS.map((item) => [item.id, item]))
  const owned = new Set(STARTER_LOOK.owned)
  if (Array.isArray(raw?.owned)) {
    for (const id of raw.owned) if (known.has(id)) owned.add(id)
  }
  const equipped = { ...STARTER_LOOK.equipped }
  for (const slot of ['ink', 'shape', 'poster']) {
    const id = raw?.equipped?.[slot]
    const item = known.get(id)
    if (item && item.slot === slot && owned.has(id)) equipped[slot] = id
  }
  return { owned: [...owned], equipped }
}

export function readCosmetics() {
  try {
    return normalizeCosmetics(JSON.parse(localStorage.getItem(COSMETICS_KEY) || 'null'))
  } catch {
    return normalizeCosmetics(null)
  }
}

export function writeCosmetics(state) {
  const next = normalizeCosmetics(state)
  try {
    localStorage.setItem(COSMETICS_KEY, JSON.stringify(next))
  } catch {
    /* private mode */
  }
  return next
}

export function equippedLook(cosmetics = readCosmetics()) {
  const ink = BOOTH_ITEMS.find((item) => item.id === cosmetics?.equipped?.ink)
  const shape = BOOTH_ITEMS.find((item) => item.id === cosmetics?.equipped?.shape)
  return {
    ink: ink?.id || STARTER_LOOK.equipped.ink,
    inkColor: ink?.color ?? 0x22c55e,
    shape: shape?.shape || 'round',
    poster: cosmetics?.equipped?.poster || STARTER_LOOK.equipped.poster,
  }
}

export function serialOf(name) {
  let h = 17
  for (const c of name) h = (h * 33 + c.charCodeAt(0)) % 9000
  return `GG-${1000 + h}`
}
