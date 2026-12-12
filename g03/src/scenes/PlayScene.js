import Phaser from 'phaser'
import { DRAW, drawLocation, paintSprite, spriteSize } from '../art.js'
import { createAudio } from '../audio.js'
import {
  ACTORS,
  BEATS,
  HOTSPOTS,
  LOCATIONS,
  STARTS,
  UI,
  arrivalX,
  baitHigh,
  beatIndex,
  canTravel,
  chapterOf,
  confirm,
  corpsePose,
  freshState,
  hintText,
  isVisible,
  layoutKey,
  markerTarget,
  moodFor,
  nextStep,
  placeLabel,
  saveGame,
  t,
  walkBounds,
  worldWidth,
} from '../logic.js'
import { GROUND, H, INK_N, PAPER, W, addLangSound, inkText, line, paperButton, speakerName } from '../ui.js'

const SPRITES = [
  'niwat', 'niwatRifle', 'boss', 'headman', 'hunter', 'doctor', 'villager', 'assistant',
  'corpseBound', 'corpseClap', 'corpsePoint', 'tigerCrouch', 'tigerDead',
  'bush', 'stretcher', 'table', 'gate', 'post',
]

function ensureSprite(scene, id) {
  const key = `sp-${id}`
  if (!scene.textures.exists(key)) {
    const size = spriteSize(id)
    const canvas = document.createElement('canvas')
    canvas.width = size.w
    canvas.height = size.h
    paintSprite(id, canvas.getContext('2d'), size.w, size.h)
    scene.textures.addCanvas(key, canvas)
  }
  return key
}

export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play')
  }

  create() {
    this.audio = this.registry.get('audio') || createAudio()
    this.registry.set('audio', this.audio)
    this.state = this.registry.get('state') || freshState()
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

    for (const id of SPRITES) ensureSprite(this, id)
    this.drawBackground()
    this.spawnPlayer()
    this.placeSpots()
    this.buildHud()
    this.buildSpeech()
    this.buildComic()
    this.buildMenu()
    this.refreshCopy()
    this.audio.setMuted(this.state.mute)
    this.audio.setMood(moodFor(this.state))

    const step = nextStep(this.state)
    if (step.type === 'read' && step.beat.kind === 'comic') this.openComic(step.beat, { type: 'read' })
    else if (step.type === 'read') this.openSpeech(step.beat, { type: 'read' })
    else this.refreshMarker()

    this.input.on('pointerdown', (pointer, over) => this.onWorld(pointer, over))
    this.input.on('pointermove', (pointer) => this.onDrag(pointer))
    this.publish()
    if (this.state.spawnFrom) {
      this.state = { ...this.state, spawnFrom: undefined }
      this.registry.set('state', this.state)
    }
  }

  drawBackground() {
    const worldW = worldWidth(this.locationId)
    const key = `bg-${this.layout}`
    if (!this.textures.exists(key)) {
      const canvas = document.createElement('canvas')
      canvas.width = Math.ceil(worldW / 2)
      canvas.height = 640
      const ctx = canvas.getContext('2d')
      ctx.scale(0.5, 0.5)
      drawLocation(ctx, this.locationId, baitHigh(this.state) ? 'high' : 'low')
      this.textures.addCanvas(key, canvas)
    }
    this.add.image(0, 0, key).setOrigin(0, 0).setScale(2).setDepth(0)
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

  spawnPlayer() {
    const rifle = this.locationId === 'path' || this.locationId === 'bait'
    const key = ensureSprite(this, rifle ? 'niwatRifle' : 'niwat')
    this.pScale = 1.02
    this.player = this.add.image(this.playerStart(), GROUND, key).setOrigin(0.5, 1).setScale(this.pScale).setDepth(GROUND)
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
    const bush = this.actors.find((actor) => actor.spot.id === 'bush')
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
    const image = this.add.image(spot.x, spot.y, ensureSprite(this, 'post')).setOrigin(0.5, 1).setScale(1.15).setDepth(spot.y)
    const label = inkText(this, spot.x, spot.y - 150, '', 22, {
      originX: 0.5, originY: 1, scroll: 1, depth: spot.y + 2, bold: true, align: 'center',
    })
    const back = this.add.rectangle(spot.x, spot.y - 168, 180, 36, PAPER).setStrokeStyle(2, INK_N).setDepth(spot.y + 1)
    this.labels.push({
      label,
      back,
      textOf: (lang) => (lang === 'th' ? 'ไป ' : 'To ') + LOCATIONS[spot.to].name[lang],
    })
    this.actors.push({ spot, image })
  }

  addActor(spot) {
    const key = this.spriteFor(spot)
    const scale = 0.96 * (spot.scale || 1)
    const image = this.add.image(spot.x, spot.y, ensureSprite(this, key)).setOrigin(0.5, 1).setScale(scale).setDepth(spot.y)
    const namePair = spot.actor ? ACTORS[spot.actor] : null
    let label = null
    let back = null
    if (namePair) {
      const top = spot.y - image.displayHeight - 8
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
    if (spot.id === 'party') return 'assistant'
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
      onMenu: () => this.openMenu(),
    })
    this.hintBar = this.add.rectangle(W / 2, 1208, W - 28, 128, PAPER).setStrokeStyle(4, INK_N).setScrollFactor(0).setDepth(1800)
    this.hintText = inkText(this, W / 2, 1208, '', 26, {
      originX: 0.5, originY: 0.5, depth: 1801, align: 'center', wrap: 640,
    })
    this.marker = this.add.circle(0, 0, 54, 0x8a3030, 0).setStrokeStyle(7, 0x8a3030).setDepth(3000).setVisible(false)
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
    this.box = this.add.rectangle(W / 2, 990, W - 32, 520, PAPER)
      .setStrokeStyle(5, INK_N)
      .setScrollFactor(0)
      .setDepth(1900)
      .setVisible(false)
      .setInteractive()
    this.box.on('pointerdown', () => this.confirmSpeech())
    this.box.disableInteractive()
    this.speaker = inkText(this, 56, 760, '', 28, { depth: 1902, bold: true })
    this.body = inkText(this, 56, 820, '', 30, { depth: 1902, wrap: 610, leading: 8 })
    this.cont = paperButton(this, 520, 1204, 280, 72, '', () => this.confirmSpeech(), 1903)
    this.speaker.setVisible(false)
    this.body.setVisible(false)
    this.setButton(this.cont, false)
  }

  buildComic() {
    this.comicRoot = this.add.container(0, 0).setDepth(2000).setScrollFactor(0).setVisible(false)
    const dim = this.add.rectangle(W / 2, H / 2, W, H, 0x100e0c).setScrollFactor(0).setInteractive()
    this.comicDim = dim
    this.panelImage = this.add.image(W / 2, 470, ensureSprite(this, 'post')).setScrollFactor(0)
    this.capBack = this.add.rectangle(W / 2, 980, W - 28, 300, PAPER).setStrokeStyle(4, INK_N).setScrollFactor(0)
    this.capSpeaker = inkText(this, 48, 860, '', 26, { depth: 2002, bold: true })
    this.capBody = inkText(this, 48, 908, '', 28, { depth: 2002, wrap: 630, leading: 6 })
    this.pageLabel = inkText(this, W / 2, 188, '', 22, {
      originX: 0.5, depth: 2002, color: '#f4efe6', align: 'center',
    })
    this.backBtn = paperButton(this, 130, 1210, 180, 70, '', () => this.comicBack(), 2003)
    this.zoomBtn = paperButton(this, 360, 1210, 160, 70, '', () => this.toggleZoom(), 2003)
    this.nextBtn = paperButton(this, 570, 1210, 220, 70, '', () => this.comicNext(), 2003)
    this.comicRoot.add([dim, this.panelImage, this.capBack, this.capSpeaker, this.capBody, this.pageLabel, this.backBtn.rect, this.backBtn.text, this.zoomBtn.rect, this.zoomBtn.text, this.nextBtn.rect, this.nextBtn.text])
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
    const card = this.add.rectangle(W / 2, 700, 560, 460, PAPER).setStrokeStyle(5, INK_N).setScrollFactor(0)
    this.menuTitle = inkText(this, W / 2, 520, '', 36, { originX: 0.5, depth: 3002, bold: true, align: 'center' })
    this.menuRestart = paperButton(this, W / 2, 640, 400, 76, '', () => this.openAsk(), 3002)
    this.menuTitleBtn = paperButton(this, W / 2, 740, 400, 76, '', () => this.scene.start('title'), 3002)
    this.menuClose = paperButton(this, W / 2, 840, 400, 76, '', () => this.closeMenu(), 3002)
    this.menuLayer.add([dim, card, this.menuTitle, this.menuRestart.rect, this.menuRestart.text, this.menuTitleBtn.rect, this.menuTitleBtn.text, this.menuClose.rect, this.menuClose.text])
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
    this.playerLabel.setText(ACTORS.niwat[lang])
    for (const item of this.labels) {
      const value = item.textOf(lang)
      item.label.setText(value)
      if (item.back) item.back.width = Math.max(120, value.length * 16 + 28)
    }
    this.chrome.paint()
    if (this.speech) this.renderSpeech()
    if (this.comicOpen) this.renderComic()
    if (this.menuOpen) this.paintMenu()
    if (this.askOpen) this.paintAsk()
    this.cont.setLabel(UI.tapContinue[lang])
  }

  renderSpeech() {
    const lang = this.state.lang
    this.speaker.setText(speakerName(this.speech.speaker, lang))
    const text = line(this.speech.text, lang)
    const size = text.length > 190 ? 26 : text.length > 110 ? 30 : 34
    this.body.setStyle({
      fontFamily: 'Sarabun, sans-serif',
      fontSize: `${size}px`,
      color: '#140e0a',
      wordWrap: { width: 610, useAdvancedWrap: true },
      lineSpacing: 6,
    })
    this.body.setText(text)
    this.cont.setLabel(UI.tapContinue[lang])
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
    this.speech = { speaker: spot.actor || 'narrator', text }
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
  }

  closeSpeech() {
    this.speech = null
    this.box.setVisible(false).disableInteractive()
    this.speaker.setVisible(false)
    this.body.setVisible(false)
    this.setButton(this.cont, false)
    this.hintBar.setVisible(true)
    this.hintText.setVisible(true)
  }

  confirmSpeech() {
    if (!this.pending || this.comicOpen || this.menuOpen || this.askOpen) return
    if (this.confirmFrame === this.game.loop.frame) return
    this.confirmFrame = this.game.loop.frame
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
    if (step.type === 'read' && step.beat.kind === 'comic') this.openComic(step.beat, { type: 'read' })
    else if (step.type === 'read') this.openSpeech(step.beat, { type: 'read' })
    else this.refreshMarker()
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
    this.renderComic()
  }

  renderComic() {
    if (!this.comicOpen) return
    const lang = this.state.lang
    const pages = this.comicBeat.pages
    const page = pages[this.comicPage]
    const key = `comic-${page.art}`
    if (!this.textures.exists(key)) {
      const canvas = document.createElement('canvas')
      canvas.width = 680
      canvas.height = 720
      DRAW[page.art](canvas.getContext('2d'), 680, 720)
      this.textures.addCanvas(key, canvas)
    }
    this.panelImage.setTexture(key)
    this.panelImage.setDisplaySize(680, 720)
    this.baseScaleX = this.panelImage.scaleX
    this.baseScaleY = this.panelImage.scaleY
    this.panelImage.setPosition(W / 2, 470)
    this.zoomed = false
    this.capSpeaker.setText(speakerName(page.speaker || this.comicBeat.speaker || 'narrator', lang))
    const text = line(page.text, lang)
    const size = text.length > 180 ? 24 : 28
    this.capBody.setStyle({
      fontFamily: 'Sarabun, sans-serif',
      fontSize: `${size}px`,
      color: '#140e0a',
      wordWrap: { width: 630, useAdvancedWrap: true },
      lineSpacing: 5,
    })
    this.capBody.setText(text)
    this.pageLabel.setText(`${UI.page[lang]} ${this.comicPage + 1} / ${pages.length}`)
    this.backBtn.setLabel(UI.back[lang])
    this.zoomBtn.setLabel(UI.zoomIn[lang])
    this.nextBtn.setLabel(this.comicPage === pages.length - 1 ? UI.onward[lang] : UI.next[lang])
    this.audio.cue(page.art)
  }

  comicBack() {
    if (!this.comicOpen || this.comicPage === 0) return
    this.comicPage -= 1
    this.renderComic()
  }

  comicNext() {
    if (!this.comicOpen) return
    if (this.confirmFrame === this.game.loop.frame) return
    this.confirmFrame = this.game.loop.frame
    const pages = this.comicBeat.pages
    if (this.comicPage < pages.length - 1) {
      this.comicPage += 1
      this.renderComic()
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
    if (!this.comicOpen) return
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

  refreshMarker() {
    const spot = this.pending || this.comicOpen ? null : markerTarget(this.state)
    if (!spot) {
      this.marker.setVisible(false)
      return
    }
    this.marker.setPosition(spot.x, spot.y - 170)
    this.marker.setVisible(true)
  }

  onWorld(pointer, over) {
    this.audio.unlock()
    if (over?.length) return
    if (this.menuOpen || this.askOpen || this.comicOpen || this.pending) return
    if (pointer.y < 160 || pointer.y > 1140) return
    const spot = this.hitSpot(pointer.worldX, pointer.worldY)
    if (spot) this.onHotspot(spot)
    else if (pointer.worldY > 780) this.walkTo(pointer.worldX)
  }

  hitSpot(x, y) {
    const step = nextStep(this.state)
    let best = null
    let bestD = 130 * 130
    for (const spot of this.spots) {
      const dx = spot.x - x
      const dy = spot.y - 110 - y
      const d = dx * dx + dy * dy
      const prefer = (step.type === 'act' && step.hotspot === spot.id) || (step.type === 'go' && spot.to === step.to)
      if (prefer && d < 170 * 170) return spot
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
    this.player.setScale(x < this.player.x ? -this.pScale : this.pScale, this.pScale)
  }

  walkTo(x, done) {
    const bounds = walkBounds(this.state)
    const dest = Phaser.Math.Clamp(x, bounds.min, bounds.max)
    const token = (this.walkToken = (this.walkToken || 0) + 1)
    if (this.walkTween) this.walkTween.stop()
    this.face(dest)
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

  openMenu() {
    this.menuOpen = true
    this.menuLayer.setVisible(true)
    this.menuDim.setInteractive()
    this.setButton(this.menuRestart, true)
    this.setButton(this.menuTitleBtn, true)
    this.setButton(this.menuClose, true)
    this.paintMenu()
  }

  closeMenu() {
    this.menuOpen = false
    this.menuLayer.setVisible(false)
    this.menuDim.disableInteractive()
    this.setButton(this.menuRestart, false)
    this.setButton(this.menuTitleBtn, false)
    this.setButton(this.menuClose, false)
  }

  paintMenu() {
    const lang = this.state.lang
    this.menuTitle.setText(UI.menu[lang])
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
    const next = freshState({ lang: this.state.lang, mute: this.state.mute })
    this.registry.set('state', next)
    saveGame(localStorage, next)
    this.scene.restart()
  }

  update(_time, _delta) {
    const worldW = worldWidth(this.locationId)
    const max = Math.max(0, worldW - W)
    const goal = Phaser.Math.Clamp(this.player.x - W / 2, 0, max)
    this.cameras.main.scrollX += (goal - this.cameras.main.scrollX) * 0.16
    this.cameras.main.scrollY = 0
    if (this.walking) this.player.y = GROUND + Math.sin(this.time.now / 70) * 5
    const labelY = this.player.y - this.player.displayHeight - 18
    this.playerLabel.setPosition(this.player.x, labelY)
    this.playerBack.setPosition(this.player.x, labelY)
    this.audio.pulse(this.time.now)
    this.placeArrow()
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
    if (this.menuOpen) return { x: W / 2, y: 840, kind: 'close-menu' }
    if (this.comicOpen) return { x: 570, y: 1210, kind: 'page', page: this.comicPage }
    if (this.pending) return { x: 520, y: 1204, kind: 'read' }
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
    }
  }
}
