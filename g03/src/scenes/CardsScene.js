import Phaser from 'phaser'
import { queuePlates } from '../art.js'
import { createAudio } from '../audio.js'
import {
  UI,
  cardAction,
  hasProgress,
  saveGame,
} from '../logic.js'
import { H, INK_N, PAPER, W, addLangSound, inkText, paperButton } from '../ui.js'

export class CardsScene extends Phaser.Scene {
  constructor() {
    super('cards')
  }

  preload() {
    queuePlates(this.load, this.textures)
  }

  create() {
    this.audio = this.registry.get('audio') || createAudio()
    this.registry.set('audio', this.audio)
    this.state = this.registry.get('state')
    this.reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0a0a)
    this.add.rectangle(W / 2, 78, W, 156, PAPER).setDepth(8)
    this.add.rectangle(W / 2, 156, W, 8, INK_N).setDepth(8)
    this.heading = inkText(this, W / 2, 108, '', 36, {
      originX: 0.5, originY: 0, depth: 9, bold: true, align: 'center',
    })
    this.chrome = addLangSound(this, {
      depth: 12,
      onLang: (lang) => this.setLang(lang),
      onSound: () => this.toggleSound(),
      onHaptics: () => this.toggleHaptics(),
    })

    this.drawStoryCard()
    this.drawSoonCard()
    this.back = paperButton(this, W / 2, 1216, 300, 68, '', () => this.scene.start('title'), 10)
    this.refresh()
    this.publish()
    if (!this.reduced) this.cameras.main.fadeIn(180, 0x0a, 0x0a, 0x0a)
    this.input.on('pointerdown', () => this.audio.unlock())
  }

  drawStoryCard() {
    const y = 430
    this.add.rectangle(W / 2, y, 640, 500, 0x0b0b0d).setStrokeStyle(4, 0xf4f1ea).setDepth(2)
    const art = this.add.image(W / 2, y - 70, 'comic-title').setDepth(3)
    art.setScale(Math.min(560 / art.width, 250 / art.height))
    this.storyTitle = inkText(this, W / 2, y + 78, '', 32, {
      originX: 0.5, originY: 0, depth: 4, bold: true, align: 'center', color: '#f4f1ea',
    })
    this.storyTag = inkText(this, W / 2, y + 122, '', 20, {
      originX: 0.5, originY: 0, depth: 4, align: 'center', wrap: 560, color: '#f4f1ea',
    })
    this.storyBtn = paperButton(this, W / 2, y + 196, 360, 68, '', () => this.openStory(), 5)
  }

  drawSoonCard() {
    const y = 960
    const frame = this.add.rectangle(W / 2, y, 640, 360, 0x111111).setStrokeStyle(4, 0x3a3a3a).setDepth(2)
    frame.setInteractive({ useHandCursor: true })
    frame.on('pointerdown', () => this.showSoon())
    if (this.textures.exists('comic-title')) {
      const ghost = this.add.image(W / 2, y - 20, 'comic-title').setDepth(3).setAlpha(0.22).setTint(0x888888)
      ghost.setScale(Math.min(520 / ghost.width, 180 / ghost.height))
    }
    this.soonTitle = inkText(this, W / 2, y + 78, '', 30, {
      originX: 0.5, originY: 0, depth: 4, bold: true, align: 'center', color: '#f4f1ea',
    })
    this.soonStamp = inkText(this, W / 2, y + 124, '', 18, {
      originX: 0.5, originY: 0, depth: 4, bold: true, align: 'center', color: '#c81e2b',
    })
    this.soonNote = inkText(this, W / 2, y + 158, '', 20, {
      originX: 0.5, originY: 0, depth: 4, align: 'center', wrap: 560, color: '#f4f1ea',
    })
    this.soonNote.setVisible(false)
    this.soonFrame = frame
  }

  refresh() {
    const lang = this.state.lang
    this.heading.setText(UI.cardsTitle[lang])
    this.storyTitle.setText(UI.title[lang])
    this.storyTag.setText(UI.subtitle[lang])
    const action = cardAction(this.state)
    this.storyBtn.setLabel(action === 'continue' ? UI.resume[lang] : UI.play[lang])
    this.soonTitle.setText(UI.soonTitle[lang])
    this.soonStamp.setText(UI.soonStamp[lang])
    if (this.soonNote.visible) this.soonNote.setText(UI.soonHint[lang])
    this.back.setLabel(UI.back[lang])
    this.chrome.paint()
  }

  openStory() {
    this.audio.unlock()
    this.audio.setMuted(this.state.mute)
    this.audio.setMood('dusk')
    if (cardAction(this.state) === 'end') this.scene.start('end')
    else this.scene.start('play')
  }

  showSoon() {
    this.audio.unlock()
    this.soonNote.setText(UI.soonHint[this.state.lang])
    this.soonNote.setVisible(true)
    if (this.reduced) return
    this.tweens.killTweensOf(this.soonFrame)
    this.soonFrame.setScale(1)
    this.tweens.add({
      targets: this.soonFrame,
      scaleX: 1.015,
      scaleY: 1.015,
      duration: 90,
      yoyo: true,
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

  objectivePoint() {
    return { x: this.storyBtn.rect.x, y: this.storyBtn.rect.y, kind: 'story-card' }
  }

  publish() {
    const params = new URLSearchParams(location.search)
    if (!params.has('playtest') && !params.has('shot')) return
    const scene = this
    window.__G03 = {
      scene: 'cards',
      get state() { return scene.registry.get('state') },
      objectivePoint: () => scene.objectivePoint(),
      busy: () => false,
      beatId: () => 'cards',
      cardAction: () => cardAction(scene.state),
      hasSave: () => hasProgress(scene.state),
    }
  }
}
