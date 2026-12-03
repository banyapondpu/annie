import Phaser from 'phaser'
import { paintBackdrop } from '../art.js'
import { formatScore, overQuip } from '../logic.js'
import { COL, text } from '../ui.js'

export class OverScene extends Phaser.Scene {
  constructor() {
    super('over')
  }

  create(data) {
    const score = data?.score || 0
    const best = data?.best || 0
    const day = data?.day || 1

    const bg = this.add.graphics()
    paintBackdrop(bg)

    const dim = this.add.rectangle(360, 640, 720, 1280, 0x14182b, 0.28)

    const stamp = this.add.container(360, 300)
    const g = this.add.graphics()
    g.fillStyle(COL.red, 1)
    g.fillCircle(0, 0, 120)
    g.lineStyle(8, COL.cream, 0.95)
    g.strokeCircle(0, 0, 96)
    const word = text(this, 0, 0, 'CLOSED', 42, COL.creamCss)
    stamp.add([g, word])
    stamp.setAngle(-12)
    stamp.setScale(1.4)
    this.tweens.add({ targets: stamp, scale: 1, duration: 320, ease: 'Back.easeOut' })

    text(this, 360, 460, 'SHIFT OVER', 64, COL.inkCss)
    text(this, 360, 530, overQuip(score), 30, COL.navyCss)
    text(this, 360, 610, formatScore(score), 72, COL.inkCss)
    text(this, 360, 662, 'POINTS', 24, COL.navyCss)
    text(this, 360, 790, `BEST  ${formatScore(best)}`, 32, score >= best && score > 0 ? '#E09A00' : COL.inkCss)
    text(this, 360, 845, `Reached day ${day}`, 26, COL.navyCss)

    const btn = this.add.graphics()
    btn.fillStyle(COL.navy, 1)
    btn.fillRoundedRect(150, 930, 420, 96, 48)
    text(this, 360, 978, 'TAP TO RETRY', 36, COL.creamCss)

    const home = text(this, 360, 1088, 'HOME', 26, COL.inkCss)

    this.input.once('pointerdown', (pointer) => {
      const audio = this.registry.get('audio')
      audio?.resume()
      const homeBounds = home.getBounds()
      if (homeBounds.contains(pointer.x, pointer.y)) this.scene.start('title')
      else this.scene.start('play')
    })

    void dim
  }
}
