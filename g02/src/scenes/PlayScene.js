import Phaser from 'phaser'
import { ensureTextures, paintLeafPlate, paintMarket, slabTexture } from '../art.js'
import { createAudio } from '../audio.js'
import {
  ORIGINAL_WIDTH,
  PLAY_LEFT,
  PLAY_RIGHT,
  SLAB_H,
  WORLD_W,
  baseSlab,
  clampSlabX,
  formatScore,
  nextCombo,
  perfectLabel,
  readBest,
  readLang,
  resolveDrop,
  slabKind,
  slideStep,
  speedForHeight,
  t,
  widthForNextSlab,
  writeBest,
} from '../logic.js'
import { COL, hitRect, text } from '../ui.js'

const BASE_Y = 1088
const FOCUS_Y = 760
const DROP_GAP = 10
const POOL_TRIM = 10

function showSlab(img, kind, texX, w) {
  img.setTexture(slabTexture(kind))
  img.setOrigin(0, 0.5)
  img.setCrop(texX, 0, w, SLAB_H)
}

export class PlayScene extends Phaser.Scene {
  constructor() {
    super('play')
  }

  create() {
    this.audio = this.registry.get('audio') || createAudio()
    this.registry.set('audio', this.audio)
    this.lang = this.registry.get('lang') || readLang()
    this.reduced = !!this.registry.get('reducedMotion')
    this.bestAtStart = readBest()
    this.best = this.bestAtStart
    this.height = 0
    this.combo = 0
    this.mode = 'play'
    this.dir = 1
    this.slabs = []
    this.trimPool = []
    this.ending = false
    this.nextWidth = ORIGINAL_WIDTH

    ensureTextures(this)
    this.bg = this.add.graphics().setDepth(0)
    this.paintBg()

    this.world = this.add.container(0, 0).setDepth(4)
    this.leaf = this.add.graphics()
    this.world.add(this.leaf)

    this.buildHud()
    this.buildPools()
    this.placeBase()
    this.spawnMover()

    this.input.on('pointerdown', (pointer) => this.onDown(pointer))
    if (this.input.keyboard) {
      this.input.keyboard.on('keydown-SPACE', () => this.tryDrop())
    }
    this.publish()
  }

  paintBg() {
    this.bg.clear()
    paintMarket(this.bg, this.height)
  }

  buildHud() {
    const panel = this.add.graphics().setDepth(20)
    panel.fillStyle(COL.cream, 0.94)
    panel.fillRoundedRect(16, 16, 688, 92, 24)
    panel.lineStyle(3, COL.ink, 1)
    panel.strokeRoundedRect(16, 16, 688, 92, 24)

    this.muteBtn = this.add.container(64, 62).setDepth(24)
    this.muteG = this.add.graphics()
    const muteHit = hitRect(this, 0, 0, 72, 56)
    this.muteBtn.add([this.muteG, muteHit])
    muteHit.on('pointerdown', (pointer) => {
      pointer.event?.stopPropagation?.()
      this.toggleMute()
    })
    this.drawMute()

    this.heightLabel = text(this, 360, 46, t('height', this.lang), 18, COL.canalCss, { weight: '500' }).setDepth(22)
    this.scoreText = text(this, 360, 78, '0', 36, COL.inkCss).setDepth(22)
    this.comboText = text(this, 640, 62, '', 22, COL.mangoCss, { originX: 1 }).setDepth(22)
    this.hint = text(this, 360, 1228, t('tapDrop', this.lang), 24, COL.creamCss, {
      stroke: COL.canalCss,
      strokeWidth: 6,
    }).setDepth(22)
  }

  buildPools() {
    this.cream = this.add
      .particles(0, 0, 'cream', {
        speed: { min: 40, max: 180 },
        angle: { min: 200, max: 340 },
        scale: { start: 0.9, end: 0 },
        lifespan: 420,
        gravityY: 280,
        emitting: false,
      })
      .setDepth(12)
    this.mangoBits = this.add
      .particles(0, 0, 'mango-bit', {
        speed: { min: 50, max: 160 },
        angle: { min: 210, max: 330 },
        scale: { start: 0.8, end: 0 },
        lifespan: 380,
        gravityY: 320,
        emitting: false,
      })
      .setDepth(12)

    for (let i = 0; i < POOL_TRIM; i++) {
      const img = this.add.image(0, 0, 'slab-rice').setVisible(false).setActive(false).setDepth(8)
      img.setOrigin(0, 0.5)
      this.trimPool.push(img)
      this.world.add(img)
    }
  }

  placeBase() {
    const base = baseSlab()
    const slab = this.makeSlab(base.x, BASE_Y, base.w, 0, 0)
    this.slabs.push(slab)
    this.top = slab
    this.redrawLeaf()
  }

  redrawLeaf() {
    this.leaf.clear()
    paintLeafPlate(this.leaf, WORLD_W / 2, BASE_Y + 28, Math.max(this.top.w, 220))
  }

  makeSlab(x, y, w, kindIndex, texX) {
    const kind = slabKind(kindIndex)
    const img = this.add.image(x, y, slabTexture(kind))
    showSlab(img, kind, texX, w)
    this.world.add(img)
    return { img, x, y, w, kind, kindIndex, texX }
  }

  spawnMover() {
    const nextIndex = this.height + 1
    const w = this.nextWidth
    const y = this.top.y - SLAB_H - DROP_GAP
    const x = this.dir > 0 ? PLAY_LEFT : PLAY_RIGHT - w
    const texX = (ORIGINAL_WIDTH - w) / 2
    this.mover = this.makeSlab(x, y, w, nextIndex, texX)
    this.speed = speedForHeight(this.height)
    this.mode = 'play'
  }

  update(_time, delta) {
    if (this.mode !== 'play' || !this.mover) return
    const dt = Math.min(0.032, delta / 1000)
    const stepped = slideStep(this.mover.x, this.dir, this.speed, dt, this.mover.w)
    this.dir = stepped.dir
    this.mover.x = stepped.x
    this.mover.img.x = stepped.x
  }

  onDown(pointer) {
    if (this.muteBtn.getBounds().contains(pointer.x, pointer.y)) return
    this.tryDrop()
  }

  tryDrop() {
    if (this.mode !== 'play' || !this.mover || this.ending) return
    this.audio.resume()
    this.mode = 'resolve'
    const result = resolveDrop(
      { x: this.mover.x, w: this.mover.w },
      { x: this.top.x, w: this.top.w },
    )
    if (result.miss) {
      this.failDrop(result)
      return
    }
    this.landDrop(result)
  }

  landDrop(result) {
    const mover = this.mover
    this.mover = null
    const placedW = result.slab.w
    const placedX = clampSlabX(result.slab.x, placedW)
    const texX = result.perfect
      ? mover.texX
      : Phaser.Math.Clamp(mover.texX + (placedX - mover.x), 0, ORIGINAL_WIDTH - placedW)

    mover.x = placedX
    mover.w = placedW
    mover.texX = texX
    mover.img.x = placedX
    showSlab(mover.img, mover.kind, texX, placedW)
    this.slabs.push(mover)
    this.top = mover
    this.height += 1
    this.combo = nextCombo(this.combo, result.perfect)
    this.nextWidth = widthForNextSlab(placedW, this.combo)
    this.scoreText.setText(formatScore(this.height))
    this.comboText.setText(this.combo >= 2 ? `×${this.combo}` : '')
    if (this.height > this.best) {
      this.best = this.height
      writeBest(this.height)
      this.scoreText.setColor(COL.mangoCss)
    }

    this.audio.drop()
    this.splash(placedX + placedW / 2, mover.y, mover.kind)
    this.buzz()

    if (result.perfect) {
      this.audio.perfect(this.combo)
      this.showPerfect()
      if (this.combo > 0 && this.combo % 3 === 0 && this.nextWidth > placedW) this.audio.grow()
    } else {
      for (const trim of result.trims) this.dropTrim(trim, mover)
      this.audio.trim()
      this.shake()
    }

    this.redrawLeaf()
    this.followStack()
    this.paintBg()
    this.time.delayedCall(this.reduced ? 40 : 90, () => {
      if (this.ending) return
      this.spawnMover()
    })
  }

  failDrop(result) {
    this.ending = true
    this.mode = 'over'
    const mover = this.mover
    this.mover = null
    this.audio.miss()
    this.shake(true)
    if (mover) {
      this.dropTrim({ x: mover.x, w: mover.w, side: result.trims[0]?.side || 1 }, mover, true)
      mover.img.setVisible(false)
    }
    const best = writeBest(this.height)
    this.audio.over()
    this.time.delayedCall(this.reduced ? 280 : 720, () => {
      this.scene.start('over', {
        score: this.height,
        best,
        isNew: this.height > this.bestAtStart,
        lang: this.lang,
      })
    })
  }

  dropTrim(trim, source, whole = false) {
    const img = this.trimPool.find((item) => !item.active)
    if (!img) return
    const texX = Phaser.Math.Clamp(source.texX + (trim.x - source.x), 0, Math.max(0, ORIGINAL_WIDTH - trim.w))
    showSlab(img, source.kind, texX, trim.w)
    img.setPosition(trim.x, source.y)
    img.setAngle(0)
    img.setAlpha(1)
    img.setVisible(true)
    img.setActive(true)
    const dir = trim.side || 1
    if (this.reduced) {
      this.tweens.add({
        targets: img,
        alpha: 0,
        y: source.y + 80,
        duration: 280,
        onComplete: () => this.releaseTrim(img),
      })
      return
    }
    this.tweens.add({
      targets: img,
      x: trim.x + dir * (whole ? 40 : 70),
      y: source.y + 420,
      angle: dir * (whole ? 50 : 78),
      alpha: 0.15,
      duration: whole ? 640 : 520,
      ease: 'Cubic.easeIn',
      onComplete: () => this.releaseTrim(img),
    })
  }

  releaseTrim(img) {
    img.setVisible(false)
    img.setActive(false)
    img.setAngle(0)
    img.setCrop()
  }

  splash(x, y, kind) {
    if (this.reduced) return
    const sy = y + this.world.y
    this.cream.explode(10, x, sy)
    if (kind === 'mango') this.mangoBits.explode(4, x, sy)
  }

  shake(hard = false) {
    if (this.reduced) return
    this.cameras.main.shake(hard ? 180 : 90, hard ? 0.01 : 0.004)
  }

  buzz() {
    if (this.reduced) return
    try {
      navigator.vibrate?.(15)
    } catch {
      /* optional */
    }
  }

  showPerfect() {
    const label = perfectLabel(this.combo, this.lang)
    const popup = text(this, 360, 220, label, 40, COL.creamCss, {
      stroke: COL.canalCss,
      strokeWidth: 8,
    }).setDepth(30)
    if (this.reduced) {
      this.time.delayedCall(520, () => popup.destroy())
      return
    }
    popup.setScale(0.7)
    this.tweens.add({ targets: popup, scale: 1, duration: 160, ease: 'Back.easeOut' })
    this.tweens.add({
      targets: popup,
      y: 170,
      alpha: 0,
      delay: 420,
      duration: 220,
      onComplete: () => popup.destroy(),
    })
  }

  followStack() {
    const topY = this.top.y
    const target = topY < FOCUS_Y ? FOCUS_Y - topY : 0
    if (this.reduced) {
      this.world.y = target
      return
    }
    this.tweens.add({
      targets: this.world,
      y: target,
      duration: 280,
      ease: 'Sine.easeOut',
    })
  }

  toggleMute() {
    this.audio.resume()
    this.audio.toggle()
    this.drawMute()
    if (!this.audio.muted) this.audio.tap()
  }

  drawMute() {
    const g = this.muteG
    g.clear()
    g.fillStyle(COL.ink, 1)
    g.fillCircle(0, 0, 24)
    g.fillStyle(COL.cream, 1)
    g.fillRoundedRect(-12, -5, 7, 10, 2)
    g.fillTriangle(-6, -6, -6, 6, 5, 10)
    g.fillTriangle(-6, -6, 5, 10, 5, -10)
    g.lineStyle(2.5, COL.cream, 1)
    if (this.audio.muted) {
      g.beginPath()
      g.moveTo(8, -8)
      g.lineTo(16, 8)
      g.moveTo(16, -8)
      g.lineTo(8, 8)
      g.strokePath()
    } else {
      g.beginPath()
      g.arc(6, 0, 7, -0.8, 0.8, false)
      g.strokePath()
    }
  }

  debugDrop(offset = 0) {
    if (this.mode !== 'play' || !this.mover) return this.debugState()
    const target = this.top.x + (this.top.w - this.mover.w) / 2 + offset
    this.mover.x = clampSlabX(target, this.mover.w)
    this.mover.img.x = this.mover.x
    this.tryDrop()
    return this.debugState()
  }

  debugState() {
    return {
      mode: this.mode,
      height: this.height,
      combo: this.combo,
      width: this.top?.w,
      nextWidth: this.nextWidth,
      moverX: this.mover?.x ?? null,
      lang: this.lang,
    }
  }

  publish() {
    const scene = this
    window.__G02 = {
      ...(window.__G02 || {}),
      scene: () => 'play',
      drop: () => {
        scene.tryDrop()
        return scene.debugState()
      },
      dropPerfect: () => scene.debugDrop(0),
      dropOffset: (dx) => scene.debugDrop(dx),
      miss: () => {
        if (!scene.mover || !scene.top) return scene.debugState()
        scene.mover.x = scene.top.x - scene.mover.w - 8
        scene.mover.img.x = scene.mover.x
        scene.tryDrop()
        return scene.debugState()
      },
      state: () => scene.debugState(),
    }
  }
}
