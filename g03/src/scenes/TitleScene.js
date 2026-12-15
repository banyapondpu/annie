import Phaser from 'phaser'
import { createAudio } from '../audio.js'
import {
  SOURCE_CREDIT,
  UI,
  freshState,
  hasProgress,
  loadGame,
  readHaptics,
  saveGame,
} from '../logic.js'
import { H, W, addLangSound, inkText, paperButton } from '../ui.js'

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title')
  }

  create() {
    const audio = this.registry.get('audio') || createAudio()
    this.registry.set('audio', audio)
    this.audio = audio
    const saved = loadGame(localStorage) || freshState({ haptics: readHaptics(localStorage) })
    this.registry.set('state', saved)
    this.state = saved

    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0a0a)
    const art = this.add.image(W / 2, 530, 'comic-title').setDepth(2)
    const fit = Math.min(640 / art.width, 480 / art.height)
    art.setScale(fit)

    this.title = inkText(this, W / 2, 118, '', 64, { originX: 0.5, originY: 0, bold: true, depth: 5, align: 'center', color: '#f3f3f0' })
    this.sub = inkText(this, W / 2, 196, '', 28, { originX: 0.5, originY: 0, depth: 5, align: 'center', wrap: 640, color: '#f3f3f0' })
    this.tag = inkText(this, W / 2, 250, '', 24, { originX: 0.5, originY: 0, depth: 5, align: 'center', wrap: 640, color: '#e0a045' })
    this.creditTh = inkText(this, W / 2, 800, SOURCE_CREDIT.th, 22, { originX: 0.5, originY: 0, depth: 5, align: 'center', wrap: 640, color: '#f3f3f0' })
    this.creditEn = inkText(this, W / 2, 842, SOURCE_CREDIT.en, 20, { originX: 0.5, originY: 0, depth: 5, align: 'center', wrap: 640, color: '#f3f3f0' })

    this.primary = paperButton(this, W / 2, 960, 460, 84, '', () => this.primaryAction(), 6)
    this.secondary = paperButton(this, W / 2, 1064, 460, 76, '', () => this.secondaryAction(), 6)
    this.chrome = addLangSound(this, {
      depth: 8,
      onLang: (lang) => this.setLang(lang),
      onSound: () => this.toggleSound(),
      onHaptics: () => this.toggleHaptics(),
    })
    this.refresh()
    this.publish()
    this.cameras.main.fadeIn(420, 0x0a, 0x0a, 0x0a)
    this.input.on('pointerdown', () => this.audio.unlock())
  }

  refresh() {
    const lang = this.state.lang
    this.title.setText(UI.title[lang])
    this.sub.setText(UI.subtitle[lang])
    this.tag.setText(UI.tagline[lang])
    const progress = hasProgress(this.state)
    if (this.state.done) {
      this.primary.setLabel(UI.review[lang])
      this.secondary.rect.setVisible(true)
      this.secondary.text.setVisible(true)
      this.secondary.setLabel(UI.again[lang])
    } else if (progress) {
      this.primary.setLabel(UI.resume[lang])
      this.secondary.rect.setVisible(true)
      this.secondary.text.setVisible(true)
      this.secondary.setLabel(UI.again[lang])
    } else {
      this.primary.setLabel(UI.begin[lang])
      this.secondary.rect.setVisible(false)
      this.secondary.text.setVisible(false)
    }
    this.chrome.paint()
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

  primaryAction() {
    this.audio.unlock()
    this.audio.setMuted(this.state.mute)
    this.audio.setMood('dusk')
    if (this.state.done) this.scene.start('end')
    else this.scene.start('play')
  }

  secondaryAction() {
    this.audio.unlock()
    const next = freshState({ lang: this.state.lang, mute: this.state.mute, haptics: this.state.haptics })
    this.state = next
    this.registry.set('state', next)
    saveGame(localStorage, next)
    this.audio.setMuted(next.mute)
    this.scene.start('play')
  }

  objectivePoint() {
    return { x: W / 2, y: this.primary.rect.y, kind: 'begin' }
  }

  publish() {
    const params = new URLSearchParams(location.search)
    if (!params.has('playtest') && !params.has('shot')) return
    const scene = this
    window.__G03 = {
      scene: 'title',
      get state() { return scene.registry.get('state') },
      objectivePoint: () => scene.objectivePoint(),
      busy: () => false,
      beatId: () => 'title',
    }
  }
}
