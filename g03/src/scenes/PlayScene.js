import Phaser from 'phaser'
import { backgroundKey, panelUrl } from '../art.js'
import { createAudio } from '../audio.js'
import {
  ACTORS,
  BEATS,
  CLUE_IDS,
  CLUES,
  HOTSPOTS,
  LOCATIONS,
  STARTS,
  UI,
  arrivalX,
  atmosphereFor,
  baitHigh,
  beatIndex,
  canTravel,
  chapterOf,
  BREATH,
  confirm,
  corpsePose,
  TYPE_CPS,
  createBreath,
  freshState,
  graphemes,
  recordClue,
  recordReachedChapter,
  recordSeenPanel,
  restartState,
  hintText,
  isVisible,
  layoutKey,
  markerTarget,
  moodFor,
  nextStep,
  presentScare,
  placeLabel,
  saveGame,
  scareFor,
  stepBreath,
  t,
  walkBounds,
  walkContact,
  walkFrameIndex,
  worldWidth,
} from '../logic.js'
import { assetsForState } from '../plates.js'
import { whenReady } from '../loader.js'
import { FONT, GROUND, H, INK_N, PAPER, W, addLangSound, inkText, line, paperButton, speakerName, typedInk } from '../ui.js'

function figureHeight(id) {
  if (id === 'tigerDead') return 250
  if (id === 'tigerCrouch') return 440
  if (id.startsWith('corpse')) return 560
  return 560
}

function fitFigure(image, id, mul = 1) {
  const height = figureHeight(id) * mul
  const scale = height / image.height
  image.setDisplaySize(Math.round(image.width * scale), Math.round(height))
}

export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play')
  }

  create() {
    this.audio = this.registry.get('audio') || createAudio()
    this.registry.set('audio', this.audio)
    this.state = this.registry.get('state') || freshState()
    if (!whenReady(this, assetsForState(this.state), () => this.scene.restart())) return
    this.locationId = this.state.location
    this.layout = layoutKey(this.state)
    this.pending = null
    this.speech = null
    this.comicOpen = false
    this.comicPage = 0
    this.zoomed = false
    this.walking = false
    this.menuOpen = false
    this.askOpen = false
    this.labels = []
    this.actors = []
    this.spots = []
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false
    this.bodyHome = 1036
    this.capHome = 908

    this.drawBackground()
    this.buildAtmosphere()
    this.spawnPlayer()
    this.placeSpots()
    this.buildHud()
    this.buildSpeech()
    this.buildComic()
    this.buildMenu()
    this.buildHunt()
    this.refreshCopy()
    this.audio.setMuted(this.state.mute)
    this.audio.setMood(moodFor(this.state))
    this.syncAtmosphere()

    this.heldPointers = new Set()
    this.holdingBreath = false
    const step = nextStep(this.state)
    if (step.type === 'hunt') this.openHunt()
    else if (step.type === 'act' && step.beat?.id === 'shot') this.openComic(step.beat, { type: 'act', hotspot: step.hotspot })
    else if (step.type === 'read' && step.beat.kind === 'comic') this.openComic(step.beat, { type: 'read' })
    else if (step.type === 'read') this.openSpeech(step.beat, { type: 'read' })
    else this.refreshMarker()
    this.syncWalkPrompt()

    this.input.on('pointerdown', (pointer, over) => {
      if (this.breath?.phase === 'play') {
        this.heldPointers.add(pointer.id)
        this.holdingBreath = true
      }
      this.onWorld(pointer, over)
    })
    const release = (pointer) => {
      this.heldPointers.delete(pointer.id)
      this.holdingBreath = this.heldPointers.size > 0
      this.releaseHunt(pointer)
    }
    this.input.on('pointerup', release)
    this.input.on('pointerupoutside', release)
    this.input.on('pointermove', (pointer) => {
      this.onDrag(pointer)
      this.moveLantern(pointer)
    })
    this.noteArchive()
    this.publish()
    if (this.state.spawnFrom) {
      this.state = { ...this.state, spawnFrom: undefined }
      this.registry.set('state', this.state)
    }
  }

  drawBackground() {
    const worldW = worldWidth(this.locationId)
    const key = `bg-${backgroundKey(this.locationId, baitHigh(this.state))}`
    this.add.image(0, 0, key).setOrigin(0, 0).setDisplaySize(worldW, H).setDepth(0)
    const max = Math.max(0, worldW - W)
    const start = this.playerStart()
    this.cameras.main.setBounds(0, 0, worldW, H)
    this.cameras.main.scrollX = Phaser.Math.Clamp(start - W / 2, 0, max)
    this.cameras.main.scrollY = 0
  }

  playerStart() {
    if (this.locationId === 'bait' && baitHigh(this.state)) return 520
    if (this.state.spawnFrom) return arrivalX(this.locationId, this.state.spawnFrom)
    return STARTS[this.locationId] || 480
  }

  buildAtmosphere() {
    this.air = atmosphereFor(moodFor(this.state))
    this.airShade = this.add.graphics().setScrollFactor(0).setDepth(1580)
    this.atmo = this.add.graphics().setScrollFactor(0).setDepth(1590)
    this.motes = []
    this.mist = []
    this.seedAtmosphere()
  }

  syncAtmosphere() {
    const next = atmosphereFor(moodFor(this.state))
    if (next === this.air && (this.motes.length || this.mist.length)) return
    this.air = next
    this.seedAtmosphere()
  }

  seedAtmosphere() {
    this.motes = []
    this.mist = []
    if (this.air === 'mist') {
      for (let i = 0; i < 4; i++) {
        this.mist.push({
          x: i * 220,
          y: 980 + i * 28,
          w: 280 + i * 30,
          h: 18,
          speed: 8 + i * 2,
        })
      }
      return
    }
    const count = this.air === 'lantern' ? 16 : 14
    for (let i = 0; i < count; i++) {
      this.motes.push({
        x: (i * 97) % W,
        y: 220 + ((i * 73) % 860),
        r: this.air === 'lantern' ? 1.4 + (i % 3) * 0.4 : 1.6 + (i % 2),
        vx: this.air === 'lantern' ? -6 - (i % 4) : 4 + (i % 5),
        vy: this.air === 'lantern' ? -10 - (i % 5) : 6 + (i % 4),
        ember: this.air === 'lantern' && i % 4 === 0,
      })
    }
  }

  stepAtmosphere(delta) {
    if (!this.atmo) return
    const dt = this.reducedMotion ? 0 : Math.min(0.05, (delta || 16) / 1000)
    this.atmo.clear()
    this.airShade.clear()
    if (this.air === 'mist') {
      this.atmo.fillStyle(0x111111, 0.07)
      for (const band of this.mist) {
        band.x += band.speed * dt
        if (band.x > W + 40) band.x = -band.w
        this.atmo.fillEllipse(band.x, band.y, band.w, band.h)
      }
      return
    }
    if (this.air === 'lantern') {
      const flicker = this.reducedMotion ? 0.16 : 0.12 + Math.sin(this.time.now / 180) * 0.04
      this.airShade.fillStyle(0x0a0a0a, flicker)
      this.airShade.fillRect(0, 164, W, 70)
      this.airShade.fillRect(0, 1080, W, 110)
      this.airShade.fillRect(0, 164, 46, 1020)
      this.airShade.fillRect(W - 46, 164, 46, 1020)
      const glow = this.reducedMotion ? 0.05 : 0.035 + Math.sin(this.time.now / 140) * 0.02
      this.airShade.fillStyle(0xe0a045, glow)
      this.airShade.fillCircle(W / 2, 1040, 160)
    }
    for (const mote of this.motes) {
      mote.x += mote.vx * dt
      mote.y += mote.vy * dt
      if (mote.x < -8) mote.x = W + 8
      if (mote.x > W + 8) mote.x = -8
      if (mote.y < 180) mote.y = 1080
      if (mote.y > 1100) mote.y = 200
      const color = mote.ember ? 0xe0a045 : this.air === 'lantern' ? 0x111111 : 0xf4f1ea
      const alpha = mote.ember ? 0.28 : this.air === 'lantern' ? 0.22 : 0.2
      this.atmo.fillStyle(color, alpha)
      this.atmo.fillCircle(mote.x, mote.y, mote.r)
    }
  }

  stepWalkContact() {
    if (!this.walking) {
      this.lastWalkFrame = -1
      return
    }
    const frame = walkFrameIndex(this.time.now - (this.walkStarted || 0))
    if (frame === this.lastWalkFrame) return
    this.lastWalkFrame = frame
    if (!walkContact(frame)) return
    this.audio.footstep()
    this.puffInk()
  }

  puffInk() {
    if (this.reducedMotion || !this.player) return
    const x = this.player.x
    const y = GROUND - 6
    for (let i = 0; i < 4; i++) {
      const puff = this.add.circle(x + (i - 1.5) * 14, y, 7 + (i % 2) * 2, i % 2 ? 0xf4f1ea : 0x111111, 0.55)
        .setDepth(GROUND + 1)
      this.tweens.add({
        targets: puff,
        y: y - 22 - i * 6,
        x: puff.x + (i - 1.5) * 8,
        alpha: 0,
        scale: 1.8,
        duration: 320,
        onComplete: () => puff.destroy(),
      })
    }
  }

  spawnPlayer() {
    const rifle = this.locationId === 'path' || this.locationId === 'bait'
    const figure = rifle ? 'niwatRifle' : 'niwat'
    this.player = this.add.image(this.playerStart(), GROUND, `sp-${figure}`).setOrigin(0.5, 1).setDepth(GROUND)
    fitFigure(this.player, figure)
    this.playerBack = this.add.rectangle(this.player.x, GROUND - 300, 150, 36, PAPER).setStrokeStyle(2, INK_N).setDepth(GROUND + 2)
    this.playerLabel = inkText(this, this.player.x, GROUND - 300, '', 22, {
      originX: 0.5, originY: 0.5, scroll: 1, depth: GROUND + 3, bold: true, align: 'center',
    })
  }

  placeSpots() {
    for (const spot of HOTSPOTS) {
      if (!isVisible(spot, this.state)) continue
      this.spots.push(spot)
      if (spot.to) this.addExit(spot)
      else this.addActor(spot)
    }
    const bush = this.actors.find((actor) => actor.spot.id === 'bush' && actor.image)
    if (bush && this.state.beat >= beatIndex('rustle') && this.state.beat < beatIndex('no-shot')) {
      this.tweens.add({
        targets: bush.image,
        x: bush.spot.x + 12,
        duration: 160,
        yoyo: true,
        repeat: -1,
      })
    }
  }

  addExit(spot) {
    const image = this.add.rectangle(spot.x, spot.y - 86, 168, 46, PAPER).setStrokeStyle(4, INK_N).setDepth(spot.y)
    const label = inkText(this, spot.x, spot.y - 86, '', 22, {
      originX: 0.5, originY: 0.5, scroll: 1, depth: spot.y + 2, bold: true, align: 'center',
    })
    const back = image
    this.labels.push({
      label,
      back,
      textOf: (lang) => (lang === 'th' ? 'ไป ' : 'To ') + LOCATIONS[spot.to].name[lang],
    })
    this.actors.push({ spot, image })
  }

  addActor(spot) {
    const key = this.spriteFor(spot)
    if (!key || !this.textures.exists(`sp-${key}`)) {
      this.actors.push({ spot })
      return
    }
    const image = this.add.image(spot.x, spot.y, `sp-${key}`).setOrigin(0.5, 1).setDepth(spot.y)
    fitFigure(image, key, spot.scale || 1)
    const namePair = spot.actor ? ACTORS[spot.actor] : null
    let label = null
    let back = null
    if (namePair) {
      const top = spot.y - image.displayHeight - 36
      back = this.add.rectangle(spot.x, top, 160, 34, PAPER).setStrokeStyle(2, INK_N).setDepth(spot.y + 1)
      label = inkText(this, spot.x, top, '', 22, {
        originX: 0.5, originY: 0.5, scroll: 1, depth: spot.y + 2, bold: true, align: 'center',
      })
      this.labels.push({ label, back, textOf: (lang) => namePair[lang] })
    }
    this.actors.push({ spot, image, label, back })
  }

  spriteFor(spot) {
    if (spot.sprite === 'corpse') {
      const pose = corpsePose(this.state)
      if (pose === 'clap') return 'corpseClap'
      if (pose === 'point') return 'corpsePoint'
      return 'corpseBound'
    }
    if (spot.sprite) return spot.sprite
    if (spot.actor === 'boss') return 'boss'
    if (spot.actor === 'headman') return 'headman'
    if (spot.actor === 'hunter') return 'hunter'
    if (spot.actor === 'doctor') return 'doctor'
    if (spot.id === 'party' || spot.sprite === 'assistant') return 'villager'
    return 'villager'
  }

  buildHud() {
    this.add.rectangle(W / 2, 78, W, 156, PAPER).setScrollFactor(0).setDepth(2500)
    this.add.rectangle(W / 2, 156, W, 8, INK_N).setScrollFactor(0).setDepth(2500)
    this.chapterText = inkText(this, W / 2, 92, '', 26, {
      originX: 0.5, originY: 0, depth: 2550, bold: true, align: 'center', wrap: 680,
    })
    this.placeText = inkText(this, W / 2, 124, '', 22, {
      originX: 0.5, originY: 0, depth: 2550, align: 'center', color: '#3a2a22',
    })
    this.chrome = addLangSound(this, {
      depth: 3200,
      onLang: (lang) => this.setLang(lang),
      onSound: () => this.toggleSound(),
      onHaptics: () => this.toggleHaptics(),
      onMenu: () => this.openMenu(),
    })
    this.hintBar = this.add.rectangle(W / 2, 1236, W - 28, 80, PAPER).setStrokeStyle(4, INK_N).setScrollFactor(0).setDepth(1800)
    this.hintText = inkText(this, W / 2, 1236, '', 24, {
      originX: 0.5, originY: 0.5, depth: 1801, align: 'center', wrap: 640,
    })
    this.hasWalked = this.readWalked()
    this.walkPromptBack = this.add.rectangle(W / 2, 1128, 520, 56, PAPER).setStrokeStyle(3, INK_N).setScrollFactor(0).setDepth(1810).setVisible(false)
    this.walkPrompt = inkText(this, W / 2, 1128, '', 24, {
      originX: 0.5, originY: 0.5, depth: 1811, align: 'center', bold: true,
    })
    this.walkPrompt.setVisible(false)
    this.marker = this.add.circle(0, 0, 54, 0xb11212, 0).setStrokeStyle(7, 0xb11212).setDepth(3000).setVisible(false)
    this.tweens.add({ targets: this.marker, scale: 1.2, alpha: 0.35, yoyo: true, repeat: -1, duration: 680 })
    this.arrow = inkText(this, 660, 560, '▶', 54, {
      originX: 0.5, originY: 0.5, depth: 2550, bold: true, color: '#8a3030',
    })
    this.arrow.setPadding(16)
    this.arrow.on('pointerdown', () => this.followArrow())
    this.arrow.setVisible(false)
    this.arrowOn = false
  }

  buildSpeech() {
    this.box = this.add.rectangle(W / 2, 1124, W - 24, 300, PAPER)
      .setStrokeStyle(5, INK_N)
      .setScrollFactor(0)
      .setDepth(1900)
      .setVisible(false)
      .setInteractive()
    this.box.on('pointerdown', () => this.confirmSpeech())
    this.box.disableInteractive()
    this.tail = this.add.graphics().setScrollFactor(0).setDepth(1899).setVisible(false)
    this.speaker = inkText(this, 40, 996, '', 26, { depth: 1902, bold: true })
    this.body = inkText(this, 40, 1036, '', 24, { depth: 1902, wrap: 640, leading: 4 })
    this.cue = inkText(this, 640, 1248, '▼', 28, { originX: 0.5, originY: 0.5, depth: 2104, bold: true })
    this.cue.setVisible(false)
    this.cont = paperButton(this, 530, 1224, 280, 64, '', () => this.confirmSpeech(), 1903)
    this.speaker.setVisible(false)
    this.body.setVisible(false)
    this.setButton(this.cont, false)
  }

  buildComic() {
    this.comicRoot = this.add.container(0, 0).setDepth(2000).setScrollFactor(0).setVisible(false)
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x100e0c).setScrollFactor(0).setInteractive()
    this.comicDim = dim
    if (!this.textures.exists('blank')) {
      const canvas = document.createElement('canvas')
      canvas.width = 2
      canvas.height = 2
      this.textures.addCanvas('blank', canvas)
    }
    this.panelImage = this.add.image(W / 2, 470, 'blank').setScrollFactor(0)
    this.flash = this.add.rectangle(W / 2, 470, 680, 660, 0xffffff, 1).setAlpha(0).setScrollFactor(0)
    this.vignette = this.add.rectangle(W / 2, 470, 680, 660, 0x000000, 0.55).setAlpha(0).setScrollFactor(0)
    this.capBack = this.add.rectangle(W / 2, 980, W - 28, 300, PAPER).setStrokeStyle(4, INK_N).setScrollFactor(0)
    this.capBack.setInteractive()
    this.capBack.on('pointerdown', () => this.comicNext())
    this.inkWipe = this.add.rectangle(W / 2, 470, 680, 660, 0xf3f3f0, 1).setOrigin(0, 0.5).setVisible(false)
    this.capSpeaker = inkText(this, 48, 860, '', 26, { depth: 2002, bold: true })
    this.capBody = inkText(this, 48, 908, '', 28, { depth: 2002, wrap: 630, leading: 6 })
    this.pageLabel = inkText(this, 660, 848, '', 20, {
      originX: 1, originY: 0, depth: 2002, color: '#3a2a22', align: 'right',
    })
    this.backBtn = paperButton(this, 130, 1210, 180, 70, '', () => this.comicBack(), 2003)
    this.zoomBtn = paperButton(this, 360, 1210, 160, 70, '', () => this.toggleZoom(), 2003)
    this.nextBtn = paperButton(this, 570, 1210, 220, 70, '', () => this.comicNext(), 2003)
    const tigerKey = this.textures.exists('sp-tigerCrouch') ? 'sp-tigerCrouch' : 'blank'
    this.breathTiger = this.add.image(W / 2, 720, tigerKey).setOrigin(0.5, 0.82).setVisible(false)
    this.breathTrack = this.add.rectangle(W / 2, 1096, 624, 18, 0xf3f3f0).setStrokeStyle(3, INK_N).setVisible(false)
    this.breathFill = this.add.rectangle(48, 1096, 624, 10, INK_N).setOrigin(0, 0.5).setVisible(false)
    this.susTrack = this.add.rectangle(W / 2, 1132, 624, 12, 0xf3f3f0).setStrokeStyle(2, 0xb11212).setVisible(false)
    this.susFill = this.add.rectangle(48, 1132, 8, 6, 0xb11212).setOrigin(0, 0.5).setVisible(false)
    this.breathLabel = inkText(this, 48, 1064, '', 18, { depth: 2002, color: '#3a2a22' }).setVisible(false)
    this.susLabel = inkText(this, 48, 1108, '', 18, { depth: 2002, color: '#6a1818' }).setVisible(false)
    this.jumpFlash = this.add.rectangle(W / 2, H / 2, W, H, 0xffffff, 1).setScrollFactor(0).setDepth(4500).setAlpha(0)
    this.comicRoot.add([
      dim, this.panelImage, this.inkWipe, this.breathTiger, this.flash, this.vignette, this.capBack,
      this.capSpeaker, this.capBody, this.pageLabel,
      this.breathLabel, this.breathTrack, this.breathFill, this.susLabel, this.susTrack, this.susFill,
      this.backBtn.rect, this.backBtn.text, this.zoomBtn.rect, this.zoomBtn.text, this.nextBtn.rect, this.nextBtn.text,
    ])
    this.setButton(this.backBtn, false)
    this.setButton(this.zoomBtn, false)
    this.setButton(this.nextBtn, false)
    this.comicDim.disableInteractive()
  }

  setButton(button, on) {
    button.rect.setVisible(on)
    button.text.setVisible(on)
    if (on) button.rect.setInteractive()
    else button.rect.disableInteractive()
  }

  buildMenu() {
    this.menuLayer = this.add.container(0, 0).setDepth(3000).setScrollFactor(0).setVisible(false)
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x100e0c, 0.55).setScrollFactor(0)
    this.menuDim = dim
    const card = this.add.rectangle(W / 2, 730, 560, 640, PAPER).setStrokeStyle(5, INK_N).setScrollFactor(0)
    this.menuTitle = inkText(this, W / 2, 460, '', 36, { originX: 0.5, depth: 3002, bold: true, align: 'center' })
    this.menuChapters = paperButton(this, W / 2, 560, 400, 68, '', () => this.openArchive('chapters'), 3002)
    this.menuGallery = paperButton(this, W / 2, 644, 400, 68, '', () => this.openArchive('gallery'), 3002)
    this.menuRestart = paperButton(this, W / 2, 728, 400, 68, '', () => this.openAsk(), 3002)
    this.menuTitleBtn = paperButton(this, W / 2, 812, 400, 68, '', () => this.scene.start('title'), 3002)
    this.menuClose = paperButton(this, W / 2, 896, 400, 68, '', () => this.closeMenu(), 3002)
    this.menuLayer.add([
      dim, card, this.menuTitle,
      this.menuChapters.rect, this.menuChapters.text,
      this.menuGallery.rect, this.menuGallery.text,
      this.menuRestart.rect, this.menuRestart.text,
      this.menuTitleBtn.rect, this.menuTitleBtn.text,
      this.menuClose.rect, this.menuClose.text,
    ])
    this.setButton(this.menuChapters, false)
    this.setButton(this.menuGallery, false)
    this.setButton(this.menuRestart, false)
    this.setButton(this.menuTitleBtn, false)
    this.setButton(this.menuClose, false)

    this.askLayer = this.add.container(0, 0).setDepth(3400).setScrollFactor(0).setVisible(false)
    const dim2 = this.add.rectangle(W / 2, H / 2, W, H, 0x100e0c, 0.45).setScrollFactor(0)
    const card2 = this.add.rectangle(W / 2, 700, 580, 320, PAPER).setStrokeStyle(5, INK_N).setScrollFactor(0)
    this.askText = inkText(this, W / 2, 620, '', 30, { originX: 0.5, depth: 3402, align: 'center', wrap: 500, bold: true })
    this.askYes = paperButton(this, 250, 760, 180, 72, '', () => this.doRestart(), 3402)
    this.askNo = paperButton(this, 470, 760, 180, 72, '', () => this.closeAsk(), 3402)
    this.askLayer.add([dim2, card2, this.askText, this.askYes.rect, this.askYes.text, this.askNo.rect, this.askNo.text])
    this.setButton(this.askYes, false)
    this.setButton(this.askNo, false)
  }

  refreshCopy() {
    const lang = this.state.lang
    this.chapterText.setText(chapterOf(this.state)[lang])
    this.placeText.setText(placeLabel(this.state, lang))
    this.hintText.setText(this.state.beat >= beatIndex('rifles') && this.state.beat < beatIndex('wake') && !this.pending
      ? `${hintText(this.state, lang)}\n${UI.hideHint[lang]}`
      : hintText(this.state, lang))
    this.walkPrompt?.setText(UI.firstWalk[lang])
    if (this.huntOpen) this.paintHunt()
    this.playerLabel.setText(ACTORS.niwat[lang])
    for (const item of this.labels) {
      const value = item.textOf(lang)
      item.label.setText(value)
      if (item.back) item.back.width = Math.max(120, value.length * 16 + 28)
    }
    this.chrome.paint()
    if (this.speech) this.renderSpeech()
    if (this.comicOpen) this.renderComic({ scare: false, refit: false })
    if (this.menuOpen) this.paintMenu()
    if (this.askOpen) this.paintAsk()
    this.cont.setLabel(UI.tapContinue[lang])
  }

  renderSpeech() {
    const lang = this.state.lang
    this.speaker.setText(speakerName(this.speech.speaker, lang))
    const text = line(this.speech.text, lang)
    const size = text.length > 170 ? 22 : text.length > 90 ? 24 : 28
    this.body.setStyle({
      fontFamily: FONT,
      fontSize: `${size}px`,
      color: '#140e0a',
      wordWrap: { width: 610, useAdvancedWrap: true },
      lineSpacing: 6,
    })
    this.paintBubble(!!this.speech.ghost)
    this.placeTail()
    this.startType(this.body, text)
    this.cont.setLabel(UI.tapContinue[lang])
  }

  paintBubble(ghost) {
    this.box.setFillStyle(ghost ? 0xb11212 : PAPER)
    this.box.setStrokeStyle(5, ghost ? 0x6e1010 : INK_N)
    const ink = ghost ? '#f3f3f0' : '#111111'
    this.speaker.setColor(ink)
    this.body.setColor(ink)
    this.cue.setColor(ink)
    this.ghostBubble = ghost
  }

  placeTail() {
    if (!this.speech || !this.box.visible) {
      this.tail.setVisible(false)
      return
    }
    const aim = this.speech.aim
    let worldX = this.player?.x ?? W / 2
    if (aim?.image) worldX = aim.image.x
    else if (aim?.x) worldX = aim.x
    else if (this.speech.speaker && this.speech.speaker !== 'narrator' && this.speech.speaker !== 'niwat') {
      const actor = this.actors.find((item) => item.spot.actor === this.speech.speaker && item.image)
      if (actor) worldX = actor.image.x
    }
    const x = Phaser.Math.Clamp(worldX - this.cameras.main.scrollX, 72, W - 72)
    const top = 974
    const fill = this.ghostBubble ? 0xb11212 : PAPER
    const stroke = this.ghostBubble ? 0x6e1010 : INK_N
    this.tail.clear()
    this.tail.fillStyle(fill, 1)
    this.tail.fillTriangle(x - 22, top + 6, x + 22, top + 6, x, top - 46)
    this.tail.lineStyle(5, stroke, 1)
    this.tail.beginPath()
    this.tail.moveTo(x - 22, top + 2)
    this.tail.lineTo(x, top - 46)
    this.tail.lineTo(x + 22, top + 2)
    this.tail.strokePath()
    this.tail.setVisible(true)
  }

  openSpeech(beat, action) {
    this.speech = { speaker: beat.speaker || 'narrator', text: beat.text }
    this.pending = action
    this.showSpeech()
    this.marker.setVisible(false)
    this.renderSpeech()
  }

  openIdle(spot) {
    const text = spot.idle || UI.walkHint
    this.speech = {
      speaker: spot.actor || (spot.sprite === 'corpse' ? 'corpse' : 'narrator'),
      text,
      ghost: spot.sprite === 'corpse',
      aim: spot,
    }
    this.pending = { type: 'idle' }
    this.showSpeech()
    this.renderSpeech()
  }

  showSpeech() {
    this.box.setVisible(true).setInteractive()
    this.speaker.setVisible(true)
    this.body.setVisible(true)
    this.setButton(this.cont, true)
    this.hintBar.setVisible(false)
    this.hintText.setVisible(false)
    this.syncWalkPrompt()
  }

  closeSpeech() {
    this.speech = null
    this.stopType()
    this.box.setVisible(false).disableInteractive()
    this.tail.setVisible(false)
    this.speaker.setVisible(false)
    this.body.setVisible(false)
    this.setButton(this.cont, false)
    this.hintBar.setVisible(true)
    this.hintText.setVisible(true)
    this.syncWalkPrompt()
  }

  confirmSpeech() {
    if (!this.pending || this.comicOpen || this.menuOpen || this.askOpen) return
    if (this.confirmFrame === this.game.loop.frame) return
    this.confirmFrame = this.game.loop.frame
    if (this.typeTarget && !this.typeDone) {
      this.finishType()
      return
    }
    if (this.pending.type === 'idle') {
      this.pending = null
      this.closeSpeech()
      this.refreshMarker()
      return
    }
    this.finishPending()
  }

  finishPending() {
    const action = this.pending
    this.pending = null
    this.closeSpeech()
    const next = confirm(this.state, action)
    if (next === this.state) {
      this.refreshMarker()
      return
    }
    this.state = next
    this.registry.set('state', this.state)
    saveGame(localStorage, this.state)
    this.afterProgress()
  }

  afterProgress() {
    this.audio.setMood(moodFor(this.state))
    this.syncAtmosphere()
    if (this.state.done) {
      this.scene.start('end')
      return
    }
    if (this.state.location !== this.locationId || layoutKey(this.state) !== this.layout) {
      this.scene.restart()
      return
    }
    const step = nextStep(this.state)
    this.refreshCopy()
    if (step.type === 'hunt') this.openHunt()
    else if (step.type === 'read' && step.beat.kind === 'comic') this.openComic(step.beat, { type: 'read' })
    else if (step.type === 'read') this.openSpeech(step.beat, { type: 'read' })
    else this.refreshMarker()
    this.noteArchive()
    this.publish()
  }

  openComic(beat, action) {
    this.pending = action
    this.comicBeat = beat
    this.comicPage = 0
    this.zoomed = false
    this.comicOpen = true
    this.closeSpeech()
    this.pending = action
    this.comicRoot.setVisible(true)
    this.comicDim.setInteractive()
    this.setButton(this.backBtn, true)
    this.setButton(this.zoomBtn, true)
    this.setButton(this.nextBtn, true)
    this.marker.setVisible(false)
    this.hintBar.setVisible(false)
    this.hintText.setVisible(false)
    this.syncWalkPrompt()
    this.renderComic({ scare: true })
  }

  renderComic(opts = {}) {
    if (!this.comicOpen) return
    const lang = this.state.lang
    const pages = this.comicBeat.pages
    const page = pages[this.comicPage]
    const key = `comic-${page.art}`
    const place = () => {
      if (!this.comicOpen || this.sys.settings.status >= 8) return
      this.panelImage.setTexture(key)
      const fit = Math.min(660 / this.panelImage.width, 620 / this.panelImage.height)
      this.panelImage.setScale(fit)
      this.baseScaleX = fit
      this.baseScaleY = fit
      this.panelImage.setPosition(W / 2, 176 + (this.panelImage.displayHeight / 2))
      this.zoomed = false
      this.flash.setPosition(this.panelImage.x, this.panelImage.y)
      this.vignette.setPosition(this.panelImage.x, this.panelImage.y)
      this.panelHomeX = this.panelImage.x
      this.panelHomeY = this.panelImage.y
      this.enterPanel(fit, page.art)
      if (this.comicBeat.id === 'shot' && page.art === 'crouch') this.startBreath()
      else if (opts.scare) this.playScare(this.comicBeat.id, page.art)
    }
    const ready = this.textures.exists(key)
    if (!opts.refit && this.panelImage.texture?.key === key) {
      /* keep the plate and any ken burns already running */
    } else if (ready) place()
    else {
      this.load.image(key, panelUrl(page.art))
      this.load.once(`filecomplete-image-${key}`, place)
      if (!this.load.isLoading()) this.load.start()
    }
    this.capSpeaker.setText(speakerName(page.speaker || this.comicBeat.speaker || 'narrator', lang))
    const text = line(page.text, lang)
    const size = text.length > 180 ? 24 : 28
    this.capBody.setStyle({
      fontFamily: FONT,
      fontSize: `${size}px`,
      color: '#140e0a',
      wordWrap: { width: 630, useAdvancedWrap: true },
      lineSpacing: 5,
    })
    if (this.breath) this.stopType()
    else this.startType(this.capBody, text)
    this.noteArchive(page.art)
    this.pageLabel.setText(`${UI.page[lang]} ${this.comicPage + 1} / ${pages.length}`)
    this.backBtn.setLabel(UI.back[lang])
    this.zoomBtn.setLabel(this.zoomed ? UI.zoomOut[lang] : UI.zoomIn[lang])
    this.nextBtn.setLabel(this.comicPage === pages.length - 1 ? UI.onward[lang] : UI.next[lang])
    if (this.breath) this.renderBreathPrompt()
  }

  enterPanel(fit, art) {
    this.kenBurns?.stop()
    this.kenBurns = null
    this.panelSlam?.stop()
    this.inkWipeTween?.stop()
    const spec = scareFor(this.comicBeat.id, art)
    const big = !!spec && spec.level >= 4
    if (this.reducedMotion) {
      this.panelSlamming = false
      this.panelImage.setScale(fit).setAlpha(0)
      this.inkWipe.setVisible(false)
      this.tweens.add({ targets: this.panelImage, alpha: 1, duration: 200 })
      return
    }
    this.panelImage.setAlpha(1).setScale(fit * 1.08)
    this.panelSlamming = true
    this.panelSlam = this.tweens.add({
      targets: this.panelImage,
      scaleX: fit,
      scaleY: fit,
      duration: 180,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this.panelSlamming = false
        this.startKenBurns(fit)
      },
    })
    this.inkWipe.setVisible(true)
    this.inkWipe.setFillStyle(big ? 0x111111 : 0xf3f3f0, 1)
    this.inkWipe.setPosition(this.panelImage.x - 340, this.panelImage.y)
    this.inkWipe.setSize(680, 660)
    this.inkWipe.setScale(1, 1)
    this.inkWipe.setAlpha(1)
    this.inkWipeTween = this.tweens.add({
      targets: this.inkWipe,
      scaleX: 0,
      duration: 190,
      ease: 'Cubic.easeIn',
      onComplete: () => this.inkWipe.setVisible(false),
    })
    if (big) this.cameras.main.shake(140, 0.004)
  }

  startKenBurns(fit) {
    this.kenBurns?.stop()
    this.kenBurns = null
    if (this.reducedMotion || !fit || this.breath) return
    const x = this.panelHomeX ?? this.panelImage.x
    const y = this.panelHomeY ?? this.panelImage.y
    this.panelImage.setPosition(x, y)
    this.kenBurns = this.tweens.add({
      targets: this.panelImage,
      scaleX: fit * 1.03,
      scaleY: fit * 1.03,
      x: x + 12,
      y: y - 8,
      duration: 6000,
      ease: 'Sine.easeInOut',
    })
  }

  startType(target, full) {
    this.typeTarget = target
    this.typeFull = full
    this.typeParts = graphemes(full)
    this.typeIndex = 0
    this.typeCarry = 0
    this.typeTickAt = 0
    this.hideCue()
    if (this.reducedMotion || this.typeParts.length === 0) {
      target.setText(full)
      this.typeIndex = this.typeParts.length
      this.typeDone = true
      this.showCue()
      return
    }
    this.typeDone = false
    target.setText('')
  }

  stepType(delta) {
    if (!this.typeTarget || this.typeDone || this.breath) return
    const dt = Math.min(0.05, (delta || 16) / 1000)
    this.typeCarry += dt * TYPE_CPS
    const step = Math.floor(this.typeCarry)
    if (step < 1) return
    this.typeCarry -= step
    const next = Math.min(this.typeParts.length, this.typeIndex + step)
    if (next === this.typeIndex) return
    const crossed = Math.floor(next / 4) - Math.floor(this.typeIndex / 4)
    this.typeIndex = next
    this.typeTarget.setText(typedInk(this.typeFull, next))
    if (crossed > 0) this.audio.paper()
    if (this.typeIndex >= this.typeParts.length) {
      this.typeDone = true
      this.showCue()
    }
  }

  finishType() {
    if (!this.typeTarget) return
    this.typeIndex = this.typeParts.length
    this.typeCarry = 0
    this.typeTarget.setText(this.typeFull)
    this.typeDone = true
    this.showCue()
  }

  stopType() {
    this.typeTarget = null
    this.typeDone = true
    this.typeParts = []
    this.hideCue()
  }

  showCue() {
    if (!this.cue || this.breath) return
    const comic = this.comicOpen
    this.cue.setPosition(comic ? 630 : 330, comic ? 1104 : 1236)
    this.cue.setVisible(true)
    this.cue.setAlpha(1)
    this.cueTween?.stop()
    this.cueTween = null
    if (this.reducedMotion) return
    this.cueTween = this.tweens.add({
      targets: this.cue,
      alpha: 0.2,
      duration: 420,
      yoyo: true,
      repeat: -1,
    })
  }

  hideCue() {
    this.cueTween?.stop()
    this.cueTween = null
    this.cue?.setVisible(false)
  }

  playScare(beatId, art) {
    const spec = presentScare(scareFor(beatId, art), { reducedMotion: this.reducedMotion })
    if (!spec) return
    if (spec.shake > 0.0008) this.cameras.main.shake(spec.duration, spec.shake)
    this.flash.setFillStyle(spec.flash, 1)
    this.flash.setAlpha(spec.flashAlpha)
    this.vignette.setAlpha(Math.min(0.55, spec.flashAlpha + 0.12))
    this.tweens.add({ targets: this.flash, alpha: 0, duration: spec.duration, ease: 'Linear' })
    this.tweens.add({ targets: this.vignette, alpha: 0, duration: spec.duration + 180, ease: 'Sine.easeOut' })
    this.buzz(spec.vibrate)
    this.audio.sting(spec.sting)
  }

  startBreath() {
    this.breath = createBreath(this.state.breathFails || 0)
    this.holdingBreath = false
    this.heldPointers?.clear()
    this.sniff = 0
    this.setButton(this.backBtn, false)
    this.setButton(this.zoomBtn, false)
    this.setButton(this.nextBtn, false)
    this.kenBurns?.stop()
    this.kenBurns = null
    if (this.textures.exists('sp-tigerCrouch')) this.breathTiger.setTexture('sp-tigerCrouch')
    fitFigure(this.breathTiger, 'tigerCrouch', 0.92)
    this.breathTigerBase = this.breathTiger.scaleX
    this.breathTiger.setPosition(W / 2, 720).setAngle(0).setVisible(true)
    for (const item of [this.breathTrack, this.breathFill, this.susTrack, this.breathLabel, this.susLabel]) {
      item.setVisible(true)
    }
    this.susFill.setVisible(false)
    this.jumpFlash.setAlpha(0)
    this.renderBreathPrompt()
    this.syncBreathView()
  }

  renderBreathPrompt() {
    const lang = this.state.lang
    const other = lang === 'th' ? 'en' : 'th'
    this.stopType()
    this.capSpeaker.setText(UI.holdTitle[lang])
    this.capBody.setStyle({
      fontFamily: FONT,
      fontSize: '26px',
      color: '#140e0a',
      wordWrap: { width: 630, useAdvancedWrap: true },
      lineSpacing: 6,
    })
    this.capBody.setText(`${UI.holdBreath[lang]}\n${UI.holdBreath[other]}`)
    this.breathLabel.setText(UI.breath[lang])
    this.susLabel.setText(UI.suspicion[lang])
    this.pageLabel.setVisible(false)
  }

  syncBreathView() {
    const round = this.breath
    if (!round) return
    const grow = 1 + Math.min(1, round.t / BREATH.winAt) * 0.22 + (this.sniff || 0)
    this.breathFill.setSize(Math.max(4, 624 * Phaser.Math.Clamp(round.breath, 0, 1)), 10)
    const suspicion = Phaser.Math.Clamp(round.suspicion, 0, 1)
    this.susFill.setVisible(suspicion > 0.02)
    this.susFill.setSize(Math.max(4, 624 * suspicion), 6)
    if (this.breathTigerBase) this.breathTiger.setScale(this.breathTigerBase * grow)
  }

  onBreathEvents(events) {
    for (const event of events) {
      if (event.type === 'warn') this.warnBreath(event.index || 0)
      else if (event.type === 'look') this.lookBreath()
      else if (event.type === 'exhale') this.audio.breath()
      else if (event.type === 'gasp') this.gaspBreath()
      else if (event.type === 'fail') this.failBreath()
      else if (event.type === 'win') this.winBreath()
    }
  }

  warnBreath(index) {
    this.sniff = 0.1
    this.audio.sting('growl')
    this.buzz([16])
    const alpha = this.reducedMotion ? 0.16 : 0.62
    this.vignette.setAlpha(alpha)
    this.tweens.add({
      targets: this.vignette,
      alpha: 0,
      duration: this.reducedMotion ? 180 : 900,
      ease: 'Sine.easeOut',
    })
    if (!this.reducedMotion) {
      const side = index % 2 === 0 ? 1 : -1
      this.tweens.add({
        targets: this.breathTiger,
        angle: side * 34,
        x: W / 2 + side * 36,
        duration: 220,
      })
    }
  }

  lookBreath() {
    if (this.reducedMotion) return
    this.tweens.add({
      targets: this.breathTiger,
      angle: 0,
      x: W / 2,
      duration: 150,
      hold: 280,
      yoyo: true,
    })
  }

  gaspBreath() {
    this.audio.gasp()
    this.buzz([36, 24, 36])
    if (!this.reducedMotion) this.cameras.main.shake(180, 0.0036)
  }

  failBreath() {
    const spec = presentScare(scareFor('shot', 'blackout'), { reducedMotion: this.reducedMotion })
    this.jumpFlash.setFillStyle(spec.flash, 1)
    this.jumpFlash.setAlpha(Math.min(0.92, spec.flashAlpha + 0.22))
    this.tweens.add({
      targets: this.jumpFlash,
      alpha: 0,
      delay: this.reducedMotion ? 0 : 140,
      duration: spec.duration,
      ease: 'Quad.easeOut',
    })
    if (spec.shake > 0.0008) this.cameras.main.shake(spec.duration, spec.shake)
    this.buzz(spec.vibrate)
    this.audio.sting(spec.sting)
    this.state = { ...this.state, breathFails: (this.state.breathFails || 0) + 1 }
    this.registry.set('state', this.state)
    saveGame(localStorage, this.state)
    this.holdingBreath = false
    this.heldPointers?.clear()
    this.time.delayedCall(spec.duration + 280, () => {
      if (!this.sys.isActive() || !this.comicOpen) return
      this.breath = createBreath(this.state.breathFails || 0)
      this.sniff = 0
      this.breathTiger.setAngle(0).setX(W / 2)
      this.syncBreathView()
    })
  }

  winBreath() {
    if (!this.breath || this.breathWon) return
    this.breathWon = true
    this.audio.breath()
    this.endBreath()
    const page = this.comicBeat.pages.findIndex((item) => item.art === 'blackout')
    this.comicPage = page < 0 ? this.comicPage + 1 : page
    this.showComicNav()
    this.renderComic({ scare: true })
    this.breathWon = false
  }

  endBreath() {
    this.breath = null
    this.holdingBreath = false
    this.heldPointers?.clear()
    this.sniff = 0
    this.breathTiger?.setVisible(false).setAngle(0)
    for (const item of [this.breathTrack, this.breathFill, this.susTrack, this.susFill, this.breathLabel, this.susLabel]) {
      item?.setVisible(false)
    }
  }

  showComicNav() {
    this.pageLabel.setVisible(true)
    this.setButton(this.backBtn, true)
    this.setButton(this.zoomBtn, true)
    this.setButton(this.nextBtn, true)
  }

  buzz(pattern) {
    if (this.state.haptics === false) return
    if (typeof navigator === 'undefined' || !navigator.vibrate) return
    try { navigator.vibrate(pattern) } catch { /* optional */ }
  }

  comicBack() {
    if (this.breath || !this.comicOpen || this.comicPage === 0) return
    this.comicPage -= 1
    this.renderComic({ scare: true })
  }

  comicNext() {
    if (this.breath || !this.comicOpen) return
    if (this.confirmFrame === this.game.loop.frame) return
    this.confirmFrame = this.game.loop.frame
    if (this.typeTarget && !this.typeDone) {
      this.finishType()
      return
    }
    const pages = this.comicBeat.pages
    if (this.comicPage < pages.length - 1) {
      this.comicPage += 1
      this.renderComic({ scare: true })
      return
    }
    this.comicOpen = false
    this.comicRoot.setVisible(false)
    this.comicDim.disableInteractive()
    this.setButton(this.backBtn, false)
    this.setButton(this.zoomBtn, false)
    this.setButton(this.nextBtn, false)
    this.finishPending()
  }

  toggleZoom() {
    if (this.breath || !this.comicOpen) return
    this.kenBurns?.stop()
    this.kenBurns = null
    this.zoomed = !this.zoomed
    const factor = this.zoomed ? 1.85 : 1
    this.panelImage.setScale(this.baseScaleX * factor, this.baseScaleY * factor)
    if (!this.zoomed) this.panelImage.setPosition(W / 2, 470)
    this.zoomBtn.setLabel(this.zoomed ? UI.zoomOut[this.state.lang] : UI.zoomIn[this.state.lang])
  }

  onDrag(pointer) {
    if (!this.zoomed || !pointer.isDown || !this.comicOpen) return
    this.panelImage.x += pointer.x - pointer.prevPosition.x
    this.panelImage.y += pointer.y - pointer.prevPosition.y
    this.panelImage.x = Phaser.Math.Clamp(this.panelImage.x, -80, 800)
    this.panelImage.y = Phaser.Math.Clamp(this.panelImage.y, 80, 860)
  }

  buildHunt() {
    this.huntOpen = false
    this.lanternX = W / 2
    this.lanternY = 860
    this.huntHold = null
    this.huntDark = this.add.rectangle(W / 2, H / 2, W, H, 0x050506, 0.88).setScrollFactor(0).setDepth(1700).setVisible(false)
    this.huntMaskShape = this.make.graphics({ x: 0, y: 0 }, false)
    this.huntDark.setMask(this.huntMaskShape.createGeometryMask())
    if (this.huntDark.mask) this.huntDark.mask.invertAlpha = true
    this.huntGlow = this.add.circle(this.lanternX, this.lanternY, 118, 0xe0a045, 0.08).setScrollFactor(0).setDepth(1701).setVisible(false)
    this.huntMarks = this.add.graphics().setScrollFactor(0).setDepth(1702).setVisible(false)
    this.huntTitle = inkText(this, W / 2, 176, '', 26, {
      originX: 0.5, originY: 0, depth: 1760, bold: true, align: 'center', color: '#f4f1ea',
    }).setVisible(false)
    this.huntCount = inkText(this, W / 2, 214, '', 20, {
      originX: 0.5, originY: 0, depth: 1760, align: 'center', color: '#f4f1ea',
    }).setVisible(false)
    this.huntCaption = inkText(this, W / 2, 1048, '', 22, {
      originX: 0.5, originY: 0, depth: 1760, align: 'center', wrap: 620, color: '#c81e2b',
    }).setVisible(false)
    this.huntBtn = paperButton(this, W / 2, 1210, 280, 64, '', () => this.finishHunt(), 1762)
    this.setButton(this.huntBtn, false)
    this.huntClues = [
      { id: 'tiger-tracks', x: 168, y: 980, found: false },
      { id: 'snapped-thread', x: 360, y: 860, found: false },
      { id: 'corpse-mark', x: 548, y: 960, found: false },
    ]
  }

  openHunt() {
    this.huntOpen = true
    this.pending = { type: 'hunt' }
    this.marker.setVisible(false)
    this.hintBar.setVisible(false)
    this.hintText.setVisible(false)
    const found = new Set(this.state.cluesFound || [])
    for (const clue of this.huntClues) clue.found = found.has(clue.id)
    this.playerLabel.setVisible(false)
    this.playerBack.setVisible(false)
    for (const item of this.labels) {
      item.label?.setVisible(false)
      item.back?.setVisible(false)
    }
    this.huntDark.setVisible(true)
    this.huntGlow.setVisible(true)
    this.huntMarks.setVisible(true)
    this.huntTitle.setVisible(true)
    this.huntCount.setVisible(true)
    this.huntCaption.setVisible(true)
    this.setButton(this.huntBtn, true)
    this.paintHunt()
    this.syncWalkPrompt()
  }

  paintHunt() {
    if (!this.huntOpen) return
    const lang = this.state.lang
    const found = this.huntClues.filter((clue) => clue.found).length
    this.huntTitle.setText(UI.huntTitle[lang])
    this.huntCount.setText(`${UI.huntCount[lang]} ${found}/${CLUE_IDS.length}`)
    this.huntBtn.setLabel(UI.huntContinue[lang])
    if (!this.huntCaption.text) this.huntCaption.setText(UI.huntHint[lang])
    this.drawHuntMarks()
  }

  drawHuntMarks() {
    this.huntMarks.clear()
    const radius = this.lanternRadius()
    for (const clue of this.huntClues) {
      const dist = Math.hypot(clue.x - this.lanternX, clue.y - this.lanternY)
      const lit = dist < radius || this.reducedMotion
      if (!lit && !clue.found) continue
      if (clue.found) {
        this.huntMarks.lineStyle(4, 0xc81e2b, 1)
        this.huntMarks.strokeCircle(clue.x, clue.y, 28)
        this.huntMarks.fillStyle(0xc81e2b, 0.85)
        this.huntMarks.fillCircle(clue.x, clue.y, 6)
      } else {
        this.huntMarks.lineStyle(3, 0xf4f1ea, 0.9)
        this.huntMarks.strokeCircle(clue.x, clue.y, 16)
      }
    }
  }

  lanternRadius() {
    if (this.reducedMotion) return 132
    return 124 + Math.sin(this.time.now / 160) * 6
  }

  moveLantern(pointer) {
    if (!this.huntOpen || this.menuOpen) return
    this.lanternX = Phaser.Math.Clamp(pointer.x, 40, W - 40)
    this.lanternY = Phaser.Math.Clamp(pointer.y, 250, 1120)
    this.placeLantern()
  }

  placeLantern() {
    const radius = this.lanternRadius()
    this.huntMaskShape.clear()
    this.huntMaskShape.fillStyle(0xffffff, 1)
    this.huntMaskShape.fillCircle(this.lanternX, this.lanternY, radius)
    this.huntGlow.setPosition(this.lanternX, this.lanternY)
    this.huntGlow.setRadius(radius)
    this.drawHuntMarks()
  }

  pressHunt(pointer) {
    this.audio.unlock()
    this.moveLantern(pointer)
    const clue = this.clueUnderLantern(pointer)
    if (!clue) {
      this.huntHold = null
      return
    }
    this.huntHold = { id: clue.id, since: this.time.now }
    if (this.reducedMotion) this.revealClue(clue.id)
  }

  releaseHunt() {
    if (!this.huntOpen || !this.huntHold) return
    const clue = this.huntClues.find((item) => item.id === this.huntHold.id)
    this.huntHold = null
    if (clue && !clue.found && this.lightOnClue(clue)) this.revealClue(clue.id)
  }

  clueUnderLantern(pointer) {
    return this.huntClues.find((clue) => {
      if (clue.found) return false
      if (this.reducedMotion && Math.hypot(clue.x - pointer.x, clue.y - pointer.y) < 46) return true
      return this.lightOnClue(clue)
    }) || null
  }

  lightOnClue(clue) {
    return Math.hypot(clue.x - this.lanternX, clue.y - this.lanternY) < this.lanternRadius() - 8
  }

  stepHunt(delta) {
    if (!this.huntOpen) return
    this.placeLantern()
    const open = this.huntClues.filter((clue) => !clue.found)
    let nearest = Infinity
    for (const clue of open) nearest = Math.min(nearest, Math.hypot(clue.x - this.lanternX, clue.y - this.lanternY))
    if (nearest < 210 && this.time.now - (this.huntPulseAt || 0) > (nearest < 120 ? 280 : 640)) {
      this.huntPulseAt = this.time.now
      this.audio.lantern()
      this.buzz(nearest < 120 ? [18, 30, 18] : [12])
    }
    if (this.huntHold && this.time.now - this.huntHold.since >= 560) {
      const id = this.huntHold.id
      this.huntHold = null
      this.revealClue(id)
    }
    void delta
  }

  revealClue(clueId) {
    const clue = this.huntClues.find((item) => item.id === clueId)
    if (!clue || clue.found) return
    clue.found = true
    this.state = recordClue(this.state, clueId)
    this.registry.set('state', this.state)
    saveGame(localStorage, this.state)
    this.audio.clue()
    this.buzz([24, 40, 24])
    this.huntCaption.setText(CLUES[clueId][this.state.lang])
    this.paintHunt()
    if (this.huntClues.every((item) => item.found)) {
      this.huntDoneTimer?.remove(false)
      this.huntDoneTimer = this.time.delayedCall(1500, () => this.finishHunt())
    }
  }

  finishHunt() {
    if (!this.huntOpen) return
    this.huntDoneTimer?.remove(false)
    this.huntOpen = false
    this.huntHold = null
    this.huntDark.setVisible(false)
    this.huntGlow.setVisible(false)
    this.huntMarks.setVisible(false)
    this.huntTitle.setVisible(false)
    this.huntCount.setVisible(false)
    this.huntCaption.setVisible(false)
    this.huntCaption.setText('')
    this.setButton(this.huntBtn, false)
    this.hintBar.setVisible(true)
    this.hintText.setVisible(true)
    const action = this.pending
    this.pending = null
    const next = confirm(this.state, action?.type === 'hunt' ? action : { type: 'hunt' })
    if (next !== this.state) {
      this.state = next
      this.registry.set('state', this.state)
      saveGame(localStorage, this.state)
    }
    this.afterProgress()
  }

  refreshMarker() {
    const spot = this.pending || this.comicOpen ? null : markerTarget(this.state)
    if (!spot) {
      this.marker.setVisible(false)
      return
    }
    const actor = this.actors.find((item) => item.spot === spot && item.image)
    const top = actor ? actor.image.y - actor.image.displayHeight - 30 : spot.y - 320
    this.marker.setPosition(spot.x, top)
    this.marker.setVisible(true)
  }

  onWorld(pointer, over) {
    this.audio.unlock()
    if (this.breath || this.huntOpen) {
      if (this.huntOpen) this.pressHunt(pointer)
      return
    }
    if (over?.length) return
    if (this.menuOpen || this.askOpen || this.comicOpen || this.pending) return
    if (pointer.y < 160 || pointer.y > 1190) return
    const spot = this.hitSpot(pointer.worldX, pointer.worldY)
    if (spot) this.onHotspot(spot)
    else if (pointer.worldY > 780) this.walkTo(pointer.worldX)
  }

  hitSpot(x, y) {
    const step = nextStep(this.state)
    let best = null
    let bestD = 190 * 190
    for (const spot of this.spots) {
      const dx = spot.x - x
      const dy = spot.y - 280 - y
      const d = dx * dx + dy * dy
      const prefer = (step.type === 'act' && step.hotspot === spot.id) || (step.type === 'go' && spot.to === step.to)
      if (prefer && d < 220 * 220) return spot
      if (d < bestD) {
        bestD = d
        best = spot
      }
    }
    return best
  }

  onHotspot(spot) {
    const step = nextStep(this.state)
    const objective = (step.type === 'act' && step.hotspot === spot.id) || (step.type === 'go' && spot.to === step.to)
    const arrive = () => {
      if (!this.sys.isActive()) return
      if (spot.to) this.travel(spot.to)
      else if (objective && step.type === 'act') this.beginAct(step)
      else this.openIdle(spot)
    }
    const bounds = walkBounds(this.state)
    this.face(spot.x)
    if (spot.distant) {
      const dir = Math.sign(spot.x - this.player.x) || 1
      const dest = Phaser.Math.Clamp(this.player.x + dir * 80, bounds.min, bounds.max)
      this.walkTo(dest, arrive)
      return
    }
    const side = spot.x >= this.player.x ? -100 : 100
    const dest = Phaser.Math.Clamp(spot.x + side, bounds.min, bounds.max)
    this.walkTo(dest, arrive)
  }

  beginAct(step) {
    if (step.beat.kind === 'comic') this.openComic(step.beat, { type: 'act', hotspot: step.hotspot })
    else this.openSpeech(step.beat, { type: 'act', hotspot: step.hotspot })
  }

  face(x) {
    this.player.setFlipX(x < this.player.x)
  }

  syncPose() {
    const rifle = this.locationId === 'path' || this.locationId === 'bait'
    const stem = rifle ? 'niwatRifle' : 'niwat'
    const frame = this.walking ? walkFrameIndex(this.time.now - (this.walkStarted || 0)) : 'idle'
    const key = frame === 'idle' ? `sp-${stem}` : `sp-${stem}-walk-${frame}`
    if (!this.textures.exists(key) || this.player.texture.key === key) return
    const flip = this.player.flipX
    this.player.setTexture(key)
    fitFigure(this.player, stem)
    this.player.setFlipX(flip)
  }

  readWalked() {
    try {
      return localStorage.getItem('g03-walked') === '1'
    } catch {
      return false
    }
  }

  markWalked() {
    if (this.hasWalked) return
    this.hasWalked = true
    try {
      localStorage.setItem('g03-walked', '1')
    } catch {
      /* private mode still hides the prompt for this visit */
    }
    this.fadeWalkPrompt()
  }

  fadeWalkPrompt() {
    this.walkPromptTween?.stop()
    this.walkPromptTween = null
    if (!this.walkPrompt?.visible) return
    if (this.reducedMotion) {
      this.walkPrompt.setVisible(false)
      this.walkPromptBack.setVisible(false)
      return
    }
    this.tweens.add({
      targets: [this.walkPrompt, this.walkPromptBack],
      alpha: 0,
      duration: 220,
      onComplete: () => {
        this.walkPrompt.setVisible(false).setAlpha(1)
        this.walkPromptBack.setVisible(false).setAlpha(1)
      },
    })
  }

  syncWalkPrompt() {
    if (!this.walkPrompt) return
    const show = !this.hasWalked && !this.pending && !this.comicOpen && !this.breath && !this.huntOpen && !this.menuOpen && !this.askOpen
    this.walkPrompt.setText(UI.firstWalk[this.state.lang])
    this.walkPromptTween?.stop()
    this.walkPromptTween = null
    this.walkPrompt.setAlpha(1)
    this.walkPromptBack.setAlpha(1)
    this.walkPrompt.setVisible(show)
    this.walkPromptBack.setVisible(show)
    if (!show || this.reducedMotion) return
    this.walkPromptTween = this.tweens.add({
      targets: [this.walkPrompt, this.walkPromptBack],
      alpha: 0.72,
      duration: 700,
      yoyo: true,
      repeat: -1,
    })
  }

  walkTo(x, done) {
    const bounds = walkBounds(this.state)
    const dest = Phaser.Math.Clamp(x, bounds.min, bounds.max)
    const token = (this.walkToken = (this.walkToken || 0) + 1)
    if (this.walkTween) this.walkTween.stop()
    this.face(dest)
    this.walkStarted = this.time.now
    this.markWalked()
    if (Math.abs(dest - this.player.x) < 10) {
      this.walking = false
      done?.()
      return
    }
    this.walking = true
    this.walkTween = this.tweens.add({
      targets: this.player,
      x: dest,
      duration: Math.min(1600, Math.abs(dest - this.player.x) * 2.4),
      ease: 'Sine.easeInOut',
      onComplete: () => {
        if (token !== this.walkToken) return
        this.walking = false
        this.player.y = GROUND
        if (this.sys.isActive()) done?.()
      },
    })
  }

  followArrow() {
    const spot = markerTarget(this.state)
    if (!spot || this.pending || this.comicOpen) return
    this.onHotspot(spot)
  }

  travel(to) {
    if (!canTravel(this.state, to)) return
    this.state = confirm(this.state, { type: 'go', to })
    this.registry.set('state', this.state)
    saveGame(localStorage, this.state)
    this.scene.restart()
  }

  setLang(lang) {
    this.audio.unlock()
    if (this.state.lang === lang) return
    this.state = { ...this.state, lang }
    this.registry.set('state', this.state)
    saveGame(localStorage, this.state)
    this.refreshCopy()
  }

  toggleSound() {
    this.audio.unlock()
    this.state = { ...this.state, mute: !this.state.mute }
    this.audio.setMuted(this.state.mute)
    this.registry.set('state', this.state)
    saveGame(localStorage, this.state)
    this.chrome.paint()
  }

  toggleHaptics() {
    this.audio.unlock()
    this.state = { ...this.state, haptics: this.state.haptics === false }
    this.registry.set('state', this.state)
    saveGame(localStorage, this.state)
    this.chrome.paint()
  }

  noteArchive(panelId) {
    let next = this.state
    const chapter = BEATS[next.beat]?.chapter
    if (chapter) next = recordReachedChapter(next, chapter)
    if (panelId) next = recordSeenPanel(next, panelId)
    if (next === this.state) return
    this.state = next
    this.registry.set('state', this.state)
    saveGame(localStorage, this.state)
  }

  openArchive(mode) {
    this.audio.unlock()
    saveGame(localStorage, this.state)
    this.scene.start('gallery', { mode, from: 'play' })
  }

  openMenu() {
    this.menuOpen = true
    this.menuLayer.setVisible(true)
    this.menuDim.setInteractive()
    this.setButton(this.menuChapters, true)
    this.setButton(this.menuGallery, true)
    this.setButton(this.menuRestart, true)
    this.setButton(this.menuTitleBtn, true)
    this.setButton(this.menuClose, true)
    this.paintMenu()
    this.syncWalkPrompt()
  }

  closeMenu() {
    this.menuOpen = false
    this.menuLayer.setVisible(false)
    this.menuDim.disableInteractive()
    this.setButton(this.menuChapters, false)
    this.setButton(this.menuGallery, false)
    this.setButton(this.menuRestart, false)
    this.setButton(this.menuTitleBtn, false)
    this.setButton(this.menuClose, false)
    this.syncWalkPrompt()
  }

  paintMenu() {
    const lang = this.state.lang
    this.menuTitle.setText(UI.menu[lang])
    this.menuChapters.setLabel(UI.chapters[lang])
    this.menuGallery.setLabel(UI.gallery[lang])
    this.menuRestart.setLabel(UI.again[lang])
    this.menuTitleBtn.setLabel(UI.toTitle[lang])
    this.menuClose.setLabel(UI.close[lang])
  }

  openAsk() {
    this.askOpen = true
    this.askLayer.setVisible(true)
    this.setButton(this.askYes, true)
    this.setButton(this.askNo, true)
    this.paintAsk()
  }

  closeAsk() {
    this.askOpen = false
    this.askLayer.setVisible(false)
    this.setButton(this.askYes, false)
    this.setButton(this.askNo, false)
  }

  paintAsk() {
    const lang = this.state.lang
    this.askText.setText(UI.restartAsk[lang])
    this.askYes.setLabel(UI.yes[lang])
    this.askNo.setLabel(UI.no[lang])
  }

  doRestart() {
    const next = restartState(this.state)
    this.registry.set('state', next)
    saveGame(localStorage, next)
    this.scene.restart()
  }

  update(_time, _delta) {
    if (!this.player) return
    const worldW = worldWidth(this.locationId)
    const max = Math.max(0, worldW - W)
    const goal = Phaser.Math.Clamp(this.player.x - W / 2, 0, max)
    this.cameras.main.scrollX += (goal - this.cameras.main.scrollX) * 0.16
    this.cameras.main.scrollY = 0
    this.player.y = GROUND
    this.syncPose()
    this.stepWalkContact()
    this.stepAtmosphere(_delta)
    this.stepHunt(_delta)
    const labelY = this.player.y - this.player.displayHeight - 36
    this.playerLabel.setPosition(this.player.x, labelY)
    this.playerBack.setPosition(this.player.x, labelY)
    this.audio.pulse(this.time.now)
    this.stepType(_delta)
    this.placeTail()
    if (this.breath?.phase === 'play' && !this.menuOpen) {
      const dt = Math.min(0.05, (_delta || 16) / 1000)
      this.sniff = Math.max(0, (this.sniff || 0) - dt * 0.15)
      const stepped = stepBreath(this.breath, dt, !!this.holdingBreath)
      this.breath = stepped.state
      this.onBreathEvents(stepped.events)
      if (this.breath?.phase === 'play') this.syncBreathView()
    }
    this.placeArrow()
    const wobble = this.haunted() && !this.reducedMotion ? Math.sin(this.time.now / 85) * 1.1 : 0
    if (this.body?.visible) this.body.y = this.bodyHome + wobble
    if (this.comicOpen && this.capBody) this.capBody.y = this.capHome + wobble
  }

  haunted() {
    const id = BEATS[this.state.beat]?.id
    return id === 'clap' || id === 'play' || id === 'no-shot' || id === 'stare' || id === 'hope' || id === 'point' || id === 'shot'
  }

  placeArrow() {
    let show = false
    let x = 56
    let glyph = '◀'
    if (!this.pending && !this.comicOpen && !this.menuOpen) {
      const spot = markerTarget(this.state)
      if (spot) {
        const sx = spot.x - this.cameras.main.scrollX
        if (sx < 48) {
          show = true
          x = 56
          glyph = '◀'
        } else if (sx > W - 48) {
          show = true
          x = W - 56
          glyph = '▶'
        }
      }
    }
    if (show !== this.arrowOn) {
      this.arrowOn = show
      this.arrow.setVisible(show)
      if (show) this.arrow.setInteractive({ useHandCursor: true })
      else this.arrow.disableInteractive()
    }
    if (show) {
      this.arrow.setPosition(x, 560)
      this.arrow.setText(glyph)
    }
  }

  objectivePoint() {
    if (this.askOpen) return { x: 250, y: 760, kind: 'yes' }
    if (this.menuOpen) return { x: W / 2, y: 896, kind: 'close-menu' }
    if (this.huntOpen) return { x: this.huntClues?.[0]?.x || 180, y: this.huntClues?.[0]?.y || 980, kind: 'hunt' }
    if (this.breath) return { x: W / 2, y: 640, kind: 'breath', phase: this.breath.phase }
    if (this.comicOpen) return { x: 570, y: 1210, kind: 'page', page: this.comicPage }
    if (this.pending) return { x: 530, y: 1224, kind: 'read' }
    if (this.arrow.visible) return { x: this.arrow.x, y: this.arrow.y, kind: 'arrow' }
    const spot = markerTarget(this.state)
    if (!spot) return { x: W / 2, y: 900, kind: 'wander' }
    const sx = spot.x - this.cameras.main.scrollX
    const sy = spot.y - 150 - this.cameras.main.scrollY
    return { x: Phaser.Math.Clamp(sx, 40, W - 40), y: Phaser.Math.Clamp(sy, 180, 1000), kind: 'world', id: spot.id }
  }

  busy() {
    return this.walking
  }

  publish() {
    const params = new URLSearchParams(location.search)
    if (!params.has('playtest') && !params.has('shot')) return
    const scene = this
    window.__G03 = {
      scene: 'play',
      get state() { return scene.registry.get('state') },
      get page() { return scene.comicOpen ? scene.comicPage : -1 },
      objectivePoint: () => scene.objectivePoint(),
      busy: () => scene.busy(),
      beatId: () => {
        const state = scene.registry.get('state')
        if (state.done) return 'done'
        return BEATS[state.beat]?.id || 'done'
      },
      get line() {
        return {
          done: !!scene.typeDone,
          text: scene.typeTarget?.text || '',
          full: scene.typeFull || '',
        }
      },
      slamming: () => !!scene.panelSlamming,
      hunt: () => scene.huntOpen ? {
        found: [...(scene.registry.get('state').cluesFound || [])],
        lantern: { x: scene.lanternX, y: scene.lanternY },
        clues: scene.huntClues.map((clue) => ({ id: clue.id, x: clue.x, y: clue.y, found: clue.found })),
      } : null,
      get breath() {
        const round = scene.breath
        if (!round) return null
        return {
          phase: round.phase,
          t: round.t,
          breath: round.breath,
          suspicion: round.suspicion,
          fails: round.fails,
          holding: !!scene.holdingBreath,
        }
      },
    }
  }
}
