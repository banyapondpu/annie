import Phaser from 'phaser'
import { queuePlates } from '../art.js'
import { createAudio } from '../audio.js'
import {
  UI,
  cardAction,
  cardProgress,
  cardProgressLabel,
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
    this.storyLock = false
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
    const y = 418
    this.storyFrame = this.add.rectangle(W / 2, y, 640, 476, 0x0b0b0d).setStrokeStyle(4, 0xf4f1ea).setDepth(2)
    this.storyFrame.setInteractive({ useHandCursor: true })
    this.storyFrame.on('pointerdown', () => this.pressCard(this.storyFrame, () => this.openStory()))
    const art = this.add.image(W / 2, y - 78, 'comic-title').setDepth(3)
    art.setScale(Math.min(560 / art.width, 220 / art.height))
    this.storyTitle = inkText(this, W / 2, y + 48, '', 30, {
      originX: 0.5, originY: 0, depth: 4, bold: true, align: 'center', color: '#f4f1ea',
    })
    this.storyTag = inkText(this, W / 2, y + 86, '', 18, {
      originX: 0.5, originY: 0, depth: 4, align: 'center', wrap: 560, color: '#f4f1ea',
    })
    this.storyProgress = inkText(this, W / 2, y + 116, '', 16, {
      originX: 0.5, originY: 0, depth: 4, align: 'center', wrap: 580, color: '#f4f1ea',
    })
    this.doneStamp = inkText(this, W / 2, y + 146, '', 20, {
      originX: 0.5, originY: 0, depth: 4, bold: true, align: 'center', color: '#c81e2b',
    })
    this.storyBtn = paperButton(this, W / 2, y + 196, 360, 60, '', () => this.openStory(), 5)
  }

  drawSoonCard() {
    const y = 948
    this.soonFrame = this.add.rectangle(W / 2, y, 640, 372, 0x0b0b0d).setStrokeStyle(4, 0xf4f1ea).setDepth(2)
    this.soonFrame.setInteractive({ useHandCursor: true })
    this.soonFrame.on('pointerdown', () => this.pressCard(this.soonFrame, () => this.showSoon()))
    this.drawTeaser(y)
    this.soonTitle = inkText(this, W / 2, y + 52, '', 28, {
      originX: 0.5, originY: 0, depth: 4, bold: true, align: 'center', color: '#f4f1ea',
    })
    this.soonStamp = inkText(this, W / 2, y + 92, '', 18, {
      originX: 0.5, originY: 0, depth: 4, bold: true, align: 'center', color: '#c81e2b',
    })
    this.soonNote = inkText(this, W / 2, y + 128, '', 20, {
      originX: 0.5, originY: 0, depth: 4, align: 'center', wrap: 520, color: '#f4f1ea',
    })
    this.soonNote.setVisible(false)
  }

  drawTeaser(y) {
    const g = this.add.graphics().setDepth(3)
    const left = W / 2 - 292
    const top = y - 168
    g.lineStyle(2, 0xf4f1ea, 0.85)
    g.strokeRect(left, top, 584, 196)
    g.lineStyle(1, 0xf4f1ea, 0.35)
    for (let i = 1; i < 6; i++) g.lineBetween(left + 8, top + i * 28, left + 576, top + i * 28)
    g.lineStyle(3, 0xf4f1ea, 1)
    g.strokeTriangle(W / 2, top + 28, W / 2 - 16, top + 62, W / 2 + 16, top + 62)
    g.fillStyle(0xf4f1ea, 1)
    g.fillRect(W / 2 - 22, top + 62, 44, 52)
    g.fillStyle(0x0b0b0d, 1)
    g.fillRect(W / 2 - 12, top + 74, 24, 28)
    g.lineStyle(3, 0xc81e2b, 1)
    g.strokeCircle(W / 2 + 118, top + 96, 36)
    this.teaserMark = inkText(this, W / 2 + 118, top + 96, '?', 42, {
      originX: 0.5, originY: 0.5, depth: 4, bold: true, align: 'center', color: '#c81e2b',
    })
  }

  pressCard(frame, action) {
    if (!this.reduced) {
      this.tweens.killTweensOf(frame)
      frame.setScale(1)
      this.tweens.add({
        targets: frame,
        scaleX: 0.985,
        scaleY: 0.985,
        duration: 70,
        yoyo: true,
      })
    }
    action()
  }

  refresh() {
    const lang = this.state.lang
    this.heading.setText(UI.cardsTitle[lang])
    this.storyTitle.setText(UI.title[lang])
    this.storyTag.setText(UI.subtitle[lang])
    this.storyProgress.setText(cardProgressLabel(this.state, lang))
    const done = cardProgress(this.state).completed
    this.doneStamp.setText(done ? UI.completed[lang] : '')
    this.doneStamp.setVisible(done)
    const action = cardAction(this.state)
    const label = action === 'end' ? UI.review[lang] : action === 'continue' ? UI.resume[lang] : UI.play[lang]
    this.storyBtn.setLabel(label)
    this.soonTitle.setText(UI.soonTitle[lang])
    this.soonStamp.setText(UI.soonStamp[lang])
    if (this.soonNote.visible) this.soonNote.setText(UI.soonHint[lang])
    this.back.setLabel(UI.back[lang])
    this.chrome.paint()
  }

  openStory() {
    if (this.storyLock) return
    this.storyLock = true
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
    return { x: W / 2, y: 418, kind: 'story-card' }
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
      progress: () => cardProgress(scene.state),
      hasSave: () => hasProgress(scene.state),
    }
  }
}
