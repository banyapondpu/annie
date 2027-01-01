import Phaser from 'phaser'
import { makeToppingRow, paintMarket } from '../art.js'
import { createAudio } from '../audio.js'
import { formatScore, persistUnlocks, readLang, readToppings, remainingCopy, shareResult, shareText, t } from '../logic.js'
import { COL, makeButton, makeMuteButton, text, touchMin } from '../ui.js'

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
    this.minTouch = touchMin(this)
    this.canRetry = false
    this.sawUp = !this.input.activePointer?.isDown
    this.sharing = false

    const bg = this.add.graphics()
    paintMarket(bg, this.score)
    this.add.rectangle(360, 640, 720, 1280, 0x3a2a28, 0.22)

    const card = this.add.graphics()
    card.fillStyle(COL.ink, 1)
    card.fillRoundedRect(48, 168, 624, 700, 36)
    card.fillStyle(COL.cream, 1)
    card.fillRoundedRect(60, 180, 600, 676, 30)

    text(this, 360, 232, t('gameOver', this.lang), 44, COL.inkCss)
    text(this, 360, 312, formatScore(this.score), 76, COL.inkCss)
    text(this, 360, 370, t('height', this.lang), 22, COL.canalCss)
    const bestColor = this.isNew ? COL.mangoCss : COL.inkCss
    text(this, 360, 422, `${t('best', this.lang)}  ${formatScore(this.best)}`, 28, bestColor)
    if (this.isNew && this.score > 0) {
      const badge = text(this, 360, 464, t('newBest', this.lang), 26, COL.blushCss)
      if (!this.reduced) {
        this.tweens.add({ targets: badge, scale: 1.08, duration: 420, yoyo: true, repeat: -1 })
      }
    }
    text(this, 360, 512, t('collection', this.lang), 20, COL.canalCss, { weight: '500' })
    makeToppingRow(this, 360, 568, this.unlocked)
    text(this, 360, 628, remainingCopy(this.score, this.unlocked, this.lang), 22, COL.inkCss, {
      wrap: 540,
      weight: '500',
    })

    const btnH = Math.max(88, this.minTouch)
    this.retryBtn = makeButton(this, 360, 930, 440, btnH, t('retry', this.lang), () => this.retry(), {
      kind: 'primary',
      reduced: this.reduced,
      depth: 12,
      size: 32,
      enabled: () => this.canRetry && this.sawUp,
    })
    this.shareBtn = makeButton(this, 200, 1048, 250, btnH, t('share', this.lang), () => this.share(), {
      reduced: this.reduced,
      depth: 12,
      size: 28,
    })
    this.homeBtn = makeButton(this, 520, 1048, 250, btnH, t('home', this.lang), () => this.goHome(), {
      reduced: this.reduced,
      depth: 12,
      size: 28,
      enabled: () => this.canRetry,
    })

    const muteSize = Math.max(72, this.minTouch)
    this.muteBtn = makeMuteButton(this, 28 + muteSize / 2, 28 + muteSize / 2, () => this.toggleMute(), {
      size: muteSize,
      reduced: this.reduced,
      depth: 20,
    })
    this.muteBtn.drawIcon(this.audio.muted)

    this.input.on('pointerup', (pointer) => {
      this.sawUp = true
      this.onUp(pointer)
    })
    this.retryTimer = window.setTimeout(() => {
      this.canRetry = true
    }, this.reduced ? 220 : 420)
    this.events.once('shutdown', () => {
      window.clearTimeout(this.retryTimer)
    })
    this.publish()
  }

  toggleMute() {
    this.audio.toggle()
    this.muteBtn.drawIcon(this.audio.muted)
  }

  retry() {
    if (!this.canRetry || !this.sawUp) return
    this.scene.start('play')
  }

  goHome() {
    if (!this.canRetry) return
    this.scene.start('title')
  }

  onUp(pointer) {
    if (!this.canRetry || !this.sawUp) return
    if (this.muteBtn.contains(pointer) || this.shareBtn.contains(pointer) || this.homeBtn.contains(pointer)) return
    if (this.retryBtn.contains(pointer)) return
    this.audio.resume()
    this.audio.tap()
    this.retry()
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
      this.shareBtn.setLabel(result.method === 'clipboard' ? t('copied', this.lang) : t('shared', this.lang))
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
