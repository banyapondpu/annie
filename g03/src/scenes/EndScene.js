import Phaser from 'phaser'
import { createAudio } from '../audio.js'
import { shareGameResult } from '../line/liff.ts'
import { BEATS, SOURCE_CREDIT, UI, buildShareMessage, endingSummary, restartState, saveGame, t } from '../logic.js'
import { whenReady } from '../loader.js'
import { assetsForState } from '../plates.js'
import { H, W, addLangSound, inkText, paperButton } from '../ui.js'

export class EndScene extends Phaser.Scene {
  constructor() {
    super('end')
  }

  create() {
    this.audio = this.registry.get('audio') || createAudio()
    this.registry.set('audio', this.audio)
    this.state = this.registry.get('state')
    if (!whenReady(this, assetsForState(this.state), () => this.scene.restart())) return
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0a0a)

    this.heading = inkText(this, W / 2, 118, '', 36, {
      originX: 0.5, originY: 0, bold: true, depth: 4, align: 'center', color: '#f3f3f0',
    })
    this.art = this.add.image(W / 2, 300, 'comic-merit').setDepth(2)
    this.art.setScale(Math.min(600 / this.art.width, 280 / this.art.height))

    this.stamp = this.add.rectangle(W / 2, 500, 640, 96, 0x0b0b0d).setStrokeStyle(4, 0xc81e2b).setDepth(3)
    this.survival = inkText(this, W / 2, 468, '', 24, {
      originX: 0.5, originY: 0, depth: 4, bold: true, align: 'center', wrap: 600, color: '#c81e2b',
    })
    this.progress = inkText(this, W / 2, 508, '', 20, {
      originX: 0.5, originY: 0, depth: 4, align: 'center', wrap: 600, color: '#f3f3f0',
    })
    this.badge = inkText(this, W / 2, 540, '', 20, {
      originX: 0.5, originY: 0, depth: 4, bold: true, align: 'center', wrap: 600, color: '#c81e2b',
    })
    this.stamp.setInteractive({ useHandCursor: true })
    this.stamp.on('pointerdown', () => this.openArchive('clues'))

    const moral = BEATS[BEATS.length - 1].pages[0].text
    this.moral = inkText(this, W / 2, 580, '', 24, {
      originX: 0.5, originY: 0, depth: 4, align: 'center', wrap: 624, leading: 6, color: '#f3f3f0',
    })
    this.creditTh = inkText(this, W / 2, 700, SOURCE_CREDIT.th, 20, {
      originX: 0.5, originY: 0, depth: 4, align: 'center', wrap: 640, color: '#f3f3f0',
    })
    this.creditEn = inkText(this, W / 2, 740, SOURCE_CREDIT.en, 18, {
      originX: 0.5, originY: 0, depth: 4, align: 'center', wrap: 640, color: '#e0a045',
    })
    this.again = paperButton(this, W / 2, 860, 460, 64, '', () => this.replay(), 6)
    this.chaptersBtn = paperButton(this, 200, 948, 300, 60, '', () => this.openArchive('chapters'), 6)
    this.galleryBtn = paperButton(this, 520, 948, 300, 60, '', () => this.openArchive('gallery'), 6)
    this.home = paperButton(this, 200, 1032, 300, 60, '', () => this.scene.start('title'), 6)
    this.shareBtn = paperButton(this, 520, 1032, 300, 60, '', () => this.shareEnding(), 6)
    this.shareHold = false
    this.moralPair = moral
    this.chrome = addLangSound(this, {
      depth: 8,
      onLang: (lang) => this.setLang(lang),
      onSound: () => this.toggleSound(),
      onHaptics: () => this.toggleHaptics(),
    })
    this.refresh()
    this.audio.setMood('end')
    this.audio.setMuted(this.state.mute)
    this.publish()
    this.input.on('pointerdown', () => this.audio.unlock())
  }

  refresh() {
    const lang = this.state.lang
    this.heading.setText(UI.theEnd[lang])
    const summary = endingSummary(this.state, lang).split('\n')
    this.survival.setText(summary[0] || '')
    this.progress.setText(summary[1] || '')
    this.badge.setText(summary[2] || '')
    this.badge.setVisible(!!summary[2])
    this.moral.setText(t(this.moralPair, lang))
    this.creditTh.setText(SOURCE_CREDIT.th)
    this.creditEn.setText(SOURCE_CREDIT.en)
    this.again.setLabel(UI.again[lang])
    this.chaptersBtn.setLabel(UI.chapters[lang])
    this.galleryBtn.setLabel(UI.gallery[lang])
    this.home.setLabel(UI.toTitle[lang])
    if (!this.shareHold) this.shareBtn.setLabel(UI.share[lang])
    this.layoutEnd()
    this.chrome.paint()
  }

  layoutEnd() {
    const artTop = 168
    this.art.setY(artTop + this.art.displayHeight / 2)
    let y = this.art.y + this.art.displayHeight / 2 + 16
    const badgeH = this.badge.visible ? this.badge.height + 6 : 0
    const stampH = Math.max(88, this.survival.height + this.progress.height + badgeH + 28)
    this.stamp.setPosition(W / 2, y + stampH / 2)
    this.stamp.setSize(640, stampH)
    this.survival.setY(y + 12)
    this.progress.setY(y + 16 + this.survival.height)
    this.badge.setY(y + 18 + this.survival.height + this.progress.height)
    y += stampH + 16
    this.moral.setY(y)
    y += this.moral.height + 14
    this.creditTh.setY(y)
    y += this.creditTh.height + 6
    this.creditEn.setY(y)
    y += this.creditEn.height + 22

    const againY = y + 32
    this.placeButton(this.again, W / 2, againY)
    const rowY = againY + 84
    this.placeButton(this.chaptersBtn, 200, rowY)
    this.placeButton(this.galleryBtn, 520, rowY)
    const lastY = rowY + 80
    this.placeButton(this.home, 200, lastY)
    this.placeButton(this.shareBtn, 520, lastY)
  }

  placeButton(button, x, y) {
    button.rect.setPosition(x, y)
    button.text.setPosition(x, y)
  }

  async shareEnding() {
    this.audio.unlock()
    const lang = this.state.lang
    const message = buildShareMessage(this.state, this.moralPair, lang)
    const url = typeof location !== 'undefined' ? `${location.origin}${location.pathname}` : undefined
    const result = await shareGameResult(message, url)
    if (!result.ok) return
    this.shareHold = true
    this.shareBtn.setLabel(result.method === 'clipboard' ? UI.copied[lang] : UI.shared[lang])
    this.shareTimer?.remove(false)
    this.shareTimer = this.time.delayedCall(1400, () => {
      this.shareHold = false
      if (this.shareBtn) this.shareBtn.setLabel(UI.share[this.state.lang])
    })
  }

  setLang(lang) {
    this.audio.unlock()
    this.state = { ...this.state, lang }
    this.registry.set('state', this.state)
    saveGame(localStorage, this.state)
    this.refresh()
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

  replay() {
    const next = restartState(this.state)
    this.registry.set('state', next)
    saveGame(localStorage, next)
    this.scene.start('play')
  }

  openArchive(mode) {
    this.audio.unlock()
    this.scene.start('gallery', { mode, from: 'end' })
  }

  objectivePoint() {
    return { x: W / 2, y: this.home.rect.y, kind: 'title' }
  }

  publish() {
    const params = new URLSearchParams(location.search)
    if (!params.has('playtest') && !params.has('shot')) return
    const scene = this
    window.__G03 = {
      scene: 'end',
      get state() { return scene.registry.get('state') },
      objectivePoint: () => scene.objectivePoint(),
      busy: () => false,
      beatId: () => 'done',
      summary: () => endingSummary(scene.state, scene.state.lang),
    }
  }
}
