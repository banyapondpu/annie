import Phaser from 'phaser'
import { UI } from '../logic.js'
import { criticalAssets } from '../plates.js'
import { H, W, inkText } from '../ui.js'

const HOLD_MS = 700

export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot')
  }

  create() {
    this.progress = 0
    this.add.rectangle(W / 2, H / 2, W, H, 0x0a0a0a)
    const lamp = this.add.graphics()
    lamp.fillStyle(0xe0a045, 1)
    lamp.fillTriangle(W / 2, 392, W / 2 - 16, 430, W / 2 + 16, 430)
    lamp.fillStyle(0xf3f3f0, 1)
    lamp.fillRect(W / 2 - 26, 430, 52, 68)
    lamp.fillStyle(0x111111, 1)
    lamp.fillRect(W / 2 - 18, 442, 36, 44)
    inkText(this, W / 2, 560, UI.loading.th, 40, {
      originX: 0.5, originY: 0, color: '#f3f3f0', align: 'center', bold: true,
    })
    inkText(this, W / 2, 620, UI.loading.en, 26, {
      originX: 0.5, originY: 0, color: '#e0a045', align: 'center',
    })
    this.add.rectangle(W / 2, 760, 480, 18, 0x111111).setStrokeStyle(3, 0xf3f3f0)
    this.bar = this.add.rectangle(132, 760, 456, 8, 0xe0a045).setOrigin(0, 0.5).setScale(0.04, 1)
    this.startedAt = this.time.now
    this.publish()

    this.load.on('progress', (value) => {
      this.progress = value
      this.bar.setScale(Math.max(0.04, value), 1)
      this.publish()
    })
    this.load.once('complete', () => this.finish())
    for (const asset of criticalAssets()) {
      if (!this.textures.exists(asset.key)) this.load.image(asset.key, asset.url)
    }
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
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false
    this.time.delayedCall(reduced ? 0 : wait, () => {
      if (reduced) {
        this.scene.start('title')
        return
      }
      this.cameras.main.fadeOut(420, 0x0a, 0x0a, 0x0a)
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
