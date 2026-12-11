import Phaser from 'phaser'
import { drawHeart, makePortrait, mountPoster, paintBooth, paintCounter, paintStampShape, releaseTraveler, takeTraveler } from '../art.js'
import { createAudio } from '../audio.js'
import { createHaptics } from '../haptics.js'
import {
  PROBLEM_COPY,
  TODAY_LABEL,
  addCoins,
  stampParts,
  buildTraveler,
  decisionCorrect,
  equippedLook,
  openDaily,
  readDailyBest,
  writeDailyBest,
  introFor,
  problemsOf,
  readBest,
  rulePills,
  rulesForDay,
  serialOf,
  shiftCoins,
  tutorialPerson,
  writeBest,
  formatScore,
} from '../logic.js'
import { COL, FONT, text } from '../ui.js'

const CARD_X = 360
const CARD_Y = 988
const ACTOR_X = 400
const ACTOR_Y = 404

const GOOD_IN = ['WELCOME!', 'COME IN!', 'YAY!']
const GOOD_OUT = ['CAUGHT!', 'NOPE!', 'BUSTED!']

function pickLine(list) {
  return list[Math.floor(Math.random() * list.length)]
}

// Correct-stamp points are `100 + (streak - 1) * 25`, then multiplied by the
// combo tier: x5 ×1.5, x10 ×2, x20 ×3. The highest tier holds until a mistake.
function tierMult(combo) {
  if (combo >= 20) return 3
  if (combo >= 10) return 2
  if (combo >= 5) return 1.5
  return 1
}

const TIERS = {
  5: { label: 'NICE!', tint: 0xffb703, rank: 1 },
  10: { label: 'SHARP EYE!', tint: 0x3d7eff, rank: 2 },
  20: { label: 'LEGEND!', tint: 0x7b61ff, rank: 3 },
}

function ruleMissCopy(person, problems, approve) {
  if (person?.alien && approve) return PROBLEM_COPY.alien
  const id = problems[0]
  if (id && PROBLEM_COPY[id]) return PROBLEM_COPY[id]
  return approve ? 'Should have denied' : 'They were fine!'
}

function mixCss(from, to, t) {
  const k = Math.max(0, Math.min(1, t))
  const channel = (shift) => {
    const a = (from >> shift) & 255
    const b = (to >> shift) & 255
    return Math.round(a + (b - a) * k)
  }
  const r = channel(16)
  const g = channel(8)
  const b = channel(0)
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`
}

export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play')
  }

  create(data = {}) {
    this.daily = !!data.daily
    this.dailyStamp = data.stamp || 0
    this.dailyLabel = data.dailyLabel || ''
    this.streak = data.streak || 0
    this.score = 0
    this.best = this.daily ? readDailyBest(this.dailyStamp) : readBest()
    this.hearts = 3
    this.combo = 0
    this.bestCombo = 0
    this.aliensCaught = 0
    this.day = 1
    this.dailyRun = this.daily ? openDaily(this.dailyStamp) : null
    this.runSeed = this.daily ? this.dailyRun.seed : 1 + Math.floor(Math.random() * 999983)
    this.mode = 'boot'
    this.card = null
    this.person = null
    this.dragId = null
    this.tutorialStep = null
    this.tutorialExpect = null
    this.didPeek = false
    this.hintsLeft = 1
    this.mistakesThisDay = 0
    this.dayEnding = false
    this.look = equippedLook()
    this.runCoins = 0
    this.shiftAliens = 0
    this.shiftStartScore = 0
    this.shiftPaid = false
    this.toast = null
    this.skipHeart = null
    this.pausedFrom = null
    this.frozenTweens = null
    this.hitDone = null
    this.hitLeft = 0
    this.hitTimer = 0
    this.countTimer = 0
    this.rules = this.daily ? this.dailyRun.rules : rulesForDay(1, this.runSeed)
    this.timeLeft = this.rules.seconds
    this.audio = this.registry.get('audio') || createAudio()
    this.registry.set('audio', this.audio)
    this.haptics = this.registry.get('haptics') || createHaptics()
    this.registry.set('haptics', this.haptics)

    if (!this.textures.exists('spark')) {
      const g = this.make.graphics({ add: false })
      g.fillStyle(0xffffff, 1)
      g.fillCircle(8, 8, 8)
      g.generateTexture('spark', 16, 16)
      g.destroy()
    }

    const bg = this.add.graphics().setDepth(0)
    paintBooth(bg)
    const counter = this.add.graphics().setDepth(4)
    paintCounter(counter)
    this.buildDressing()
    this.buildHud()
    this.buildFooter()
    this.buildEmitters()

    this.input.on('pointerdown', (p) => this.onDown(p))
    this.input.on('pointermove', (p) => this.onMove(p))
    this.input.on('pointerup', (p) => this.onUp(p))
    if (this.input.keyboard) {
      this.input.keyboard.addCapture([
        Phaser.Input.Keyboard.KeyCodes.LEFT,
        Phaser.Input.Keyboard.KeyCodes.RIGHT,
        Phaser.Input.Keyboard.KeyCodes.SPACE,
      ])
      this.input.keyboard.on('keydown', (event) => {
        if (event.repeat) return
        if (this.mode === 'paused' && (event.code === 'Space' || event.code === 'Enter')) {
          this.beginCountdown()
          return
        }
        if (this.mode === 'countdown' || this.mode === 'paused') return
        if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') this.tryDecide(false)
        if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') this.tryDecide(true)
      })
    }

    this.attachPauseWatch()
    this.events.once('shutdown', () => {
      this.detachPauseWatch()
      this.clearFeelTimers()
      this.tweens.killAll()
      this.actor?.stopIdle()
    })
    this.beginDay()
  }

  buildDressing() {
    text(this, 360, 193, 'GOOF GATE', 20, COL.creamCss).setDepth(5)

    this.calendar = this.add.container(630, 360).setDepth(2)
    const cal = this.add.graphics()
    cal.fillStyle(COL.ink, 1)
    cal.fillRoundedRect(-54, -74, 108, 148, 14)
    cal.fillStyle(0xffffff, 1)
    cal.fillRoundedRect(-48, -68, 96, 136, 12)
    cal.fillStyle(COL.navy, 1)
    cal.fillRect(-48, -68, 96, 36)
    this.calendar.add(cal)
    this.calendar.add(text(this, 0, -50, 'TODAY', 16, COL.creamCss))
    const booth = this.daily ? stampParts(this.dailyStamp) : { d: 2, m: 12 }
    const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC']
    this.calendar.add(text(this, 0, -4, String(booth.d).padStart(2, '0'), 42, COL.inkCss))
    this.calendar.add(text(this, 0, 36, months[booth.m - 1], 22, COL.navyCss))

    this.poster = null
    this.cosmeticPoster = null
    this.inkPad = this.add.graphics().setDepth(5)
    this.paintInkPad()
  }

  paintInkPad() {
    this.inkPad.clear()
    this.inkPad.fillStyle(this.look.inkColor, 1)
    this.inkPad.fillRoundedRect(34, 606, 42, 24, 6)
  }

  layoutPoster() {
    if (this.poster) this.poster.destroy(true)
    if (this.cosmeticPoster) this.cosmeticPoster.destroy(true)
    this.poster = null
    this.cosmeticPoster = null
    if (this.rules.checkCountry) {
      const root = this.add.container(112, 310).setDepth(2)
      const g = this.add.graphics()
      g.fillStyle(COL.red, 1)
      g.fillRoundedRect(-74, -86, 148, 176, 16)
      root.add(g)
      root.add(text(this, 0, -48, 'BANNED', 22, COL.creamCss))
      root.add(text(this, 0, 18, this.rules.bannedCountry, 20, COL.creamCss, { wrap: 128 }))
      this.poster = root
      this.cosmeticPoster = this.wallPoster(258, 300, 0.72)
      return
    }
    this.poster = this.wallPoster(112, 310, 1)
  }

  wallPoster(x, y, scale) {
    const root = this.add.container(x, y).setDepth(2).setScale(scale)
    root.add(mountPoster(this, this.look.poster))
    return root
  }

  buildHud() {
    const panel = this.add.graphics().setDepth(8)
    panel.fillStyle(COL.cream, 0.96)
    panel.fillRoundedRect(12, 10, 696, 96, 24)
    panel.lineStyle(3, COL.navy, 1)
    panel.strokeRoundedRect(12, 10, 696, 96, 24)

    const mute = this.makeIconButton(46, 58)
    this.muteBtn = mute.btn
    this.muteG = mute.g
    this.drawMute()

    const pause = this.makeIconButton(98, 58)
    this.pauseBtn = pause.btn
    this.pauseG = pause.g
    this.drawPause()

    const buzz = this.makeIconButton(150, 58)
    this.hapticsBtn = buzz.btn
    this.hapticsG = buzz.g
    this.drawHaptics()

    this.dayText = text(this, 186, 40, 'DAY 1', 24, COL.inkCss, { originX: 0 }).setDepth(10)
    this.heartG = this.add.graphics().setDepth(10)
    this.todayText = text(this, 186, 78, `TODAY  ${this.daily ? this.dailyLabel : TODAY_LABEL}`, 16, COL.navyCss, {
      originX: 0,
      weight: '500',
    }).setDepth(10)
    this.timerText = text(this, 688, 40, '0:36', 32, COL.inkCss, { originX: 1 }).setDepth(10)
    this.scoreText = text(this, 688, 78, '0', 26, COL.inkCss, { originX: 1 }).setDepth(10)
    this.comboText = text(this, 430, 78, '', 20, '#E09A00', { originX: 1 }).setDepth(10)
    this.drawHearts(false)
  }

  buildFooter() {
    this.denyLegend = text(this, 36, 1248, '← DENY', 26, COL.redCss, { originX: 0 }).setDepth(12)
    this.approveLegend = text(this, 684, 1248, 'APPROVE →', 26, COL.greenCss, { originX: 1 }).setDepth(12)
    this.coachText = text(this, 360, 1242, '', 24, COL.inkCss, {
      wrap: 640,
      stroke: COL.creamCss,
      strokeWidth: 6,
    }).setDepth(12)

    this.hintBtn = this.add.container(360, 1248).setDepth(13)
    const hintBg = this.add.graphics()
    hintBg.fillStyle(COL.gold, 1)
    hintBg.fillRoundedRect(-70, -24, 140, 48, 24)
    hintBg.lineStyle(3, COL.ink, 1)
    hintBg.strokeRoundedRect(-70, -24, 140, 48, 24)
    this.hintLabel = text(this, 0, 0, 'HINT', 22, COL.inkCss)
    this.hintBtn.add([hintBg, this.hintLabel])
    this.hintBtn.setVisible(false)
  }

  buildEmitters() {
    this.confetti = this.add
      .particles(0, 0, 'spark', {
        speed: { min: 160, max: 460 },
        angle: { min: 200, max: 340 },
        scale: { start: 1.05, end: 0 },
        lifespan: 700,
        gravityY: 620,
        tint: [0x22c55e, 0xffb703, 0x3d7eff, 0x7b61ff, 0x2ec4b6],
        emitting: false,
      })
      .setDepth(20)
    this.redBits = this.add
      .particles(0, 0, 'spark', {
        speed: { min: 80, max: 320 },
        angle: { min: 0, max: 360 },
        scale: { start: 1.1, end: 0 },
        lifespan: 520,
        gravityY: 280,
        tint: COL.red,
        emitting: false,
      })
      .setDepth(20)
    // One emitter for ink dust, combo-tier bursts, and heart crumbs.
    // Tint is set before each explode. Never create another emitter per stamp.
    this.fx = this.add
      .particles(0, 0, 'spark', {
        speed: { min: 80, max: 280 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.9, end: 0 },
        lifespan: { min: 280, max: 520 },
        gravityY: 60,
        emitting: false,
      })
      .setDepth(35)
    this.edgeDeny = this.makeEdgeGlow(0, COL.red)
    this.edgeApprove = this.makeEdgeGlow(1, COL.green)
    this.dangerFlash = this.add.rectangle(360, 640, 720, 1280, COL.red, 0).setDepth(25)
  }

  beginDay() {
    this.dayEnding = false
    this.shiftPaid = false
    this.shiftAliens = 0
    this.shiftStartScore = this.score
    this.rules = this.daily ? this.dailyRun.rules : rulesForDay(this.day, this.runSeed)
    this.timeLeft = this.rules.seconds
    this.mistakesThisDay = 0
    this.hintsLeft = this.daily ? 0 : 1
    this.timerWarned = false
    this.tweens.killTweensOf(this.timerText)
    this.timerText.setScale(1)
    this.layoutPoster()
    this.layoutRules()
    this.refreshHud()
    if (this.daily) {
      this.startShift()
      return
    }
    const intro = introFor(this.rules)
    this.showModal(intro, () => {
      if (this.day === 1) this.startTutorial()
      else this.startShift()
    })
  }

  nextPerson() {
    if (this.daily) return this.dailyRun.nextTraveler()
    return buildTraveler(this.rules, Math.random)
  }

  layoutRules() {
    if (this.ruleRoot) this.ruleRoot.destroy(true)
    this.ruleRoot = this.add.container(20, 118).setDepth(9)
    const pills = rulePills(this.rules)
    let x = 0
    let y = 0
    const maxW = 680
    const gap = 8
    for (const pill of pills) {
      const label = text(this, 0, 0, pill.text, 16, pill.hot ? COL.creamCss : pill.alien ? '#128A4A' : COL.navyCss, {
        originX: 0,
        originY: 0.5,
      })
      const w = label.width + 22
      if (x > 0 && x + w > maxW) {
        x = 0
        y += 36
      }
      const bg = this.add.graphics()
      bg.fillStyle(pill.hot ? COL.red : COL.cream, 1)
      bg.fillRoundedRect(x, y, w, 30, 15)
      if (!pill.hot) {
        bg.lineStyle(2, pill.alien ? 0x1fa85a : COL.navy, 1)
        bg.strokeRoundedRect(x, y, w, 30, 15)
      }
      label.setPosition(x + 11, y + 15)
      this.ruleRoot.add([bg, label])
      x += w + gap
    }
  }

  startTutorial() {
    this.tutorialStep = 0
    this.mode = 'tutorial'
    this.spawn(tutorialPerson(0))
    this.applyCoach()
  }

  startShift() {
    this.tutorialStep = null
    this.tutorialExpect = true
    this.mode = 'play'
    this.setLegend()
    this.spawn(this.nextPerson())
  }

  applyCoach() {
    this.hintBtn.setVisible(false)
    this.denyLegend.setVisible(false)
    this.approveLegend.setVisible(false)
    this.coachText.setVisible(true).setColor(COL.inkCss)
    if (this.pulse) {
      this.pulse.destroy()
      this.pulse = null
    }
    if (this.tutorialStep === 0) {
      this.tutorialExpect = true
      this.coachText.setText('Looks good! Swipe RIGHT to approve')
    } else if (this.tutorialStep === 1) {
      this.tutorialExpect = false
      this.coachText.setText('Expired date! Swipe LEFT to deny')
      this.pulseRect('expiry', COL.red, 8)
    } else {
      this.tutorialExpect = null
      this.didPeek = false
      this.coachText.setText('Tap any field for a closer look')
    }
  }

  setLegend() {
    this.coachText.setVisible(false)
    this.denyLegend.setVisible(true)
    this.approveLegend.setVisible(true)
    this.hintBtn.setVisible(!this.daily)
    this.refreshHint()
  }

  spawn(person) {
    this.clearCard()
    this.dismissTraveler(true)
    if (this.bigStamp) {
      this.bigStamp.destroy()
      this.bigStamp = null
    }
    this.person = person
    this.flags = new Set()
    this.fieldRects = {}
    const card = this.add.container(CARD_X, CARD_Y).setDepth(6)
    this.card = card

    const actor = takeTraveler(this, person, ACTOR_X, ACTOR_Y + 230, 1.08)
    actor.root.setDepth(3)
    if (!actor.maskGraphics) {
      const windowMask = this.make.graphics({ add: false })
      windowMask.fillStyle(0xffffff, 1)
      windowMask.fillRect(48, 208, 624, 360)
      actor.root.setMask(windowMask.createGeometryMask())
      actor.maskGraphics = windowMask
    }
    this.actor = actor
    this.tweens.add({
      targets: actor.root,
      y: ACTOR_Y,
      duration: 780,
      ease: 'Sine.easeOut',
      onComplete: () => {
        if (this.actor === actor) actor.startIdle()
      },
    })

    this.buildPassport(person)

    this.washBad = this.add.rectangle(0, 10, 620, 400, COL.red, 1).setAlpha(0)
    this.washGood = this.add.rectangle(0, 10, 620, 400, COL.green, 1).setAlpha(0)
    card.add([this.washBad, this.washGood])

    this.markG = this.add.graphics()
    card.add(this.markG)

    this.stampNo = this.makeStamp('DENIED', COL.red, 'round')
    this.stampYes = this.makeStamp('APPROVED', this.look.inkColor, this.look.shape)
    card.add([this.stampNo, this.stampYes])
  }

  buildPassport(person) {
    const g = this.add.graphics()
    g.fillStyle(COL.ink, 0.14)
    g.fillRoundedRect(-300, -178, 616, 392, 28)
    g.fillStyle(COL.ink, 1)
    g.fillRoundedRect(-314, -192, 628, 404, 30)
    g.fillStyle(COL.cream, 1)
    g.fillRoundedRect(-308, -186, 616, 392, 26)
    g.fillStyle(COL.navy, 1)
    g.fillRoundedRect(-308, -186, 616, 64, { tl: 26, tr: 26, bl: 0, br: 0 })

    const plates = {
      photo: { x: -286, y: -108, w: 128, h: 150 },
      name: { x: -144, y: -108, w: 412, h: 70 },
      country: { x: -144, y: -30, w: 412, h: 68 },
      expiry: { x: -286, y: 48, w: 276, h: 70 },
      purpose: { x: 4, y: 48, w: 264, h: 70 },
      stamp: { x: -286, y: 126, w: 554, h: 68 },
    }
    this.fieldRects = plates
    for (const id of ['name', 'country', 'expiry', 'purpose', 'stamp']) {
      const r = plates[id]
      g.fillStyle(COL.plate, 1)
      g.fillRoundedRect(r.x, r.y, r.w, r.h, 16)
    }

    const portrait = makePortrait(this, person.photoTraits, plates.photo.w, plates.photo.h, person.tells || [])
    portrait.setPosition(plates.photo.x, plates.photo.y)
    this.card.add([g, portrait])

    const border = this.add.graphics()
    border.lineStyle(6, COL.ink, 1)
    border.strokeRoundedRect(plates.photo.x, plates.photo.y, plates.photo.w, plates.photo.h, 12)
    this.card.add(border)

    const addLabel = (x, y, value) => {
      this.card.add(text(this, x, y, value, 14, COL.mutedCss, { originX: 0, originY: 0.5, weight: '500' }))
    }
    const addValue = (x, y, value, size = 28) => {
      this.card.add(text(this, x, y, value, size, COL.inkCss, { originX: 0, originY: 0.5 }))
    }

    this.card.add(text(this, -286, -154, 'PASSPORT', 26, COL.creamCss, { originX: 0 }))
    this.card.add(text(this, 286, -154, serialOf(person.name), 16, '#FFE08A', { originX: 1, weight: '500' }))

    addLabel(-128, -90, 'NAME')
    addValue(-128, -64, person.docName, person.docName.length > 14 ? 20 : 24)
    addLabel(-128, -12, 'COUNTRY')
    addValue(-128, 12, person.country, 24)
    addLabel(-270, 64, 'EXPIRES')
    addValue(-270, 92, person.expiryLabel, 22)
    addLabel(20, 64, 'PURPOSE')
    addValue(20, 92, person.purpose, 22)
    addLabel(-270, 142, 'ENTRY STAMP')

    if (person.hasStamp) {
      const stamp = this.add.graphics()
      stamp.lineStyle(4, COL.navy, 1)
      stamp.strokeCircle(20, 164, 20)
      stamp.lineStyle(2, COL.navy, 1)
      stamp.strokeCircle(20, 164, 14)
      const ink = text(this, 20, 164, 'IN', 14, COL.navyCss)
      ink.setAngle(-14)
      this.card.add([stamp, ink])
    } else {
      this.card.add(text(this, 20, 164, 'blank', 22, COL.mutedCss, { weight: '500' }))
    }
  }

  makeStamp(label, fill, shape) {
    const root = this.add.container(0, -20)
    const g = this.add.graphics()
    paintStampShape(g, shape, fill, 118)
    const fancy = shape && shape !== 'round'
    const labelText = text(
      this,
      0,
      fancy ? 16 : 0,
      label,
      fancy ? 26 : 34,
      COL.creamCss,
      fancy ? { stroke: COL.inkCss, strokeWidth: 7 } : {},
    )
    const limit = fancy ? 124 : 168
    if (labelText.width > limit) labelText.setScale(limit / labelText.width)
    root.add([g, labelText])
    root.setAngle(-14)
    root.setAlpha(0)
    return root
  }

  slamStamp(approve) {
    if (this.bigStamp) this.bigStamp.destroy(true)
    const fill = approve ? this.look.inkColor : COL.red
    const shape = approve ? this.look.shape : 'round'
    const stamp = this.makeStamp(approve ? 'APPROVED' : 'DENIED', fill, shape)
    stamp.setPosition(360, 960)
    stamp.setDepth(32)
    stamp.setAlpha(1)
    stamp.setScale(1.3)
    stamp.setAngle(-22)
    this.bigStamp = stamp
    this.burstInk(stamp.x, stamp.y, fill)
    this.tweens.add({
      targets: stamp,
      scale: 1,
      angle: -12,
      duration: 130,
      ease: 'Cubic.easeOut',
    })
    this.tweens.add({
      targets: stamp,
      alpha: 0,
      delay: 680,
      duration: 160,
      onComplete: () => stamp.destroy(),
    })
  }

  makeEdgeGlow(originX, color) {
    const root = this.add.container(originX === 0 ? 0 : 720, 0).setDepth(15).setAlpha(0)
    const bands = [0.55, 0.28, 0.12, 0.04]
    bands.forEach((alpha, i) => {
      const band = this.add.rectangle(0, 0, 34, 1280, color, alpha).setOrigin(originX, 0)
      band.x = originX === 0 ? i * 34 : -i * 34
      root.add(band)
    })
    return root
  }

  burstInk(x, y, color) {
    this.fx.setParticleTint(color)
    this.fx.explode(16, x, y)
  }

  dismissTraveler(immediate = false) {
    const actor = this.actor
    if (!actor) return
    this.actor = null
    if (immediate) releaseTraveler(actor)
  }

  exitTraveler(approve, correct) {
    const actor = this.actor
    if (!actor) return
    this.actor = null
    actor.stopIdle()
    const mood = approve ? (correct ? 'happy' : 'smug') : correct ? 'sad' : 'hurt'
    actor.showMood(mood)
    if (this.person?.alien) actor.revealAlien()
    const dir = approve ? 1 : -1
    this.tweens.add({
      targets: actor.root,
      y: actor.root.y - (approve ? 18 : 0),
      duration: 160,
      ease: 'Quad.easeOut',
      yoyo: true,
      onComplete: () => {
        if (!actor.root.scene) return
        this.tweens.add({
          targets: actor.root,
          x: actor.root.x + dir * 620,
          y: actor.root.y + (approve ? -24 : 36),
          angle: approve ? 0 : dir * -4,
          delay: 220,
          duration: 480,
          ease: 'Cubic.easeIn',
          onComplete: () => releaseTraveler(actor),
        })
      },
    })
  }

  clearCard() {
    if (!this.card) return
    const kids = this.card.getAll()
    this.tweens.killTweensOf(this.card)
    this.tweens.killTweensOf(kids)
    this.card.destroy(true)
    this.card = null
    this.pulse = null
    this.markG = null
  }

  refreshHud() {
    this.dayText.setText(this.daily ? 'DAILY' : `DAY ${this.day}`)
    this.scoreText.setText(formatScore(this.score))
    this.scoreText.setColor(this.score > this.best ? '#E09A00' : COL.inkCss)
    this.comboText.setText(this.combo >= 2 ? `x${this.combo}` : '')
    if (this.combo >= 5) {
      const shifts = ['#FF7A1A', '#FF4D8D', '#7B61FF', '#22C55E']
      this.comboText.setColor(shifts[Math.floor(this.combo / 5 - 1) % shifts.length])
    } else {
      this.comboText.setColor('#E09A00')
    }
    this.refreshTimer(true)
    this.drawHearts(false)
    this.refreshHint()
  }

  refreshHint() {
    this.hintLabel.setText(this.hintsLeft > 0 ? 'HINT' : 'USED')
    this.hintBtn.setAlpha(this.hintsLeft > 0 ? 1 : 0.45)
  }

  refreshTimer(force = false) {
    const sec = Math.max(0, Math.ceil(this.timeLeft))
    const label = `0:${String(sec).padStart(2, '0')}`
    if (force || this.timerText.text !== label) this.timerText.setText(label)
    const warn = this.mode === 'play' && sec <= 8
    this.timerText.setColor(warn ? COL.redCss : COL.inkCss)
    if (warn && !this.timerWarned) {
      this.timerWarned = true
      this.tweens.add({
        targets: this.timerText,
        scale: 1.14,
        duration: 260,
        yoyo: true,
        repeat: -1,
      })
    }
  }

  drawHearts(lostFlash) {
    this.heartG.clear()
    for (let i = 0; i < 3; i++) {
      if (i === this.skipHeart) continue
      const x = 360 + (i - 1) * 40
      const alive = i < this.hearts
      let color = alive ? COL.green : 0xd5d0c8
      if (lostFlash && i === this.hearts) color = COL.red
      drawHeart(this.heartG, x, 40, 17, color)
    }
  }

  drawMute() {
    const g = this.muteG
    g.clear()
    g.fillStyle(COL.navy, 1)
    g.fillCircle(0, 0, 22)
    g.fillStyle(COL.cream, 1)
    g.fillRoundedRect(-11, -4, 6, 8, 2)
    g.fillTriangle(-6, -5, -6, 5, 4, 8)
    g.fillTriangle(-6, -5, 4, 8, 4, -8)
    g.lineStyle(2.5, COL.cream, 1)
    if (this.audio.muted) {
      g.beginPath()
      g.moveTo(7, -7)
      g.lineTo(15, 7)
      g.moveTo(15, -7)
      g.lineTo(7, 7)
      g.strokePath()
    } else {
      g.beginPath()
      g.arc(5, 0, 6, -0.8, 0.8, false)
      g.strokePath()
      g.beginPath()
      g.arc(5, 0, 10, -0.7, 0.7, false)
      g.strokePath()
    }
  }

  makeIconButton(x, y) {
    const btn = this.add.container(x, y).setDepth(12)
    const g = this.add.graphics()
    const hit = this.add.circle(0, 0, 24, COL.navy, 0.001)
    btn.add([g, hit])
    return { btn, g }
  }

  drawPause() {
    const g = this.pauseG
    g.clear()
    g.fillStyle(COL.navy, 1)
    g.fillCircle(0, 0, 22)
    g.fillStyle(COL.cream, 1)
    g.fillRoundedRect(-8, -8, 5, 16, 2)
    g.fillRoundedRect(3, -8, 5, 16, 2)
  }

  drawHaptics() {
    const g = this.hapticsG
    g.clear()
    g.fillStyle(COL.navy, 1)
    g.fillCircle(0, 0, 22)
    g.fillStyle(COL.cream, 1)
    g.fillCircle(-5, 0, 3.5)
    if (this.haptics.enabled) {
      g.lineStyle(2.4, COL.cream, 1)
      g.beginPath()
      g.arc(-2, 0, 7, -1.05, 1.05, false)
      g.strokePath()
      g.beginPath()
      g.arc(-2, 0, 11.5, -0.95, 0.95, false)
      g.strokePath()
    } else {
      g.lineStyle(2.6, COL.cream, 1)
      g.beginPath()
      g.moveTo(1, -8)
      g.lineTo(12, 8)
      g.strokePath()
    }
  }

  update(_time, delta) {
    if (this.mode !== 'play') return
    const step = Math.min(delta, 100)
    this.timeLeft -= step / 1000
    if (this.timeLeft <= 0) {
      this.timeLeft = 0
      this.refreshTimer(true)
      this.finishDay()
      return
    }
    this.refreshTimer(false)
  }

  onDown(pointer) {
    if (this.dragId != null) return
    if (this.mode !== 'play' && this.mode !== 'tutorial' && this.mode !== 'resolve') return
    this.audio.resume()
    const hud = this.hitPause(pointer) || this.hitMute(pointer) || this.hitHaptics(pointer)
    if (!hud && (this.mode === 'resolve' || !this.card)) return
    this.dragId = pointer.id
    this.downX = pointer.x
    this.downY = pointer.y
    this.moved = 0
    this.hudPress = hud
  }

  onMove(pointer) {
    if (this.hudPress) return
    if (this.dragId == null || pointer.id !== this.dragId || !this.card) return
    if (this.mode !== 'play' && this.mode !== 'tutorial') return
    const dx = pointer.x - this.downX
    const dy = pointer.y - this.downY
    this.moved = Math.max(this.moved, Math.hypot(dx, dy))
    if (this.moved < 8) return
    this.card.x = CARD_X + dx
    this.card.y = CARD_Y + dy * 0.1
    this.card.angle = Phaser.Math.Clamp(dx * 0.09, -16, 16)
    if (this.actor?.root) this.actor.root.angle = Phaser.Math.Clamp(dx * 0.035, -8, 8)
    const t = Phaser.Math.Clamp(dx / 150, -1, 1)
    this.washGood.setAlpha(Math.max(0, t) * 0.16)
    this.washBad.setAlpha(Math.max(0, -t) * 0.16)
    this.edgeApprove.setAlpha(Math.max(0, t))
    this.edgeDeny.setAlpha(Math.max(0, -t))
    this.stampYes.setAlpha(Math.max(0, t))
    this.stampNo.setAlpha(Math.max(0, -t))
    const yes = Math.max(0, t)
    const no = Math.max(0, -t)
    this.stampYes.setScale(Phaser.Math.Linear(1.2, 1, yes))
    this.stampNo.setScale(Phaser.Math.Linear(1.2, 1, no))
  }

  onUp(pointer) {
    if (this.dragId == null || pointer.id !== this.dragId) return
    this.dragId = null
    const dx = pointer.x - this.downX
    const dy = pointer.y - this.downY
    const dist = Math.hypot(dx, dy)
    const hudPress = this.hudPress
    this.hudPress = false

    if (hudPress || dist < 18) {
      if (this.hitPause(pointer)) {
        this.enterPause()
        return
      }
      if (this.hitMute(pointer)) {
        this.toggleMute()
        if (this.mode !== 'resolve') this.springCard()
        return
      }
      if (this.hitHaptics(pointer)) {
        this.toggleHaptics()
        if (this.mode !== 'resolve') this.springCard()
        return
      }
      if (this.mode === 'resolve') return
      if (this.hitHint(pointer)) {
        this.useHint()
        this.springCard()
        return
      }
      const field = this.hitField(pointer)
      if (field) {
        this.openInspect(field)
        this.springCard()
        return
      }
      this.springCard()
      return
    }

    if (this.mode === 'resolve') return
    if (Math.abs(dx) > 100 && Math.abs(dx) > Math.abs(dy) * 1.15) {
      this.tryDecide(dx > 0)
      return
    }
    this.springCard()
  }

  hitMute(pointer) {
    return this.muteBtn.getBounds().contains(pointer.x, pointer.y)
  }

  hitPause(pointer) {
    return this.pauseBtn.getBounds().contains(pointer.x, pointer.y)
  }

  hitHaptics(pointer) {
    return this.hapticsBtn.getBounds().contains(pointer.x, pointer.y)
  }

  hitHint(pointer) {
    if (!this.hintBtn.visible || this.hintsLeft <= 0 || this.mode !== 'play') return false
    return this.hintBtn.getBounds().contains(pointer.x, pointer.y)
  }

  hitField(pointer) {
    if (!this.card || !this.fieldRects) return null
    const local = this.card.getWorldTransformMatrix().applyInverse(pointer.x, pointer.y, new Phaser.Math.Vector2())
    for (const id of ['stamp', 'purpose', 'expiry', 'country', 'name', 'photo']) {
      const r = this.fieldRects[id]
      if (!r) continue
      if (local.x >= r.x && local.x <= r.x + r.w && local.y >= r.y && local.y <= r.y + r.h) return id
    }
    return null
  }

  toggleMute() {
    this.audio.toggle()
    this.drawMute()
    if (!this.audio.muted) this.audio.tap()
  }

  toggleHaptics() {
    const enabled = this.haptics.toggle()
    this.drawHaptics()
    if (enabled) this.haptics.correct()
    if (!this.audio.muted) this.audio.tap()
  }

  clearDragGlow() {
    this.edgeApprove?.setAlpha(0)
    this.edgeDeny?.setAlpha(0)
  }

  springCard() {
    if (!this.card || this.mode === 'resolve') return
    this.tweens.killTweensOf(this.card)
    this.tweens.add({
      targets: this.card,
      x: CARD_X,
      y: CARD_Y,
      angle: 0,
      duration: 240,
      ease: 'Back.easeOut',
    })
    if (this.actor?.root) {
      this.tweens.add({
        targets: this.actor.root,
        angle: 0,
        duration: 240,
        ease: 'Back.easeOut',
      })
    }
    this.washGood?.setAlpha(0)
    this.washBad?.setAlpha(0)
    this.stampYes?.setAlpha(0)
    this.stampNo?.setAlpha(0)
    this.clearDragGlow()
  }

  tryDecide(approve) {
    if (this.mode !== 'play' && this.mode !== 'tutorial') return
    if (!this.card || !this.person) return
    if (this.tutorialStep !== null) {
      if (this.tutorialExpect == null) {
        this.nudge('Tap a field first')
        this.springCard()
        return
      }
      if (approve !== this.tutorialExpect) {
        this.nudge(this.tutorialExpect ? 'This one is fine — swipe RIGHT' : 'Not this one — swipe LEFT')
        this.springCard()
        return
      }
    }
    this.commit(approve)
  }

  nudge(message) {
    this.audio.nope()
    this.coachText.setText(message).setColor(COL.redCss)
    this.time.delayedCall(650, () => {
      if (this.tutorialStep !== null && this.mode === 'tutorial') this.applyCoach()
    })
  }

  commit(approve) {
    const person = this.person
    const problems = problemsOf(person, this.rules)
    const correct = decisionCorrect(person, this.rules, approve)
    this.mode = 'resolve'
    this.dragId = null
    this.hudPress = false
    this.washGood.setAlpha(0)
    this.washBad.setAlpha(0)
    this.clearDragGlow()
    if (this.actor?.root) this.actor.root.angle = 0
    this.exitTraveler(approve, correct)

    const stamp = approve ? this.stampYes : this.stampNo
    const other = approve ? this.stampNo : this.stampYes
    other.setAlpha(0)
    stamp.setAlpha(0)
    this.slamStamp(approve)
    if (correct) this.hitStop(60, () => this.flyCard(approve))
    else this.flyCard(approve, 280)

    if (problems.length) this.flashField(problems[0])

    if (correct) {
      this.combo += 1
      if (this.combo > this.bestCombo) this.bestCombo = this.combo
      const gain = Math.round((100 + (this.combo - 1) * 25) * tierMult(this.combo))
      this.score += gain
      if (this.score > this.best) {
        this.best = this.score
        writeBest(this.score)
      }
      this.haptics.stamp()
      this.haptics.correct()
      if (this.combo % 5 === 0) this.haptics.combo()
      this.spawnFloat(`+${gain}`, COL.greenCss)
      if (this.combo >= 5) this.floatCombo(this.combo)
      const tier = TIERS[this.combo]
      if (tier) this.showTierBanner(tier)
      if (approve) {
        this.audio.approve()
        this.confetti.explode(22, 360, 640)
      } else {
        this.audio.deny()
        this.redBits.explode(16, 360, 700)
        this.cameras.main.shake(90, 0.004)
      }
      const alienCaught = person.alien && !approve
      if (alienCaught) {
        this.aliensCaught += 1
        this.shiftAliens += 1
        this.score += 300
        this.audio.squeak()
        this.spawnFloat('+300', '#1FA85A')
      }
      const title = alienCaught ? 'GOTCHA!' : approve ? pickLine(GOOD_IN) : pickLine(GOOD_OUT)
      const sub = alienCaught ? 'Disguise popped!' : approve ? 'Have a nice stay' : PROBLEM_COPY[problems[0]] || 'Nice spot'
      this.showToast(title, sub, alienCaught ? 'alien' : approve ? 'good' : 'deny')
    } else {
      this.combo = 0
      this.hearts -= 1
      this.skipHeart = this.hearts
      this.mistakesThisDay += 1
      this.haptics.stamp()
      this.haptics.wrong()
      this.audio.wrong()
      this.cameras.main.shake(120, 0.008)
      this.flashScreen()
      this.redBits.explode(26, CARD_X, 640)
      const copy = ruleMissCopy(person, problems, approve)
      if (person.alien && approve) {
        this.audio.squeak()
        this.showToast('INVASION!', copy, 'alien', 1100, 36)
      } else {
        this.showToast('OOPS!', copy, 'bad', 1100, 36)
      }
    }
    this.refreshHud()
    if (!correct) this.popHeart(this.skipHeart)
  }

  flyCard(approve, delay = 0) {
    if (!this.sys?.isActive()) return
    if (!this.card) {
      this.afterResolve()
      return
    }
    this.tweens.add({
      targets: this.card,
      x: CARD_X + (approve ? 1080 : -1080),
      y: this.card.y - 40,
      angle: approve ? 22 : -22,
      delay,
      duration: 280,
      ease: 'Quint.easeIn',
      onComplete: () => {
        if (!this.sys?.isActive()) return
        this.clearCard()
        this.afterResolve()
      },
    })
  }

  popHeart(index) {
    const x = 360 + (index - 1) * 40
    const y = 40
    const root = this.add.container(x, y).setDepth(40)
    const halo = this.add.graphics()
    drawHeart(halo, 0, 0, 24, COL.cream)
    const heart = this.add.graphics()
    drawHeart(heart, 0, 0, 17, COL.red)
    root.add([halo, heart])
    this.tweens.add({
      targets: root,
      scale: 2.15,
      duration: 140,
      ease: 'Back.easeOut',
      onComplete: () => {
        if (!root.scene) return
        root.destroy(true)
        this.shatterHeart(x, y)
      },
    })
  }

  shatterHeart(x, y) {
    for (const side of [-1, 1]) {
      const shard = this.add.container(x, y).setDepth(40)
      const halo = this.add.graphics()
      drawHeart(halo, side * 3, 0, 16, COL.cream)
      const piece = this.add.graphics()
      drawHeart(piece, side * 3, 0, 12, COL.red)
      shard.add([halo, piece])
      this.tweens.add({
        targets: shard,
        x: x + side * 46,
        y: y + 42,
        angle: side * 55,
        scale: 0.35,
        alpha: 0,
        duration: 420,
        ease: 'Quad.easeIn',
        onComplete: () => shard.destroy(true),
      })
    }
    this.fx.setParticleTint(COL.red)
    this.fx.explode(8, x, y)
    this.time.delayedCall(460, () => {
      if (this.skipHeart == null || !this.sys?.isActive()) return
      this.skipHeart = null
      if (this.mode === 'over' || this.mode === 'boot') return
      this.drawHearts(false)
    })
  }

  showTierBanner(tier) {
    this.audio.tier(tier.rank)
    this.fx.setParticleTint(tier.tint)
    this.fx.explode(28, 360, 540)
    const ink = `#${tier.tint.toString(16).padStart(6, '0')}`
    const label = text(this, 360, 560, tier.label, tier.label.length > 8 ? 48 : 68, ink, {
      stroke: '#243056',
      strokeWidth: 10,
    }).setDepth(37)
    label.setScale(0.45)
    this.tweens.add({
      targets: label,
      scale: 1.12,
      duration: 220,
      ease: 'Back.easeOut',
      onComplete: () => {
        if (!label.scene) return
        this.tweens.add({ targets: label, scale: 1, duration: 140, ease: 'Quad.easeOut' })
      },
    })
    this.tweens.add({
      targets: label,
      alpha: 0,
      y: 500,
      delay: 720,
      duration: 280,
      onComplete: () => label.destroy(),
    })
  }

  floatCombo(n) {
    const to = n % 5 === 0 ? 0xff4d8d : 0x7b61ff
    const label = text(this, 360, 236, `x${n}`, 64, '#FFB703', {
      stroke: COL.creamCss,
      strokeWidth: 8,
    }).setDepth(36)
    label.setScale(0.82)
    this.tweens.add({
      targets: label,
      y: 118,
      scale: 1.16,
      duration: 740,
      ease: 'Cubic.easeOut',
      onUpdate: (tween) => label.setColor(mixCss(0xffb703, to, tween.progress)),
      onComplete: () => label.destroy(),
    })
    this.tweens.add({
      targets: label,
      alpha: 0,
      delay: 460,
      duration: 280,
    })
  }

  afterResolve() {
    if (this.hearts <= 0) {
      this.gameOver()
      return
    }
    if (this.tutorialStep === null && this.timeLeft <= 0) {
      this.finishDay()
      return
    }
    this.advance()
  }

  advance() {
    if (this.tutorialStep !== null) {
      this.tutorialStep += 1
      if (this.tutorialStep >= 3) {
        this.tutorialStep = null
        this.mode = 'play'
        this.setLegend()
        this.spawn(this.nextPerson())
        return
      }
      this.mode = 'tutorial'
      this.spawn(tutorialPerson(this.tutorialStep))
      this.applyCoach()
      return
    }
    this.mode = 'play'
    this.spawn(this.nextPerson())
  }

  flashField(id) {
    const r = this.fieldRects?.[id]
    if (!r || !this.markG) return
    this.markG.clear()
    this.markG.lineStyle(8, COL.red, 1)
    this.markG.strokeRoundedRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12, 18)
  }

  pulseRect(id, color, times) {
    if (this.pulse) this.pulse.destroy()
    const r = this.fieldRects?.[id]
    if (!r) return
    const g = this.add.graphics()
    g.lineStyle(8, color, 1)
    g.strokeRoundedRect(r.x - 6, r.y - 6, r.w + 12, r.h + 12, 18)
    this.card.add(g)
    this.pulse = g
    this.tweens.add({
      targets: g,
      alpha: 0.25,
      duration: 280,
      yoyo: true,
      repeat: times,
    })
  }

  flashScreen() {
    this.tweens.killTweensOf(this.dangerFlash)
    this.dangerFlash.setAlpha(0.38)
    this.tweens.add({
      targets: this.dangerFlash,
      alpha: 0,
      duration: 220,
    })
  }

  spawnFloat(str, color) {
    const t = text(this, 150, 240, str, 36, color, { stroke: COL.creamCss, strokeWidth: 6 }).setDepth(33)
    this.tweens.add({
      targets: t,
      y: 170,
      alpha: 0,
      duration: 720,
      onComplete: () => t.destroy(),
    })
  }

  showToast(title, sub, tone, hold = 640, subSize = 26) {
    this.hideToast()
    const titleColor = tone === 'good' ? COL.greenCss : tone === 'alien' ? '#1FA85A' : COL.redCss
    const subColor = tone === 'bad' || tone === 'deny' ? COL.redCss : tone === 'alien' ? '#1FA85A' : COL.inkCss
    const root = this.add.container(360, 700).setDepth(26).setScale(0.7)
    root.add(text(this, 0, 0, title, 48, titleColor, { stroke: COL.creamCss, strokeWidth: 8 }))
    root.add(
      text(this, 0, 58, sub, subSize, subColor, {
        stroke: COL.creamCss,
        strokeWidth: 8,
        wrap: 560,
      }),
    )
    this.toast = root
    this.tweens.add({ targets: root, scale: 1, duration: 200, ease: 'Back.easeOut' })
    this.tweens.add({
      targets: root,
      alpha: 0,
      delay: hold,
      duration: 220,
      onComplete: () => {
        if (this.toast === root) this.toast = null
        root.destroy(true)
      },
    })
  }

  hideToast() {
    if (!this.toast) return
    this.toast.destroy(true)
    this.toast = null
  }

  useHint() {
    if (this.mode !== 'play' || this.hintsLeft <= 0 || !this.person) return
    this.hintsLeft -= 1
    this.refreshHint()
    this.audio.tap()
    const problems = problemsOf(this.person, this.rules)
    if (!problems.length) {
      this.showToast('LOOKS CLEAN', 'I would approve', 'good')
      return
    }
    this.pulseRect(problems[0], COL.gold, 5)
    this.showToast('CHECK THIS', 'Something looks off', 'good')
  }

  openInspect(field) {
    if (this.mode !== 'play' && this.mode !== 'tutorial') return
    if (this.tutorialStep === 2) this.didPeek = true
    const returnMode = this.mode
    this.mode = 'inspect'
    this.audio.tap()
    const person = this.person
    const layer = this.add.container(0, 0).setDepth(40)
    const dim = this.add.rectangle(360, 640, 720, 1280, 0x14182b, 0.62)
    const panel = this.add.graphics()
    panel.fillStyle(COL.ink, 1)
    panel.fillRoundedRect(36, 150, 648, 980, 36)
    panel.fillStyle(COL.cream, 1)
    panel.fillRoundedRect(48, 162, 624, 956, 30)
    layer.add([dim, panel])

    const titles = {
      photo: 'Photo',
      name: 'Name',
      country: 'Country',
      expiry: 'Expires',
      purpose: 'Purpose',
      stamp: 'Entry stamp',
    }
    layer.add(text(this, 360, 214, titles[field] || 'Look', 40, COL.navyCss))

    if (field === 'photo') {
      const tells = person.tells || []
      const photo = makePortrait(this, person.photoTraits, 240, 280, tells)
      photo.setPosition(80, 280)
      const real = makePortrait(this, person.traits, 240, 280, tells.filter((tell) => tell !== 'glitch'))
      real.setPosition(400, 280)
      layer.add([photo, real])
      layer.add(text(this, 200, 590, 'PASSPORT', 22, COL.navyCss))
      layer.add(text(this, 520, 590, 'REAL FACE', 22, COL.navyCss))
      layer.add(text(this, 360, 660, 'Hat, hair, glasses, skin.', 24, COL.inkCss))
    } else if (field === 'name') {
      layer.add(text(this, 360, 420, person.docName, 48, COL.inkCss, { wrap: 560 }))
      layer.add(text(this, 360, 520, `Badge says  ${person.name}`, 28, COL.navyCss, { wrap: 560 }))
    } else if (field === 'country') {
      layer.add(text(this, 360, 420, person.country, 52, COL.inkCss, { wrap: 560 }))
      const note = this.rules.checkCountry
        ? `Banned today: ${this.rules.bannedCountry}`
        : 'No ban list today'
      layer.add(text(this, 360, 540, note, 28, this.rules.checkCountry ? COL.redCss : COL.navyCss, { wrap: 560 }))
    } else if (field === 'expiry') {
      layer.add(text(this, 360, 420, person.expiryLabel, 52, COL.inkCss))
      layer.add(text(this, 360, 520, `Today is  ${this.daily ? this.dailyLabel : TODAY_LABEL}`, 30, COL.navyCss))
    } else if (field === 'purpose') {
      layer.add(text(this, 360, 400, person.purpose, 52, COL.inkCss))
      const note = this.rules.checkPurpose
        ? `Allowed: ${this.rules.allowedPurposes.join(' · ')}`
        : 'Any purpose is fine today'
      layer.add(text(this, 360, 540, note, 26, COL.navyCss, { wrap: 540 }))
    } else if (field === 'stamp') {
      layer.add(text(this, 360, 420, person.hasStamp ? 'STAMPED' : 'BLANK', 64, COL.inkCss))
      const note = this.rules.checkStamp ? 'A blank stamp is a deny.' : 'Stamp not required today.'
      layer.add(text(this, 360, 530, note, 28, this.rules.checkStamp ? COL.redCss : COL.navyCss, { wrap: 520 }))
    }

    const flagged = this.flags.has(field)
    const flagLabel = text(this, 220, 860, flagged ? 'UNFLAG' : 'FLAG IT', 26, COL.inkCss)
    const flagBg = this.add.graphics()
    flagBg.fillStyle(COL.gold, 1)
    flagBg.fillRoundedRect(90, 820, 260, 80, 40)
    const closeBg = this.add.graphics()
    closeBg.fillStyle(COL.navy, 1)
    closeBg.fillRoundedRect(380, 820, 250, 80, 40)
    const closeLabel = text(this, 505, 860, 'CLOSE', 26, COL.creamCss)
    layer.add([flagBg, flagLabel, closeBg, closeLabel])
    layer.add(text(this, 360, 960, 'Flag it if it looks fishy', 22, COL.mutedCss, { weight: '500' }))

    let armed = false
    let done = false
    const down = (pointer) => {
      armed = pointer
    }
    const up = (pointer) => {
      if (!armed || done) return
      done = true
      this.input.off('pointerdown', down)
      this.input.off('pointerup', up)
      const flagHit = pointer.y > 800 && pointer.y < 920 && pointer.x < 370
      if (flagHit) {
        if (this.flags.has(field)) this.flags.delete(field)
        else this.flags.add(field)
        this.audio.tap()
        this.redrawFlags()
      }
      layer.destroy(true)
      this.mode = returnMode
      if (this.tutorialStep === 2 && this.didPeek) {
        this.tutorialExpect = true
        this.coachText.setText('Looks fine — swipe RIGHT').setColor(COL.inkCss)
      }
    }
    this.input.on('pointerdown', down)
    this.input.on('pointerup', up)
  }

  redrawFlags() {
    if (!this.markG) return
    this.markG.clear()
    this.markG.lineStyle(7, COL.gold, 1)
    for (const id of this.flags) {
      const r = this.fieldRects[id]
      if (!r) continue
      this.markG.strokeRoundedRect(r.x - 4, r.y - 4, r.w + 8, r.h + 8, 18)
    }
  }

  finishDay() {
    if (this.dayEnding || this.mode === 'over') return
    this.dayEnding = true
    this.mode = 'modal'
    this.dragId = null
    const clean = this.mistakesThisDay === 0
    const bonus = 200 + this.day * 40 + (clean ? 300 : 0)
    this.score += bonus
    if (this.score > this.best) {
      this.best = this.score
      if (!this.daily) writeBest(this.score)
    }
    const earned = this.awardShift()
    this.refreshHud()
    this.haptics.day()
    this.audio.day()
    this.clearCard()
    this.dismissTraveler(true)
    if (this.daily) {
      this.endRun()
      return
    }
    const slips = this.mistakesThisDay
    this.showModal(
      {
        kicker: clean ? 'CLEAN SHIFT' : `DAY ${this.day} DONE`,
        title: clean ? 'No slips!' : 'Shift complete',
        body: `Bonus +${bonus}\n+${earned} coins\nSlips: ${slips}\nThe line gets faster.`,
        button: 'NEXT DAY',
      },
      () => {
        this.day += 1
        this.beginDay()
      },
    )
  }

  gameOver() {
    if (this.mode === 'over') return
    this.mode = 'over'
    this.endRun()
  }

  awardShift() {
    if (this.shiftPaid) return 0
    this.shiftPaid = true
    const earned = shiftCoins({
      score: this.score - (this.shiftStartScore || 0),
      clean: this.mistakesThisDay === 0,
      aliens: this.shiftAliens || 0,
    })
    this.runCoins += earned
    addCoins(earned)
    return earned
  }

  endRun() {
    if (this.runEnded) return
    this.runEnded = true
    this.mode = 'over'
    this.awardShift()
    const payload = this.daily
      ? {
          score: this.score,
          best: writeDailyBest(this.dailyStamp, this.score),
          day: 1,
          bestCombo: this.bestCombo,
          aliens: this.aliensCaught,
          coins: this.runCoins,
          daily: true,
          dailyLabel: this.dailyLabel,
          streak: this.streak,
          stamp: this.dailyStamp,
        }
      : {
          score: this.score,
          best: writeBest(this.score),
          day: this.day,
          bestCombo: this.bestCombo,
          aliens: this.aliensCaught,
          coins: this.runCoins,
        }
    this.time.delayedCall(this.hearts <= 0 ? 650 : 280, () => {
      if (!this.sceneAlive()) return
      this.scene.start('over', payload)
    })
  }

  sceneAlive() {
    return !!this.sys?.isActive?.()
  }

  clearFeelTimers() {
    if (this.hitTimer) {
      clearTimeout(this.hitTimer)
      this.hitTimer = 0
    }
    if (this.countTimer) {
      clearTimeout(this.countTimer)
      this.countTimer = 0
    }
  }

  resetCardPose() {
    if (!this.card) return
    this.card.x = CARD_X
    this.card.y = CARD_Y
    this.card.angle = 0
    this.washGood?.setAlpha(0)
    this.washBad?.setAlpha(0)
    this.stampYes?.setAlpha(0)
    this.stampNo?.setAlpha(0)
    this.stampYes?.setScale(1)
    this.stampNo?.setScale(1)
    this.clearDragGlow()
    if (this.actor?.root) this.actor.root.angle = 0
  }

  freezeTweens() {
    if (this.frozenTweens) return
    const live = []
    for (const tween of this.tweens.getTweens()) {
      if (tween.isPlaying()) {
        tween.pause()
        live.push(tween)
      }
    }
    this.frozenTweens = live
  }

  thawTweens() {
    const live = this.frozenTweens
    this.frozenTweens = null
    if (!live) return
    for (const tween of live) {
      if (tween?.isPaused?.()) tween.resume()
    }
  }

  hitStop(ms, done) {
    this.hitDone = done
    this.hitLeft = ms
    this.freezeTweens()
    this.pumpHitStop()
  }

  pumpHitStop() {
    if (this.hitTimer) {
      clearTimeout(this.hitTimer)
      this.hitTimer = 0
    }
    if (!this.hitDone) return
    const wait = Math.max(0, this.hitLeft)
    const started = performance.now()
    this.hitStarted = started
    this.hitTimer = setTimeout(() => {
      this.hitTimer = 0
      if (!this.hitDone || !this.sceneAlive()) return
      if (this.mode === 'paused' || this.mode === 'countdown') {
        this.hitLeft = Math.max(0, wait - (performance.now() - started))
        return
      }
      const done = this.hitDone
      this.hitDone = null
      this.time.paused = false
      this.thawTweens()
      done()
    }, wait)
  }

  attachPauseWatch() {
    this.onVisibility = () => {
      if (document.hidden || document.visibilityState === 'hidden') this.onLeave()
    }
    this.onGameHide = () => this.onLeave()
    document.addEventListener('visibilitychange', this.onVisibility)
    this.game.events.on('blur', this.onGameHide)
    this.game.events.on('hidden', this.onGameHide)
  }

  detachPauseWatch() {
    document.removeEventListener('visibilitychange', this.onVisibility)
    this.game?.events?.off('blur', this.onGameHide)
    this.game?.events?.off('hidden', this.onGameHide)
    this.unbindPauseTap()
  }

  onLeave() {
    if (!this.sceneAlive()) return
    if (this.mode === 'countdown') {
      this.abortCountdown()
      return
    }
    if (this.mode === 'paused') return
    if (this.mode !== 'play' && this.mode !== 'resolve') return
    this.enterPause()
  }

  enterPause() {
    if (!this.sceneAlive()) return
    if (this.mode === 'paused' || this.mode === 'countdown' || this.mode === 'over' || this.mode === 'boot') return
    if (this.hitTimer && this.hitStarted) {
      this.hitLeft = Math.max(0, this.hitLeft - (performance.now() - this.hitStarted))
    }
    this.clearFeelTimers()
    this.pausedFrom = this.mode
    this.mode = 'paused'
    this.dragId = null
    this.hudPress = false
    if (this.pausedFrom === 'play' || this.pausedFrom === 'tutorial') {
      if (this.card) this.tweens.killTweensOf(this.card)
      this.resetCardPose()
    }
    this.freezeTweens()
    this.time.paused = true
    this.cameras.main.resetFX()
    this.showPauseOverlay()
  }

  showPauseOverlay() {
    if (this.pauseLayer) this.pauseLayer.destroy(true)
    const layer = this.add.container(0, 0).setDepth(80)
    const dim = this.add.rectangle(360, 640, 720, 1280, 0x14182b, 0.72)
    const card = this.add.container(360, 640)
    const panel = this.add.graphics()
    panel.fillStyle(COL.ink, 1)
    panel.fillRoundedRect(-290, -230, 580, 460, 36)
    panel.fillStyle(COL.cream, 1)
    panel.fillRoundedRect(-276, -216, 552, 432, 30)
    const title = text(this, 0, -36, 'PAUSED', 64, COL.inkCss)
    const sub = text(this, 0, 64, 'Tap to continue', 34, COL.navyCss)
    card.add([panel, title, sub])
    card.setScale(0.92)
    layer.add([dim, card])
    this.pauseLayer = layer
    this.pauseCard = card
    this.pauseTitle = title
    this.pauseSub = sub
    this.tweens.add({ targets: card, scale: 1, duration: 180, ease: 'Back.easeOut' })
    this.bindPauseTap()
  }

  bindPauseTap() {
    this.unbindPauseTap()
    this.pauseDown = () => {
      this.pauseArmed = true
    }
    this.pauseUp = () => {
      if (!this.pauseArmed || this.mode !== 'paused') return
      this.pauseArmed = false
      this.beginCountdown()
    }
    this.input.on('pointerdown', this.pauseDown)
    this.input.on('pointerup', this.pauseUp)
  }

  unbindPauseTap() {
    if (this.pauseDown && this.input) this.input.off('pointerdown', this.pauseDown)
    if (this.pauseUp && this.input) this.input.off('pointerup', this.pauseUp)
    this.pauseDown = null
    this.pauseUp = null
    this.pauseArmed = false
  }

  beginCountdown() {
    if (this.mode !== 'paused' || !this.pauseTitle) return
    this.mode = 'countdown'
    this.unbindPauseTap()
    this.pauseSub?.setText('GET READY')
    this.tickCount(3)
  }

  tickCount(n) {
    if (this.mode !== 'countdown' || !this.pauseTitle || !this.sceneAlive()) return
    this.tweens.killTweensOf(this.pauseTitle)
    this.pauseTitle.setText(String(n)).setFontSize(150).setColor('#FFB703').setScale(0.7)
    this.tweens.add({
      targets: this.pauseTitle,
      scale: 1,
      duration: 200,
      ease: 'Back.easeOut',
    })
    if (!this.audio?.muted) this.audio.tap()
    this.countTimer = setTimeout(() => {
      this.countTimer = 0
      if (this.mode !== 'countdown' || !this.sceneAlive()) return
      if (n > 1) this.tickCount(n - 1)
      else this.finishPause()
    }, 680)
  }

  abortCountdown() {
    if (this.countTimer) {
      clearTimeout(this.countTimer)
      this.countTimer = 0
    }
    this.mode = 'paused'
    if (this.pauseTitle) {
      this.tweens.killTweensOf(this.pauseTitle)
      this.pauseTitle.setText('PAUSED').setFontSize(64).setColor(COL.inkCss).setScale(1)
    }
    if (this.pauseSub) this.pauseSub.setText('Tap to continue')
    this.bindPauseTap()
  }

  finishPause() {
    if (!this.sceneAlive()) return
    if (this.countTimer) {
      clearTimeout(this.countTimer)
      this.countTimer = 0
    }
    this.unbindPauseTap()
    if (this.pauseTitle) this.tweens.killTweensOf(this.pauseTitle)
    if (this.pauseCard) this.tweens.killTweensOf(this.pauseCard)
    const layer = this.pauseLayer
    this.pauseLayer = null
    this.pauseCard = null
    this.pauseTitle = null
    this.pauseSub = null
    layer?.destroy(true)
    const back = this.pausedFrom || 'play'
    this.pausedFrom = null
    this.mode = back
    if (this.hitDone) this.pumpHitStop()
    else {
      this.time.paused = false
      this.thawTweens()
    }
  }

  showModal(content, onOk) {
    this.mode = 'modal'
    const layer = this.add.container(0, 0).setDepth(40)
    const dim = this.add.rectangle(360, 640, 720, 1280, 0x14182b, 0.55)
    const panel = this.add.graphics()
    panel.fillStyle(COL.ink, 1)
    panel.fillRoundedRect(48, 280, 624, 720, 36)
    panel.fillStyle(COL.cream, 1)
    panel.fillRoundedRect(60, 292, 600, 696, 30)
    const kicker = text(this, 360, 370, content.kicker, 22, COL.navyCss)
    const title = text(this, 360, 450, content.title, 52, COL.inkCss, { wrap: 540 })
    const body = text(this, 360, 620, content.body, 30, COL.navyCss, {
      wrap: 520,
      lineSpacing: 8,
      weight: '500',
    })
    const btn = this.add.graphics()
    btn.fillStyle(COL.navy, 1)
    btn.fillRoundedRect(150, 860, 420, 90, 45)
    const btnLabel = text(this, 360, 905, content.button, 32, COL.creamCss)
    layer.add([dim, panel, kicker, title, body, btn, btnLabel])

    let armed = false
    let done = false
    const finish = () => {
      if (done || !armed) return
      done = true
      this.input.off('pointerdown', down)
      this.input.off('pointerup', up)
      if (this.input.keyboard) {
        this.input.keyboard.off('keydown-SPACE', onKey)
        this.input.keyboard.off('keydown-ENTER', onKey)
      }
      this.audio?.tap()
      layer.destroy(true)
      onOk()
    }
    const down = () => {
      armed = true
    }
    const up = () => finish()
    const onKey = () => {
      armed = true
      finish()
    }
    this.input.on('pointerdown', down)
    this.input.on('pointerup', up)
    if (this.input.keyboard) {
      this.input.keyboard.on('keydown-SPACE', onKey)
      this.input.keyboard.on('keydown-ENTER', onKey)
    }
  }
}
