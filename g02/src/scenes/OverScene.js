import Phaser from 'phaser'
import { makeToppingRow, paintMarket } from '../art.js'
import { createAudio } from '../audio.js'
import { formatScore, persistUnlocks, readLang, readToppings, remainingCopy, shareResult, shareText, t } from '../logic.js'
import { COL, hitRect, text } from '../ui.js'

export class OverScene extends Phaser.Scene {
  constructor() {
    super('over')
  }

  create(data) {
    this.score = data?.score || 0
    this.best = data?.best || 0
    this.isNew = !!data?.isNew
    this.lang = data?.lang || this.registry.get('lang') || readLang()
    persistUnlocks(this.score)
    this.unlocked = readToppings()
    this.audio = this.registry.get('audio') || createAudio()
    this.registry.set('audio', this.audio)
    this.reduced = !!this.registry.get('reducedMotion')
    this.canRetry = false
    this.sawUp = !this.input.activePointer?.isDown
    this.sharing = false

    const bg = this.add.graphics()
    paintMarket(bg, this.score)
    this.add.rectangle(360, 640, 720, 1280, 0x3a2a28, 0.22)

    this.add.graphics()
    const card = this.add.graphics()
    card.fillStyle(COL.ink, 1)
    card.fillRoundedRect(48, 200, 624, 730, 36)
    card.fillStyle(COL.cream, 1)
    card.fillRoundedRect(60, 212, 600, 706, 30)

    text(this, 360, 268, t('gameOver', this.lang), 44, COL.inkCss)
    text(this, 360, 350, formatScore(this.score), 80, COL.inkCss)
    text(this, 360, 412, t('height', this.lang), 22, COL.canalCss)
    const bestColor = this.isNew ? COL.mangoCss : COL.inkCss
    text(this, 360, 468, `${t('best', this.lang)}  ${formatScore(this.best)}`, 28, bestColor)
    if (this.isNew && this.score > 0) {
      const badge = text(this, 360, 512, t('newBest', this.lang), 26, COL.blushCss)
      if (!this.reduced) {
        this.tweens.add({ targets: badge, scale: 1.08, duration: 420, yoyo: true, repeat: -1 })
      }
    }
    text(this, 360, 560, t('collection', this.lang), 20, COL.canalCss, { weight: '500' })
    makeToppingRow(this, 360, 618, this.unlocked)
    text(this, 360, 680, remainingCopy(this.score, this.unlocked, this.lang), 22, COL.inkCss, {
      wrap: 540,
      weight: '500',
    })

    const retry = text(this, 360, 990, t('retry', this.lang), 36, COL.creamCss, {
      stroke: COL.canalCss,
      strokeWidth: 8,
    })
    if (!this.reduced) {
      this.tweens.add({
        targets: retry,
        scale: 1.05,
        duration: 640,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
    }

    this.shareLabel = text(this, 360, 1090, t('share', this.lang), 28, COL.inkCss)
    const shareHit = hitRect(this, 360, 1090, 220, 64).setDepth(5)
    shareHit.on('pointerdown', (pointer) => {
      pointer.event?.stopPropagation?.()
      this.share()
    })

    this.home = text(this, 360, 1188, t('home', this.lang), 24, COL.inkCss)
    const homeHit = hitRect(this, 360, 1188, 200, 56).setDepth(5)
    homeHit.on('pointerdown', (pointer) => {
      pointer.event?.stopPropagation?.()
      if (!this.canRetry) return
      this.audio.resume()
      this.scene.start('title')
    })

    this.muteBtn = this.add.container(64, 56).setDepth(20)
    this.muteG = this.add.graphics()
    const muteHit = hitRect(this, 0, 0, 72, 56)
    this.muteBtn.add([this.muteG, muteHit])
    muteHit.on('pointerdown', (pointer) => {
      pointer.event?.stopPropagation?.()
      this.audio.resume()
      this.audio.toggle()
      this.drawMute()
    })
    this.drawMute()

    this.input.on('pointerup', () => {
      this.sawUp = true
    })
    this.retryTimer = window.setTimeout(() => {
      this.canRetry = true
    }, this.reduced ? 220 : 420)
    this.events.once('shutdown', () => {
      window.clearTimeout(this.retryTimer)
    })
    this.input.on('pointerdown', (pointer) => this.onDown(pointer))
    this.publish()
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

  onDown(pointer) {
    if (!this.canRetry || !this.sawUp) return
    if (this.muteBtn.getBounds().contains(pointer.x, pointer.y)) return
    if (pointer.y > 1050 && pointer.y < 1130) return
    if (pointer.y > 1150) return
    this.audio.resume()
    this.audio.tap()
    this.scene.start('play')
  }

  async share() {
    if (this.sharing) return
    this.sharing = true
    this.audio.resume()
    const result = await shareResult({
      title: t('title', this.lang),
      text: shareText(this.score, this.best, this.lang),
    })
    if (result.ok) {
      this.shareLabel.setText(result.method === 'clipboard' ? t('copied', this.lang) : t('shared', this.lang))
    }
    this.sharing = false
  }

  publish() {
    const scene = this
    window.__G02 = {
      ...(window.__G02 || {}),
      scene: () => 'over',
      retry: () => {
        scene.canRetry = true
        scene.sawUp = true
        scene.scene.start('play')
      },
      state: () => ({
        score: scene.score,
        best: scene.best,
        isNew: scene.isNew,
        lang: scene.lang,
        unlocked: scene.unlocked,
      }),
    }
  }
}
