import Phaser from 'phaser'
import { queuePlates } from '../art.js'
import { UI } from '../logic.js'
import { H, W, inkText } from '../ui.js'

const HOLD_MS = 700

export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot')
  }

  create() {
    this.progress = 0
    this.add.rectangle(W / 2, H / 2, W, H, 0x1a120e)
    const glow = this.add.circle(W / 2, 470, 70, 0xc47a3a, 0.18)
    this.tweens.add({ targets: glow, alpha: 0.38, scale: 1.08, duration: 900, yoyo: true, repeat: -1 })
    const lamp = this.add.graphics()
    lamp.fillStyle(0xe6d3b0, 1)
    lamp.fillRoundedRect(W / 2 - 28, 430, 56, 70, 8)
    lamp.fillStyle(0xc47a3a, 1)
    lamp.fillEllipse(W / 2, 418, 18, 26)
    lamp.lineStyle(3, 0x140e0a, 1)
    lamp.strokeRoundedRect(W / 2 - 28, 430, 56, 70, 8)
    inkText(this, W / 2, 560, UI.loading.th, 40, {
      originX: 0.5, originY: 0, color: '#e6d3b0', align: 'center', bold: true,
    })
    inkText(this, W / 2, 620, UI.loading.en, 26, {
      originX: 0.5, originY: 0, color: '#cbb892', align: 'center',
    })
    this.add.rectangle(W / 2, 760, 480, 26, 0x2a221c).setStrokeStyle(3, 0xe6d3b0)
    this.bar = this.add.rectangle(132, 760, 456, 16, 0xe6d3b0).setOrigin(0, 0.5).setScale(0.04, 1)
    this.startedAt = this.time.now
    this.publish()

    this.load.on('progress', (value) => {
      this.progress = value
      this.bar.setScale(Math.max(0.04, value), 1)
      this.publish()
    })
    this.load.once('complete', () => this.finish())
    queuePlates(this.load, this.textures)
    if (this.load.list.size === 0) this.finish()
    else this.load.start()
  }

  finish() {
    if (this.leaving) return
    this.leaving = true
    this.progress = 1
    this.bar.setScale(1, 1)
    this.publish()
    const wait = Math.max(0, HOLD_MS - (this.time.now - this.startedAt))
    this.time.delayedCall(wait, () => {
      this.cameras.main.fadeOut(420, 0x1a, 0x12, 0x0e)
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        this.scene.start('title')
      })
    })
  }

  publish() {
    const scene = this
    window.__G03 = {
      scene: 'boot',
      progress: scene.progress,
      objectivePoint: () => ({ x: W / 2, y: 760, kind: 'load' }),
      busy: () => true,
      beatId: () => 'boot',
      get state() {
        return { lang: 'th' }
      },
    }
  }
}
