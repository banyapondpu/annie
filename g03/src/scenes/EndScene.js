import Phaser from 'phaser'
import { createAudio } from '../audio.js'
import { shareGameResult } from '../line/liff.ts'
import { BEATS, SOURCE_CREDIT, UI, restartState, saveGame, t } from '../logic.js'
import { H, W, addLangSound, inkText, paperButton } from '../ui.js'

export class EndScene extends Phaser.Scene {
  constructor() {
    super('end')
  }

  create() {
    this.audio = this.registry.get('audio') || createAudio()
    this.registry.set('audio', this.audio)
    this.state = this.registry.get('state')
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0a0a)
    const art = this.add.image(W / 2, 400, 'comic-merit')
    art.setScale(Math.min(640 / art.width, 420 / art.height))

    this.heading = inkText(this, W / 2, 130, '', 40, { originX: 0.5, bold: true, depth: 4, align: 'center', color: '#f3f3f0' })
    const moral = BEATS[BEATS.length - 1].pages[0].text
    this.moral = inkText(this, 48, 640, '', 28, { depth: 4, wrap: 624, leading: 8, color: '#f3f3f0' })
    this.creditTh = inkText(this, W / 2, 900, SOURCE_CREDIT.th, 22, { originX: 0.5, depth: 4, align: 'center', wrap: 640, color: '#f3f3f0' })
    this.creditEn = inkText(this, W / 2, 948, SOURCE_CREDIT.en, 20, { originX: 0.5, depth: 4, align: 'center', wrap: 640, color: '#e0a045' })
    this.again = paperButton(this, W / 2, 1004, 460, 72, '', () => this.replay(), 6)
    this.chaptersBtn = paperButton(this, 200, 1096, 300, 68, '', () => this.openArchive('chapters'), 6)
    this.galleryBtn = paperButton(this, 520, 1096, 300, 68, '', () => this.openArchive('gallery'), 6)
    this.home = paperButton(this, 200, 1188, 300, 68, '', () => this.scene.start('title'), 6)
    this.shareBtn = paperButton(this, 520, 1188, 300, 68, '', () => this.shareEnding(), 6)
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
    this.moral.setText(t(this.moralPair, lang))
    this.again.setLabel(UI.again[lang])
    this.chaptersBtn.setLabel(UI.chapters[lang])
    this.galleryBtn.setLabel(UI.gallery[lang])
    this.home.setLabel(UI.toTitle[lang])
    if (!this.shareHold) this.shareBtn.setLabel(UI.share[lang])
    this.chrome.paint()
  }

  async shareEnding() {
    this.audio.unlock()
    const lang = this.state.lang
    const message = `${UI.title[lang]}\n${t(this.moralPair, lang)}`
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
    }
  }
}
