import Phaser from 'phaser'
import { makeHeroStack, makeToppingRow, paintMarket } from '../art.js'
import { createAudio } from '../audio.js'
import { formatScore, readBest, readLang, readToppings, remainingCopy, t, writeLang } from '../logic.js'
import { COL, hitRect, text } from '../ui.js'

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

    this.bg = this.add.graphics()
    paintMarket(this.bg, 0)

    this.hero = makeHeroStack(this, 360, 620)
    if (!this.reduced) {
      this.tweens.add({
        targets: this.hero,
        y: 606,
        duration: 900,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
    }

    this.title = text(this, 360, 168, '', 52, COL.inkCss, { wrap: 640, stroke: COL.creamCss, strokeWidth: 8 })
    this.sub = text(this, 360, 248, '', 26, COL.canalCss)
    this.tag = text(this, 360, 300, '', 22, COL.inkCss, { wrap: 600, weight: '500' })
    this.start = text(this, 360, 1088, '', 40, COL.creamCss, {
      stroke: COL.canalCss,
      strokeWidth: 8,
    })
    this.best = text(this, 360, 1168, '', 28, COL.inkCss)
    this.collectPanel = this.add.graphics().setDepth(6)
    this.collectPanel.fillStyle(COL.cream, 0.94)
    this.collectPanel.fillRoundedRect(48, 828, 624, 176, 28)
    this.collectPanel.lineStyle(3, COL.ink, 1)
    this.collectPanel.strokeRoundedRect(48, 828, 624, 176, 28)
    this.collectLabel = text(this, 360, 858, '', 20, COL.canalCss, { weight: '500' }).setDepth(7)
    this.toppingRow = makeToppingRow(this, 360, 910, readToppings()).setDepth(7)
    this.remain = text(this, 360, 968, '', 22, COL.inkCss, { wrap: 580, weight: '500' }).setDepth(7)

    this.buildChrome()
    this.refresh()

    if (!this.reduced) {
      this.tweens.add({
        targets: this.start,
        scale: 1.06,
        duration: 620,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
    }

    this.input.on('pointerdown', (pointer) => this.onDown(pointer))
    this.publish()
  }

  buildChrome() {
    this.thBtn = this.makeLangBtn(548, 56, 'TH', 'th')
    this.enBtn = this.makeLangBtn(640, 56, 'EN', 'en')
    this.muteBtn = this.add.container(64, 56).setDepth(20)
    this.muteG = this.add.graphics()
    const muteHit = hitRect(this, 0, 0, 72, 56)
    this.muteBtn.add([this.muteG, muteHit])
    muteHit.on('pointerdown', (pointer) => {
      pointer.event?.stopPropagation?.()
      this.toggleMute()
    })
  }

  makeLangBtn(x, y, label, lang) {
    const root = this.add.container(x, y).setDepth(20)
    const g = this.add.graphics()
    const caption = text(this, 0, 0, label, 22, COL.inkCss)
    const hit = hitRect(this, 0, 0, 80, 52)
    root.add([g, caption, hit])
    hit.on('pointerdown', (pointer) => {
      pointer.event?.stopPropagation?.()
      this.setLang(lang)
    })
    root.bg = g
    root.caption = caption
    return root
  }

  paintLang(btn, active) {
    btn.bg.clear()
    btn.bg.fillStyle(COL.ink, 1)
    btn.bg.fillRoundedRect(-40, -26, 80, 52, 16)
    btn.bg.fillStyle(active ? COL.mango : COL.cream, 1)
    btn.bg.fillRoundedRect(-36, -22, 72, 44, 14)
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

  refresh() {
    const lang = this.lang
    this.title.setText(t('title', lang))
    this.sub.setText(t('subtitle', lang))
    this.tag.setText(t('tagline', lang))
    this.start.setText(t('tapStart', lang))
    this.best.setText(`${t('best', lang)}  ${formatScore(readBest())}`)
    this.collectLabel.setText(t('collection', lang))
    this.remain.setText(remainingCopy(0, readToppings(), lang))
    this.toppingRow.destroy(true)
    this.toppingRow = makeToppingRow(this, 360, 910, readToppings()).setDepth(7)
    this.paintLang(this.thBtn, lang === 'th')
    this.paintLang(this.enBtn, lang === 'en')
    this.drawMute()
    document.documentElement.lang = lang
  }

  setLang(lang) {
    this.audio.resume()
    this.audio.tap()
    this.lang = writeLang(lang)
    this.registry.set('lang', this.lang)
    this.refresh()
  }

  toggleMute() {
    this.audio.resume()
    this.audio.toggle()
    this.drawMute()
    if (!this.audio.muted) this.audio.tap()
  }

  onDown(pointer) {
    if (this.hitChrome(pointer)) return
    this.audio.resume()
    this.audio.tap()
    this.scene.start('play')
  }

  hitChrome(pointer) {
    const spots = [this.thBtn, this.enBtn, this.muteBtn]
    return spots.some((btn) => btn.getBounds().contains(pointer.x, pointer.y))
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
