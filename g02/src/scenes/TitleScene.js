import Phaser from 'phaser'
import { makeHeroStack, makeToppingRow, paintMarket } from '../art.js'
import { createAudio } from '../audio.js'
import { formatScore, readBest, readLang, readToppings, remainingCopy, t, writeLang } from '../logic.js'
import { COL, makeButton, makeMuteButton, text, touchMin } from '../ui.js'

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title')
  }

  create() {
    const audio = this.registry.get('audio') || createAudio()
    this.registry.set('audio', audio)
    this.audio = audio
    this.lang = this.registry.get('lang') || readLang()
    this.reduced = !!this.registry.get('reducedMotion')
    this.minTouch = touchMin(this)

    this.bg = this.add.graphics()
    paintMarket(this.bg, 0)

    this.hero = makeHeroStack(this, 360, 600)
    if (!this.reduced) {
      this.tweens.add({
        targets: this.hero,
        y: 586,
        duration: 900,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
    }

    this.title = text(this, 360, 176, '', 52, COL.inkCss, { wrap: 640, stroke: COL.creamCss, strokeWidth: 8 })
    this.sub = text(this, 360, 252, '', 26, COL.canalCss)
    this.tag = text(this, 360, 300, '', 22, COL.inkCss, { wrap: 600, weight: '500' })
    this.best = text(this, 360, 1188, '', 28, COL.inkCss)
    this.collectPanel = this.add.graphics().setDepth(6)
    this.collectPanel.fillStyle(COL.cream, 0.94)
    this.collectPanel.fillRoundedRect(48, 800, 624, 176, 28)
    this.collectPanel.lineStyle(3, COL.ink, 1)
    this.collectPanel.strokeRoundedRect(48, 800, 624, 176, 28)
    this.collectLabel = text(this, 360, 830, '', 20, COL.canalCss, { weight: '500' }).setDepth(7)
    this.toppingRow = makeToppingRow(this, 360, 882, readToppings()).setDepth(7)
    this.remain = text(this, 360, 940, '', 22, COL.inkCss, { wrap: 580, weight: '500' }).setDepth(7)

    this.buildChrome()
    this.refresh()

    this.input.on('pointerup', (pointer) => this.onUp(pointer))
    this.publish()
  }

  buildChrome() {
    const size = Math.max(72, this.minTouch)
    this.muteBtn = makeMuteButton(this, 28 + size / 2, 28 + size / 2, () => this.toggleMute(), {
      size,
      reduced: this.reduced,
      depth: 20,
    })
    this.thBtn = makeButton(this, 720 - 28 - size * 1.5 - 12, 28 + size / 2, size, size, 'TH', () => this.setLang('th'), {
      reduced: this.reduced,
      depth: 20,
      size: 26,
    })
    this.enBtn = makeButton(this, 720 - 28 - size / 2, 28 + size / 2, size, size, 'EN', () => this.setLang('en'), {
      reduced: this.reduced,
      depth: 20,
      size: 26,
    })
    this.startBtn = makeButton(this, 360, 1068, 420, Math.max(88, this.minTouch), '', () => this.startGame(), {
      kind: 'primary',
      reduced: this.reduced,
      depth: 12,
      size: 34,
    })
  }

  refresh() {
    const lang = this.lang
    this.title.setText(t('title', lang))
    this.sub.setText(t('subtitle', lang))
    this.tag.setText(t('tagline', lang))
    this.startBtn.setLabel(t('tapStart', lang))
    this.best.setText(`${t('best', lang)}  ${formatScore(readBest())}`)
    this.collectLabel.setText(t('collection', lang))
    this.remain.setText(remainingCopy(0, readToppings(), lang))
    this.toppingRow.destroy(true)
    this.toppingRow = makeToppingRow(this, 360, 882, readToppings()).setDepth(7)
    this.thBtn.setFill(lang === 'th' ? COL.mango : COL.cream)
    this.enBtn.setFill(lang === 'en' ? COL.mango : COL.cream)
    this.muteBtn.drawIcon(this.audio.muted)
    document.documentElement.lang = lang
  }

  setLang(lang) {
    this.lang = writeLang(lang)
    this.registry.set('lang', this.lang)
    this.refresh()
  }

  toggleMute() {
    this.audio.toggle()
    this.muteBtn.drawIcon(this.audio.muted)
  }

  startGame() {
    this.scene.start('play')
  }

  onUp(pointer) {
    if (this.muteBtn.contains(pointer) || this.thBtn.contains(pointer) || this.enBtn.contains(pointer)) return
    if (this.startBtn.contains(pointer)) return
    this.audio.resume()
    this.audio.tap()
    this.startGame()
  }

  publish() {
    const scene = this
    window.__G02 = {
      ...(window.__G02 || {}),
      scene: () => 'title',
      lang: () => scene.lang,
      setLang: (lang) => scene.setLang(lang),
      start: () => scene.scene.start('play'),
    }
  }
}
