import Phaser from 'phaser'
import { createAudio } from '../audio.js'
import {
  SOURCE_CREDIT,
  UI,
  archiveReady,
  freshState,
  hasProgress,
  loadGame,
  readHaptics,
  recordSeenPanel,
  restartState,
  saveGame,
} from '../logic.js'
import { defaultLangFromLine, getLiffState, subscribeLiff } from '../line/liff.ts'
import { startBackgroundLoads } from '../loader.js'
import { H, W, addLangSound, inkText, paperButton } from '../ui.js'

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title')
  }

  create() {
    const audio = this.registry.get('audio') || createAudio()
    this.registry.set('audio', audio)
    this.audio = audio
    const existing = loadGame(localStorage)
    this.hadSavedLang = !!existing
    this.langTouched = false
    const line = getLiffState()
    const lineLang = !existing && line.language ? defaultLangFromLine(line.language) : null
    let saved = existing || freshState({
      haptics: readHaptics(localStorage),
      ...(lineLang ? { lang: lineLang } : {}),
    })
    const seen = recordSeenPanel(saved, 'title')
    if (seen !== saved) {
      saved = seen
      saveGame(localStorage, saved)
    }
    this.registry.set('state', saved)
    this.state = saved
    this.time.delayedCall(0, () => {
      if (this.sys.isActive()) startBackgroundLoads(this)
    })

    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0a0a)
    const art = this.add.image(W / 2, 530, 'comic-title').setDepth(2)
    const fit = Math.min(640 / art.width, 480 / art.height)
    art.setScale(fit)

    this.title = inkText(this, W / 2, 118, '', 64, { originX: 0.5, originY: 0, bold: true, depth: 5, align: 'center', color: '#f3f3f0' })
    this.sub = inkText(this, W / 2, 196, '', 28, { originX: 0.5, originY: 0, depth: 5, align: 'center', wrap: 640, color: '#f3f3f0' })
    this.tag = inkText(this, W / 2, 250, '', 24, { originX: 0.5, originY: 0, depth: 5, align: 'center', wrap: 640, color: '#e0a045' })
    this.lineBack = this.add.rectangle(W / 2, 330, 240, 40, 0xf3f3f0).setStrokeStyle(3, 0x111111).setDepth(6).setVisible(false)
    this.lineBadge = inkText(this, W / 2, 330, '', 20, {
      originX: 0.5, originY: 0.5, depth: 7, bold: true, color: '#111111', align: 'center',
    })
    this.lineBadge.setVisible(false)
    this.creditTh = inkText(this, W / 2, 800, SOURCE_CREDIT.th, 22, { originX: 0.5, originY: 0, depth: 5, align: 'center', wrap: 640, color: '#f3f3f0' })
    this.creditEn = inkText(this, W / 2, 842, SOURCE_CREDIT.en, 20, { originX: 0.5, originY: 0, depth: 5, align: 'center', wrap: 640, color: '#f3f3f0' })

    this.primary = paperButton(this, W / 2, 940, 460, 80, '', () => this.primaryAction(), 6)
    this.secondary = paperButton(this, W / 2, 1036, 460, 72, '', () => this.secondaryAction(), 6)
    this.chaptersBtn = paperButton(this, 200, 1168, 300, 68, '', () => this.openArchive('chapters'), 6)
    this.galleryBtn = paperButton(this, 520, 1168, 300, 68, '', () => this.openArchive('gallery'), 6)
    this.chrome = addLangSound(this, {
      depth: 8,
      onLang: (lang) => this.setLang(lang),
      onSound: () => this.toggleSound(),
      onHaptics: () => this.toggleHaptics(),
    })
    this.refresh()
    this.unsubscribeLiff = subscribeLiff((liffState) => this.onLiff(liffState))
    this.events.once('shutdown', () => this.unsubscribeLiff?.())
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
    const showAgain = this.state.done || progress
    if (this.state.done) this.primary.setLabel(UI.review[lang])
    else this.primary.setLabel(UI.play[lang])
    this.setExtra(this.secondary, showAgain)
    if (showAgain) this.secondary.setLabel(UI.again[lang])
    const archive = archiveReady(this.state)
    this.setExtra(this.chaptersBtn, archive)
    this.setExtra(this.galleryBtn, archive)
    if (archive) {
      this.chaptersBtn.setLabel(UI.chapters[lang])
      this.galleryBtn.setLabel(UI.gallery[lang])
    }
    this.chrome.paint()
  }

  setExtra(button, on) {
    button.rect.setVisible(on)
    button.text.setVisible(on)
    if (on) button.rect.setInteractive()
    else button.rect.disableInteractive()
  }

  openArchive(mode) {
    this.audio.unlock()
    this.scene.start('gallery', { mode, from: 'title' })
  }

  onLiff(liffState) {
    this.paintLineBadge(liffState)
    if (this.hadSavedLang || this.langTouched || !liffState.ready || !liffState.language) return
    const lang = defaultLangFromLine(liffState.language)
    if (lang === this.state.lang) return
    this.state = { ...this.state, lang }
    this.registry.set('state', this.state)
    saveGame(localStorage, this.state)
    this.refresh()
  }

  paintLineBadge(liffState) {
    const name = liffState.profile?.displayName
    if (!name) {
      this.lineBadge.setVisible(false)
      this.lineBack.setVisible(false)
      return
    }
    this.lineBadge.setText(`LINE · ${name}`)
    this.lineBack.setSize(Math.min(640, this.lineBadge.width + 36), 40)
    this.lineBadge.setVisible(true)
    this.lineBack.setVisible(true)
  }

  setLang(lang) {
    this.langTouched = true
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
    this.scene.start('cards')
  }

  secondaryAction() {
    this.audio.unlock()
    const next = restartState(this.state)
    this.state = next
    this.registry.set('state', next)
    saveGame(localStorage, next)
    this.audio.setMuted(next.mute)
    this.scene.start('cards')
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
