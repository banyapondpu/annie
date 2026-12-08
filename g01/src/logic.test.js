import test from 'node:test'
import assert from 'node:assert/strict'
import {
  TODAY_LABEL,
  buildTraveler,
  decisionCorrect,
  disguiseAlien,
  injectProblem,
  introFor,
  makeCleanPerson,
  mulberry32,
  problemsOf,
  rulesForDay,
  shiftReport,
  tutorialPerson,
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

test('day one intro names the date', () => {
  const intro = introFor(rulesForDay(1, 1))
  assert.match(intro.body, /02 DEC 2026/)
  assert.match(intro.body, /LEFT/)
  assert.match(intro.body, /RIGHT/)
})
