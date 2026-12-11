import test from 'node:test'
import assert from 'node:assert/strict'
import {
  TODAY,
  TODAY_LABEL,
  BOOTH_ITEMS,
  COINS_KEY,
  COSMETICS_KEY,
  addCoins,
  bumpDailyPlays,
  buyItem,
  compareDates,
  buildTraveler,
  decisionCorrect,
  disguiseAlien,
  injectProblem,
  introFor,
  makeCleanPerson,
  mulberry32,
  problemsOf,
  rulesForDay,
  commitStreak,
  dailyBestKey,
  dailySeed,
  dateStamp,
  formatStamp,
  gateInstallHint,
  nextStreak,
  openDaily,
  previousStamp,
  readCoins,
  readCosmetics,
  readDailyBest,
  shiftCoins,
  shiftReport,
  tutorialPerson,
  visibleStreak,
  writeCoins,
  writeCosmetics,
  writeDailyBest,
} from './logic.js'

test('today label is fixed and readable', () => {
  assert.equal(TODAY_LABEL, '02 DEC 2026')
})

test('rules arrive one day at a time', () => {
  const d1 = rulesForDay(1, 4)
  assert.equal(d1.checkExpiry, true)
  assert.equal(d1.checkName, false)
  assert.equal(d1.checkCountry, false)
  assert.equal(d1.checkPhoto, false)
  assert.equal(d1.checkStamp, false)
  assert.equal(d1.checkPurpose, false)
  assert.equal(rulesForDay(2, 4).checkName, true)
  assert.equal(rulesForDay(2, 4).checkAlien, false)
  assert.equal(rulesForDay(3, 4).checkCountry, true)
  assert.equal(rulesForDay(3, 4).checkAlien, true)
  assert.equal(rulesForDay(4, 4).checkPhoto, true)
  assert.equal(rulesForDay(5, 4).checkStamp, true)
  assert.equal(rulesForDay(6, 4).checkPurpose, true)
  assert.equal(rulesForDay(6, 4).allowedPurposes.length, 4)
  assert.deepEqual(rulesForDay(3, 9), rulesForDay(3, 9))
  assert.ok(d1.seconds > rulesForDay(8, 4).seconds)
})

test('a clean traveler passes every active rule', () => {
  for (let day = 1; day <= 8; day++) {
    const rules = rulesForDay(day, 3)
    for (let i = 0; i < 25; i++) {
      const person = makeCleanPerson(rules, mulberry32(day * 500 + i))
      assert.deepEqual(problemsOf(person, rules), [])
      assert.equal(decisionCorrect(person, rules, true), true)
      assert.equal(decisionCorrect(person, rules, false), false)
    }
  }
})

test('each injected problem is judged only when that rule is active', () => {
  const cases = [
    ['expiry', 1],
    ['name', 2],
    ['country', 3],
    ['photo', 4],
    ['stamp', 5],
    ['purpose', 6],
  ]
  for (const [type, day] of cases) {
    const rules = rulesForDay(day, 11)
    const earlier = rulesForDay(Math.max(1, day - 1), 11)
    for (let i = 0; i < 12; i++) {
      const rng = mulberry32(day * 80 + i + type.length)
      const person = injectProblem(makeCleanPerson(rules, rng), type, rules, mulberry32(i + 99))
      const problems = problemsOf(person, rules)
      assert.ok(problems.includes(type), `${type} missing on day ${day}: ${problems.join(',')}`)
      assert.equal(decisionCorrect(person, rules, false), true)
      assert.equal(decisionCorrect(person, rules, true), false)
      if (day > 1) {
        assert.equal(problemsOf(person, earlier).includes(type), false)
      }
    }
  }
})

test('generated travelers stay consistent with their problem tag', () => {
  for (let day = 1; day <= 8; day++) {
    const rules = rulesForDay(day, 21)
    for (let i = 0; i < 40; i++) {
      const person = buildTraveler(rules, mulberry32(day * 1000 + i))
      const problems = problemsOf(person, rules)
      if (person.problem) assert.ok(problems.includes(person.problem))
      else assert.equal(problems.length, 0)
    }
  }
})

test('tutorial teaches a valid traveler, then an expired one, then a valid one', () => {
  const rules = rulesForDay(1, 1)
  assert.deepEqual(problemsOf(tutorialPerson(0), rules), [])
  assert.deepEqual(problemsOf(tutorialPerson(1), rules), ['expiry'])
  assert.equal(tutorialPerson(1).expiryLabel < TODAY_LABEL || tutorialPerson(1).expired, true)
  assert.deepEqual(problemsOf(tutorialPerson(2), rules), [])
  assert.equal(tutorialPerson(0).name, tutorialPerson(0).docName)
})

test('disguised aliens are denied and stay hidden before day 3', () => {
  const early = rulesForDay(2, 3)
  const day = rulesForDay(3, 3)
  const human = makeCleanPerson(day, mulberry32(4))
  assert.equal(human.alien, false)
  assert.equal(problemsOf(human, day).includes('alien'), false)
  const alien = disguiseAlien(human, day, mulberry32(9))
  assert.equal(alien.alien, true)
  assert.ok(alien.tells.length >= 1 && alien.tells.length <= 2)
  assert.ok(problemsOf(alien, day).includes('alien'))
  assert.equal(decisionCorrect(alien, day, false), true)
  assert.equal(decisionCorrect(alien, day, true), false)
  assert.equal(problemsOf(alien, early).includes('alien'), false)
  assert.match(introFor(day).body, /anomalies/i)
})

test('shift report ranks a bust, a sharp eye, and a legend', () => {
  const bust = shiftReport({})
  assert.equal(bust.title, 'Rookie Clerk')
  assert.equal(bust.approved, false)
  assert.deepEqual(shiftReport({ score: 399, day: 1, bestCombo: 4, aliens: 0 }), {
    title: 'Rookie Clerk',
    approved: false,
    score: 399,
    day: 1,
    bestCombo: 4,
    aliens: 0,
  })
  assert.equal(shiftReport({ score: 400, day: 1 }).title, 'Rookie Clerk')
  assert.equal(shiftReport({ score: 400, day: 1 }).approved, true)
  assert.equal(shiftReport({ score: 80, day: 2 }).approved, true)
  assert.equal(shiftReport({ score: 80, bestCombo: 5 }).approved, true)

  const sharp = shiftReport({ score: 1199, day: 3, bestCombo: 9, aliens: 0 })
  assert.equal(sharp.title, 'Rookie Clerk')
  assert.equal(shiftReport({ score: 1200 }).title, 'Sharp Eye')
  assert.equal(shiftReport({ bestCombo: 10, score: 10 }).title, 'Sharp Eye')
  assert.equal(shiftReport({ aliens: 1, score: 10, day: 3 }).title, 'Sharp Eye')
  assert.equal(shiftReport({ day: 4, score: 10 }).title, 'Sharp Eye')
  assert.equal(shiftReport({ score: 1200 }).approved, true)

  assert.equal(shiftReport({ score: 2499, day: 6, bestCombo: 19 }).title, 'Sharp Eye')
  assert.equal(shiftReport({ score: 2500 }).title, 'Border Legend')
  assert.equal(shiftReport({ bestCombo: 20, score: 10 }).title, 'Border Legend')
  assert.equal(shiftReport({ day: 7, score: 10 }).title, 'Border Legend')
  assert.equal(shiftReport({ day: 8 }).approved, true)
  assert.equal(shiftReport({ score: -20, day: 0, bestCombo: -3, aliens: -1 }).title, 'Rookie Clerk')
})

test('one date always deals the same daily line', () => {
  const first = openDaily(20261209)
  const second = openDaily(20261209)
  const take = (run) =>
    Array.from({ length: 8 }, () => {
      const person = run.nextTraveler()
      return [person.name, person.country, person.purpose, person.expired, person.alien, person.hasStamp]
    })
  assert.equal(first.seed, second.seed)
  assert.equal(first.seed, dailySeed(20261209))
  assert.notEqual(dailySeed(20261209), dailySeed(20261210))
  assert.equal(first.rules.seconds, 30)
  assert.equal(first.rules.checkPhoto, true)
  assert.equal(first.rules.checkStamp, true)
  assert.equal(first.rules.checkPurpose, true)
  assert.equal(first.rules.checkAlien, true)
  assert.deepEqual(first.rules.bannedCountry, second.rules.bannedCountry)
  assert.deepEqual(first.rules.allowedPurposes, second.rules.allowedPurposes)
  assert.deepEqual(take(first), take(second))
  const other = openDaily(20270101)
  const otherLine = Array.from({ length: 8 }, () => other.nextTraveler().name)
  const sameLine = take(openDaily(20261209)).map((row) => row[0])
  assert.notDeepEqual(sameLine, otherLine)
})

test('a skipped day resets the streak to 1', () => {
  assert.equal(previousStamp(20261209), 20261208)
  assert.equal(previousStamp(20260301), 20260228)
  assert.equal(previousStamp(20240301), 20240229)
  assert.equal(formatStamp(20261209), '09 DEC 2026')
  assert.deepEqual(nextStreak(20261209, null), { last: 20261209, count: 1 })
  assert.deepEqual(nextStreak(20261209, { last: 20261208, count: 4 }), { last: 20261209, count: 5 })
  assert.deepEqual(nextStreak(20261209, { last: 20261209, count: 5 }), { last: 20261209, count: 5 })
  assert.deepEqual(nextStreak(20261209, { last: 20261207, count: 9 }), { last: 20261209, count: 1 })
  assert.deepEqual(nextStreak(20260301, { last: 20260228, count: 2 }), { last: 20260301, count: 3 })
  assert.equal(visibleStreak(20261209, { last: 20261208, count: 4 }), 4)
  assert.equal(visibleStreak(20261209, { last: 20261207, count: 9 }), 0)
  assert.equal(dailyBestKey(20261209), 'g01-pretty-please-daily-20261209')
})

test('daily best is stored under the date key', () => {
  const memory = new Map()
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem(key) {
        return memory.has(key) ? memory.get(key) : null
      },
      setItem(key, value) {
        memory.set(key, String(value))
      },
    },
  })
  assert.equal(readDailyBest(20261209), 0)
  assert.equal(writeDailyBest(20261209, 1850), 1850)
  assert.equal(writeDailyBest(20261209, 400), 1850)
  assert.equal(memory.get('g01-pretty-please-daily-20261209'), '1850')
  assert.equal(readDailyBest(20261210), 0)
  const shelf = {
    coins: 80,
    owned: ['ink-green', 'shape-round', 'poster-welcome'],
    equipped: { ink: 'ink-green', shape: 'shape-round', poster: 'poster-welcome' },
  }
  const poor = buyItem('shape-paw', shelf)
  assert.equal(poor.ok, false)
  assert.equal(poor.reason, 'coins')
  assert.equal(poor.coins, 80)
  assert.equal(shelf.coins, 80)
  const bought = buyItem('poster-sockland', shelf)
  assert.equal(bought.ok, true)
  assert.equal(bought.coins, 40)
  writeCoins(bought.coins)
  writeCosmetics(bought)
  assert.equal(readCoins(), 40)
  assert.equal(memory.get(COINS_KEY), '40')
  assert.equal(readCosmetics().equipped.poster, 'poster-sockland')
  assert.equal(JSON.parse(memory.get(COSMETICS_KEY)).equipped.poster, 'poster-sockland')
  assert.ok(readCosmetics().owned.includes('poster-sockland'))
  const again = buyItem('poster-sockland', { coins: readCoins(), ...readCosmetics() })
  assert.equal(again.ok, false)
  assert.equal(again.reason, 'owned')
  assert.equal(again.coins, 40)
  assert.equal(addCoins(shiftCoins({ score: 250, clean: true, aliens: 1 })), 50)
  assert.equal(readCoins(), 50)
  assert.deepEqual(commitStreak(20261208), { last: 20261208, count: 1 })
  assert.deepEqual(commitStreak(20261210), { last: 20261210, count: 1 })
  assert.equal(dateStamp(new Date(2026, 11, 9)), 20261209)
})

test('day one intro names the date', () => {
  const intro = introFor(rulesForDay(1, 1))
  assert.match(intro.body, /02 DEC 2026/)
  assert.match(intro.body, /LEFT/)
  assert.match(intro.body, /RIGHT/)
})

test('daily passports use that calendar day and campaign stays 02 DEC 2026', () => {
  assert.equal(TODAY_LABEL, '02 DEC 2026')
  const campaign = makeCleanPerson(rulesForDay(1, 2), mulberry32(3))
  assert.ok(compareDates(campaign.expiry, TODAY) > 0)
  const run = openDaily(20260715)
  assert.equal(run.todayLabel, '15 JUL 2026')
  let expired = 0
  let clean = 0
  for (let i = 0; i < 40; i++) {
    const person = run.nextTraveler()
    if (person.expired) {
      expired += 1
      assert.ok(compareDates(person.expiry, run.today) < 0, person.expiryLabel)
    } else {
      clean += 1
      assert.ok(compareDates(person.expiry, run.today) > 0, person.expiryLabel)
    }
  }
  assert.ok(expired > 0)
  assert.ok(clean > 0)
})

test('shift coins and booth purchases stay cosmetic', () => {
  assert.equal(shiftCoins({ score: 0, clean: false, aliens: 0 }), 0)
  assert.equal(shiftCoins({ score: 99 }), 0)
  assert.equal(shiftCoins({ score: 100 }), 1)
  assert.equal(shiftCoins({ score: 250, clean: true }), 7)
  assert.equal(shiftCoins({ score: 250, clean: true, aliens: 2 }), 13)
  assert.equal(shiftCoins({ score: 349, aliens: 1 }), 6)
  assert.equal(shiftCoins({ score: -40, aliens: -3 }), 0)
  assert.equal(shiftCoins({ score: 1850, clean: false, aliens: 4 }), 18 + 12)

  const paid = BOOTH_ITEMS.filter((item) => item.price > 0)
  assert.ok(BOOTH_ITEMS.length >= 15)
  assert.equal(new Set(BOOTH_ITEMS.map((item) => item.id)).size, BOOTH_ITEMS.length)
  for (const slot of ['ink', 'shape', 'poster']) {
    const items = BOOTH_ITEMS.filter((item) => item.slot === slot)
    assert.ok(items.length >= 4 && items.length <= 6)
    assert.equal(items.filter((item) => item.price === 0).length, 1)
  }
  for (const item of paid) assert.ok(item.price >= 20 && item.price <= 150)
  assert.equal(BOOTH_ITEMS.some((item) => item.color === 0xff2e2e), false)
  assert.deepEqual(
    BOOTH_ITEMS.filter((item) => item.slot === 'shape').map((item) => item.shape),
    ['round', 'star', 'heart', 'paw', 'diamond', 'burst'],
  )

  const state = {
    coins: 30,
    owned: ['ink-green', 'shape-round', 'poster-welcome'],
    equipped: { ink: 'ink-green', shape: 'shape-round', poster: 'poster-welcome' },
  }
  const poor = buyItem('shape-heart', state)
  assert.equal(poor.ok, false)
  assert.equal(poor.reason, 'coins')
  assert.equal(poor.coins, 30)
  assert.deepEqual(poor.owned, state.owned)
  const gold = buyItem('ink-gold', { ...state, coins: 100 })
  assert.equal(gold.ok, true)
  assert.equal(gold.coins, 75)
  assert.equal(gold.equipped.ink, 'ink-gold')
  assert.ok(gold.owned.includes('ink-gold'))
  const again = buyItem('ink-gold', gold)
  assert.equal(again.ok, false)
  assert.equal(again.reason, 'owned')
  assert.equal(again.coins, 75)
  assert.equal(state.coins, 30)
})

test('install hint waits for a second daily play and remembers dismissal', () => {
  assert.equal(gateInstallHint({ playCount: 1, dismissed: false, standalone: false }), false)
  assert.equal(gateInstallHint({ playCount: 2, dismissed: false, standalone: false }), true)
  assert.equal(gateInstallHint({ playCount: 5, dismissed: true, standalone: false }), false)
  assert.equal(gateInstallHint({ playCount: 5, dismissed: false, standalone: true }), false)
  assert.deepEqual(bumpDailyPlays(20261209, null), { playCount: 1, stored: '1:20261209' })
  assert.deepEqual(bumpDailyPlays(20261209, '1:20261209'), { playCount: 1, stored: '1:20261209' })
  assert.deepEqual(bumpDailyPlays(20261210, '1:20261209'), { playCount: 2, stored: '2:20261210' })
  assert.equal(gateInstallHint({ playCount: bumpDailyPlays(20261210, '1:20261209').playCount }), true)
})
