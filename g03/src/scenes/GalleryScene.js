import Phaser from 'phaser'
import { queuePlates } from '../art.js'
import { createAudio } from '../audio.js'
import {
  UI,
  chapterEntries,
  galleryEntries,
  isChapterUnlocked,
  jumpToChapterState,
  saveGame,
} from '../logic.js'
import { H, INK, INK_N, PAPER, W, addLangSound, inkText, paperButton } from '../ui.js'

const HEADER = 184
const TOP = 200
const MARGIN = 28
const GAP = 16
const FRAME_W = (W - MARGIN * 2 - GAP) / 2
const FRAME_H = 300
const ROW = FRAME_H + 56

export class GalleryScene extends Phaser.Scene {
  constructor() {
    super('gallery')
  }

  init(data = {}) {
    this.mode = data.mode === 'chapters' ? 'chapters' : 'gallery'
    this.returnTo = data.from === 'play' || data.from === 'end' ? data.from : 'title'
  }

  preload() {
    queuePlates(this.load, this.textures)
  }

  create() {
    this.audio = this.registry.get('audio') || createAudio()
    this.registry.set('audio', this.audio)
    this.state = this.registry.get('state')
    this.reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false
    this.viewerOpen = false
    this.zoomed = false
    this.plateIndex = 0
    this.gesture = null
    this.controls = new Set()
    this.cells = []
    this.rows = []

    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0a0a)
    this.add.rectangle(W / 2, HEADER / 2, W, HEADER, PAPER).setDepth(40)
    this.add.rectangle(W / 2, HEADER, W, 8, INK_N).setDepth(40)
    this.heading = inkText(this, W / 2, 100, '', 32, {
      originX: 0.5, originY: 0, depth: 42, bold: true, align: 'center',
    })
    this.count = inkText(this, W / 2, 142, '', 22, {
      originX: 0.5, originY: 0, depth: 42, align: 'center', color: '#3a2a22',
    })
    this.back = paperButton(this, 400, 46, 140, 58, '', () => this.onBack(), 42)
    this.controls.add(this.back.rect)
    this.chrome = addLangSound(this, {
      depth: 42,
      onLang: (lang) => this.setLang(lang),
      onSound: () => this.toggleSound(),
      onHaptics: () => this.toggleHaptics(),
    })
    for (const button of [this.chrome.th, this.chrome.en, this.chrome.sound, this.chrome.haptics]) {
      this.controls.add(button.rect)
    }

    if (this.mode === 'chapters') this.buildChapters()
    else this.buildGallery()

    this.refresh()
    this.publish()
    if (!this.reduced) this.cameras.main.fadeIn(180, 0x0a, 0x0a, 0x0a)
    this.input.on('pointerdown', (pointer) => {
      this.audio.unlock()
      this.beginGesture(pointer)
    })
    this.input.on('pointermove', (pointer) => this.moveGesture(pointer))
    this.input.on('pointerup', (pointer) => this.endGesture(pointer))
  }

  buildGallery() {
    this.grid = this.add.container(0, 0).setDepth(6)
    const entries = galleryEntries(this.state)
    entries.forEach((entry, index) => {
      const col = index % 2
      const row = Math.floor(index / 2)
      const x = MARGIN + FRAME_W / 2 + col * (FRAME_W + GAP)
      const y = TOP + FRAME_H / 2 + row * ROW
      const frame = this.add.rectangle(x, y, FRAME_W - 8, FRAME_H, entry.unlocked ? 0x0a0a0a : 0x111111)
        .setStrokeStyle(4, 0xf3f3f0)
      const label = inkText(this, x, y + FRAME_H / 2 + 8, '', 20, {
        originX: 0.5, originY: 0, align: 'center', wrap: FRAME_W - 12, color: '#f3f3f0',
      })
      let image = null
      let lock = null
      if (entry.unlocked && this.textures.exists(`comic-${entry.id}`)) {
        image = this.add.image(x, y, `comic-${entry.id}`)
        const maxW = FRAME_W - 24
        const maxH = FRAME_H - 20
        image.setScale(Math.min(maxW / image.width, maxH / image.height))
      } else if (!entry.unlocked) {
        lock = inkText(this, x, y, '???', 42, {
          originX: 0.5, originY: 0.5, color: '#f3f3f0', bold: true, align: 'center',
        })
      }
      const parts = [frame]
      if (image) parts.push(image)
      if (lock) parts.push(lock)
      parts.push(label)
      this.grid.add(parts)
      this.cells.push({ id: entry.id, x, y, w: FRAME_W - 8, h: FRAME_H, unlocked: entry.unlocked, label, entry })
    })
    const rows = Math.ceil(entries.length / 2)
    this.gridMax = Math.max(0, TOP + rows * ROW - (H - 16))
    const maskG = this.make.graphics({ add: false })
    maskG.fillStyle(0xffffff)
    maskG.fillRect(0, HEADER, W, H - HEADER)
    this.grid.setMask(maskG.createGeometryMask())

    this.viewer = this.add.container(0, 0).setDepth(30).setVisible(false)
    const veil = this.add.rectangle(W / 2, (H + HEADER) / 2, W, H - HEADER, 0x0a0a0a).setOrigin(0.5)
    veil.setInteractive()
    this.viewerBg = veil
    this.plate = this.add.image(W / 2, 500, 'comic-title')
    this.capBack = this.add.rectangle(W / 2, 980, W - 28, 240, PAPER).setStrokeStyle(4, INK_N)
    this.plateTitle = inkText(this, 48, 876, '', 24, { depth: 32, bold: true, wrap: 500 })
    this.caption = inkText(this, 48, 916, '', 24, { depth: 32, wrap: 630, leading: 4 })
    this.plateCount = inkText(this, 670, 876, '', 20, { originX: 1, originY: 0, depth: 32, color: '#3a2a22' })
    this.prevBtn = paperButton(this, 180, 1208, 250, 72, '', () => this.flip(-1), 32)
    this.nextBtn = paperButton(this, 540, 1208, 250, 72, '', () => this.flip(1), 32)
    this.controls.add(this.prevBtn.rect)
    this.controls.add(this.nextBtn.rect)
    this.viewer.add([
      veil, this.plate, this.capBack, this.plateTitle, this.caption, this.plateCount,
      this.prevBtn.rect, this.prevBtn.text, this.nextBtn.rect, this.nextBtn.text,
    ])
    this.unlocked = entries.filter((entry) => entry.unlocked)
  }

  buildChapters() {
    this.list = this.add.container(0, 0).setDepth(6)
    const entries = chapterEntries(this.state)
    entries.forEach((entry, index) => {
      const y = 236 + index * 96
      const rect = this.add.rectangle(W / 2, y, 660, 84, entry.unlocked ? PAPER : 0x161616)
        .setStrokeStyle(4, entry.unlocked ? INK_N : 0x8a8a8a)
        .setInteractive({ useHandCursor: true })
      const name = inkText(this, 56, y, '', 28, {
        originY: 0.5, bold: true, color: entry.unlocked ? INK : '#8a8a8a',
      })
      const hint = inkText(this, 664, y, '', 20, {
        originX: 1, originY: 0.5, color: '#8a8a8a',
      })
      hint.setVisible(!entry.unlocked)
      rect.on('pointerdown', () => this.openChapter(entry.id))
      this.list.add([rect, name, hint])
      this.rows.push({ id: entry.id, x: W / 2, y, unlocked: entry.unlocked, name, hint, rect })
    })
  }

  refresh() {
    const lang = this.state.lang
    this.back.setLabel(UI.back[lang])
    this.chrome.paint()
    if (this.mode === 'chapters') {
      const open = this.rows.filter((row) => row.unlocked).length
      this.heading.setText(UI.chapters[lang])
      this.count.setText(`${UI.chaptersOpen[lang]} ${open}/${this.rows.length}`)
      for (const row of this.rows) {
        const entry = chapterEntries(this.state).find((item) => item.id === row.id)
        row.name.setText(lang === 'th' ? entry.titleTh : entry.titleEn)
        row.hint.setText(UI.lockedChapter[lang])
      }
      return
    }
    const entries = galleryEntries(this.state)
    const open = entries.filter((entry) => entry.unlocked).length
    this.heading.setText(UI.gallery[lang])
    this.count.setText(`${UI.panelsOpen[lang]} ${open}/${entries.length}`)
    for (const cell of this.cells) {
      const entry = entries.find((item) => item.id === cell.id)
      cell.entry = entry
      cell.label.setText(entry.unlocked ? (lang === 'th' ? entry.titleTh : entry.titleEn) : '')
    }
    this.prevBtn?.setLabel(UI.prev[lang])
    this.nextBtn?.setLabel(UI.next[lang])
    if (this.viewerOpen) this.showPlate()
  }

  beginGesture(pointer) {
    const hits = this.input.hitTestPointer(pointer)
    if (hits.some((obj) => this.controls.has(obj))) {
      this.gesture = null
      return
    }
    if (this.viewerOpen) {
      this.gesture = { kind: 'plate', x: pointer.x, y: pointer.y }
      return
    }
    if (this.mode === 'gallery' && pointer.y > HEADER) {
      this.gesture = { kind: 'grid', x: pointer.x, y: pointer.y, gy: this.grid.y, moved: false }
    } else {
      this.gesture = null
    }
  }

  moveGesture(pointer) {
    if (!this.gesture || this.gesture.kind !== 'grid') return
    const dy = pointer.y - this.gesture.y
    if (Math.abs(dy) > 10) this.gesture.moved = true
    if (!this.gesture.moved) return
    this.grid.y = Phaser.Math.Clamp(this.gesture.gy + dy, -this.gridMax, 0)
  }

  endGesture(pointer) {
    const gesture = this.gesture
    this.gesture = null
    if (!gesture) return
    const dx = pointer.x - gesture.x
    const dy = pointer.y - gesture.y
    if (gesture.kind === 'grid') {
      if (gesture.moved) return
      const cell = this.cellAt(pointer.x, pointer.y)
      if (cell?.unlocked) this.openPlate(cell.id)
      return
    }
    if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.2) this.flip(dx < 0 ? 1 : -1)
    else if (Math.hypot(dx, dy) < 14 && pointer.y < 860 && pointer.y > HEADER) this.toggleZoom()
  }

  cellAt(x, y) {
    if (y < HEADER) return null
    for (const cell of this.cells) {
      const sy = cell.y + this.grid.y
      const top = sy - cell.h / 2
      const bottom = sy + cell.h / 2 + 44
      if (Math.abs(x - cell.x) <= cell.w / 2 && y >= top && y <= bottom) return cell
    }
    return null
  }

  openPlate(id) {
    const index = this.unlocked.findIndex((entry) => entry.id === id)
    if (index < 0) return
    this.plateIndex = index
    this.zoomed = false
    this.viewerOpen = true
    this.viewer.setVisible(true)
    this.grid.setVisible(false)
    this.showPlate()
    this.publish()
  }

  closePlate() {
    this.viewerOpen = false
    this.zoomed = false
    this.viewer.setVisible(false)
    this.grid.setVisible(true)
    this.publish()
  }

  showPlate() {
    const entry = this.unlocked[this.plateIndex]
    if (!entry) return
    const lang = this.state.lang
    if (this.textures.exists(`comic-${entry.id}`)) this.plate.setTexture(`comic-${entry.id}`)
    this.fitScale = Math.min(660 / this.plate.width, 560 / this.plate.height)
    this.plate.setPosition(W / 2, 500).setScale(this.zoomed ? this.fitScale * 1.45 : this.fitScale)
    const caption = lang === 'th' ? entry.captionTh : entry.captionEn
    const size = caption.length > 170 ? 22 : 24
    this.plateTitle.setText(lang === 'th' ? entry.titleTh : entry.titleEn)
    this.caption.setStyle({
      fontFamily: 'Sarabun, sans-serif',
      fontSize: `${size}px`,
      color: INK,
      wordWrap: { width: 630, useAdvancedWrap: true },
      lineSpacing: 4,
    })
    this.caption.setText(caption)
    this.plateCount.setText(`${this.plateIndex + 1} / ${this.unlocked.length}`)
    const atStart = this.plateIndex <= 0
    const atEnd = this.plateIndex >= this.unlocked.length - 1
    this.prevBtn.setFill(atStart ? 0x2a2a2a : PAPER)
    this.prevBtn.setInk(atStart ? '#777777' : INK)
    this.nextBtn.setFill(atEnd ? 0x2a2a2a : PAPER)
    this.nextBtn.setInk(atEnd ? '#777777' : INK)
  }

  flip(dir) {
    const next = this.plateIndex + dir
    if (!this.viewerOpen || next < 0 || next >= this.unlocked.length) return
    this.plateIndex = next
    this.zoomed = false
    this.showPlate()
    this.publish()
  }

  toggleZoom() {
    if (!this.viewerOpen) return
    this.zoomed = !this.zoomed
    const scale = this.zoomed ? this.fitScale * 1.45 : this.fitScale
    this.tweens.killTweensOf(this.plate)
    if (this.reduced) this.plate.setScale(scale)
    else this.tweens.add({ targets: this.plate, scaleX: scale, scaleY: scale, duration: 160, ease: 'Cubic.easeOut' })
  }

  openChapter(id) {
    if (!isChapterUnlocked(this.state, id)) return
    const next = jumpToChapterState(this.state, id)
    this.state = next
    this.registry.set('state', next)
    saveGame(localStorage, next)
    this.audio.setMuted(next.mute)
    this.scene.start('play')
  }

  onBack() {
    if (this.viewerOpen) {
      this.closePlate()
      return
    }
    this.scene.start(this.returnTo)
  }

  setLang(lang) {
    this.audio.unlock()
    this.state = { ...this.state, lang }
    this.registry.set('state', this.state)
    saveGame(localStorage, this.state)
    this.refresh()
    this.publish()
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

  objectivePoint() {
    if (this.viewerOpen) return { x: this.nextBtn.rect.x, y: this.nextBtn.rect.y, kind: 'next-plate' }
    if (this.mode === 'chapters') {
      const row = this.rows.find((item) => item.unlocked) || this.rows[0]
      return row ? { x: row.x, y: row.y, kind: 'chapter', id: row.id } : { x: W / 2, y: 400, kind: 'chapters' }
    }
    const cell = this.cells.find((item) => item.unlocked)
    if (!cell) return { x: this.back.rect.x, y: this.back.rect.y, kind: 'back' }
    return { x: cell.x, y: cell.y + this.grid.y, kind: 'plate', id: cell.id }
  }

  publish() {
    const params = new URLSearchParams(location.search)
    if (!params.has('playtest') && !params.has('shot')) return
    const scene = this
    window.__G03 = {
      scene: scene.mode === 'chapters' ? 'chapters' : 'gallery',
      mode: scene.mode,
      view: scene.viewerOpen ? 'plate' : 'grid',
      plate: scene.viewerOpen ? scene.unlocked[scene.plateIndex]?.id || null : null,
      get state() { return scene.registry.get('state') },
      objectivePoint: () => scene.objectivePoint(),
      busy: () => false,
      beatId: () => (scene.viewerOpen ? scene.unlocked[scene.plateIndex]?.id : scene.mode),
      points() {
        return {
          back: { x: scene.back.rect.x, y: scene.back.rect.y },
          en: { x: 638, y: 46 },
          th: { x: 548, y: 46 },
          plates: (scene.cells || []).map((cell) => ({
            id: cell.id,
            unlocked: cell.unlocked,
            x: cell.x,
            y: cell.y + scene.grid.y,
          })),
          chapters: (scene.rows || []).map((row) => ({
            id: row.id,
            unlocked: row.unlocked,
            x: row.x,
            y: row.y,
          })),
          next: scene.nextBtn ? { x: scene.nextBtn.rect.x, y: scene.nextBtn.rect.y } : null,
          prev: scene.prevBtn ? { x: scene.prevBtn.rect.x, y: scene.prevBtn.rect.y } : null,
        }
      },
    }
  }
}
