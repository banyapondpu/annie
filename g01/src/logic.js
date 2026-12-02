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
export const HAIR_COLORS = [0x2b2118, 0x6b3a2a, 0xe6b15a, 0x3e2f5b, 0x4a3728, 0xc47a3a]
export const BODY_COLORS = [0x3d7eff, 0x2ec4b6, 0xffb703, 0x7b61ff, 0x2a9d8f, 0xf4a261, 0x577590, 0x90be6d, 0x43aa8b, 0x5e60ce]
export const HAT_COLORS = [0x7b61ff, 0x2ec4b6, 0xffb703, 0x3d7eff, 0xf4a261, 0x90be6d, 0x577590, 0xff8ec7]
export const EYE_COLORS = [0x3d2b1f, 0x2e6bff, 0x2e8b57, 0x6c4ab6, 0x1f6f8b]
export const ACCENTS = [0xffe08a, 0xffffff, 0xbde0fe, 0xcdb4db, 0x95d5b2]

const HEADS = ['round', 'wide', 'tall']
const EYES = ['dot', 'big', 'sleepy', 'star', 'happy']
const MOUTHS = ['smile', 'open', 'teeth', 'cat', 'o', 'wavy']
const HATS = ['none', 'beanie', 'tophat', 'flower', 'prop', 'crown', 'beret', 'cap']
const HAIRS = ['none', 'bob', 'spikes', 'puff', 'bangs', 'bun']
const GLASSES = ['none', 'round', 'sun']
const EXTRAS = ['none', 'mustache', 'blush', 'both']
const BODY_STYLES = ['plain', 'dots', 'buttons', 'overalls']

export const PROBLEM_COPY = {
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
    head: pick(HEADS, rng),
    eye: pick(EYES, rng),
    eyeColor: pick(EYE_COLORS, rng),
    mouth: pick(MOUTHS, rng),
    hat: pick(HATS, rng),
    hatColor: pick(HAT_COLORS, rng),
    hair: pick(HAIRS, rng),
    hairColor: pick(HAIR_COLORS, rng),
    glasses: pick(GLASSES, rng),
    extra: pick(EXTRAS, rng),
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
    a.eye === b.eye &&
    a.eyeColor === b.eyeColor &&
    a.extra === b.extra &&
    a.head === b.head &&
    a.mouth === b.mouth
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

export function makeCleanPerson(rules, rng = Math.random) {
  const traits = randomTraits(rng)
  const name = fullName(rng)
  let country = pick(COUNTRIES, rng)
  if (rules.checkCountry) {
    const ok = COUNTRIES.filter((c) => c !== rules.bannedCountry)
    country = pick(ok, rng)
  }
  const purpose = rules.checkPurpose ? pick(rules.allowedPurposes, rng) : pick(PURPOSES, rng)
  const expiry = shiftDate(TODAY, 30 + Math.floor(rng() * 420))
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
  }
}

export function injectProblem(person, type, rules, rng = Math.random) {
  const next = {
    ...person,
    traits: { ...person.traits },
    photoTraits: { ...person.photoTraits },
    problem: type,
  }
  if (type === 'expiry') {
    const expiry = shiftDate(TODAY, -(12 + Math.floor(rng() * 520)))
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
    photo.glasses = photo.glasses === 'none' ? 'sun' : 'none'
    if (rng() < 0.5) photo.hair = pick(HAIRS.filter((h) => h !== photo.hair), rng)
    next.photoTraits = photo
  } else if (type === 'stamp') {
    next.hasStamp = false
  } else if (type === 'purpose') {
    const bad = PURPOSES.filter((p) => !rules.allowedPurposes.includes(p))
    next.purpose = pick(bad.length ? bad : PURPOSES, rng)
  }
  return next
}

export function buildTraveler(rules, rng = Math.random) {
  const clean = makeCleanPerson(rules, rng)
  if (rng() >= rules.badChance) return clean
  const type = pick(activeProblems(rules), rng)
  return injectProblem(clean, type, rules, rng)
}

export function problemsOf(person, rules) {
  const problems = []
  if (rules.checkExpiry && person.expired) problems.push('expiry')
  if (rules.checkName && person.docName !== person.name) problems.push('name')
  if (rules.checkCountry && person.country === rules.bannedCountry) problems.push('country')
  if (rules.checkPhoto && !traitsMatch(person.traits, person.photoTraits)) problems.push('photo')
  if (rules.checkStamp && !person.hasStamp) problems.push('stamp')
  if (rules.checkPurpose && !rules.allowedPurposes.includes(person.purpose)) problems.push('purpose')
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
    skin: 0xf6c7a1,
    body: 0x7b61ff,
    bodyStyle: 'dots',
    accent: 0xffe08a,
    head: 'round',
    eye: 'big',
    eyeColor: 0x2e6bff,
    mouth: 'smile',
    hat: 'prop',
    hatColor: 0xffb703,
    hair: 'puff',
    hairColor: 0x6b3a2a,
    glasses: 'round',
    extra: 'blush',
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
      hat: 'crown',
      hatColor: 0xffb703,
      body: 0x3d7eff,
      mouth: 'open',
      extra: 'mustache',
      hair: 'spikes',
      hairColor: 0x2b2118,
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
    hat: 'flower',
    hatColor: 0xff8ec7,
    hair: 'bun',
    hairColor: 0xe6b15a,
    body: 0x2ec4b6,
    bodyStyle: 'buttons',
    eye: 'star',
    glasses: 'none',
    extra: 'both',
    mouth: 'teeth',
    skin: 0xffe0cc,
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
      kicker: 'NEW RULE',
      title: 'Country ban',
      body: `Nobody from ${rules.bannedCountry}\ngets through today.`,
      button: 'GOT IT',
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

export function formatScore(n) {
  return Math.max(0, Math.floor(n) || 0).toLocaleString('en-US')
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

export function serialOf(name) {
  let h = 17
  for (const c of name) h = (h * 33 + c.charCodeAt(0)) % 9000
  return `GG-${1000 + h}`
}
