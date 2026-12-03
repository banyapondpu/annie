import Phaser from 'phaser'
import { createAudio } from '../audio.js'
import { makeTraveler, paintBackdrop } from '../art.js'
import { formatScore, readBest } from '../logic.js'
import { COL, text } from '../ui.js'

const CAST = [
  {
    name: 'Pippa Snax',
    traits: {
      skin: 0xf2c09a,
      body: 0x14c8b8,
      bodyStyle: 'dots',
      accent: 0xf2c14e,
      eyes: 'dot',
      mouth: 'grin',
      hat: 'beanie',
      hatColor: 0xff7a1a,
      hair: 'bob',
      hairColor: 0xe23e8c,
      glasses: 'round',
      beard: 'none',
      freckles: true,
      mustache: false,
      earring: true,
      blush: true,
    },
  },
  {
    name: 'Bibble Crumb',
    traits: {
      skin: 0xd9a066,
      body: 0x243056,
      bodyStyle: 'buttons',
      accent: 0xfff6e4,
      eyes: 'oval',
      mouth: 'grin',
      hat: 'fedora',
      hatColor: 0x7b3ff0,
      hair: 'bald',
      hairColor: 0x2b2118,
      glasses: 'none',
      beard: 'full',
      freckles: false,
      mustache: true,
      earring: false,
      blush: true,
    },
  },
  {
    name: 'Noodle Honk',
    traits: {
      skin: 0xffe0cc,
      body: 0xe23e8c,
      bodyStyle: 'plain',
      accent: 0xf2c14e,
      eyes: 'dot',
      mouth: 'pursed',
      hat: 'police',
      hatColor: 0x243056,
      hair: 'afro',
      hairColor: 0xff7a1a,
      glasses: 'square',
      beard: 'none',
      freckles: true,
      mustache: false,
      earring: true,
      blush: true,
    },
  },
]

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('title')
  }

  create() {
    const audio = this.registry.get('audio') || createAudio()
    this.registry.set('audio', audio)

    const bg = this.add.graphics()
    paintBackdrop(bg)

    text(this, 360, 210, 'GOOF GATE', 22, COL.navyCss)
    text(this, 360, 290, 'PRETTY,', 92, COL.inkCss)
    const please = text(this, 360, 390, 'PLEASE!', 92, COL.navyCss)
    please.setAngle(-3)
    text(this, 360, 470, 'a very serious border', 28, COL.inkCss)

    const counter = this.add.graphics().setDepth(2)
    CAST.forEach((person, i) => {
      const actor = makeTraveler(this, person, 140 + i * 220, 640, 0.62)
      actor.startIdle()
      this.tweens.add({
        targets: actor.root,
        y: 628,
        duration: 800 + i * 140,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
    })
    counter.fillStyle(0xc47e2a, 1)
    counter.fillRect(0, 790, 720, 22)
    counter.fillStyle(0xe7a23a, 1)
    counter.fillRect(0, 812, 720, 50)
    counter.fillStyle(0xf0c16a, 1)
    counter.fillRect(0, 812, 720, 10)

    const deny = text(this, 180, 980, '←  DENY', 32, COL.redCss)
    const ok = text(this, 540, 980, 'APPROVE  →', 32, COL.greenCss)
    deny.setAngle(-6)
    ok.setAngle(6)

    const start = text(this, 360, 1100, 'TAP TO START', 40, COL.creamCss, {
      stroke: COL.navyCss,
      strokeWidth: 8,
    })
    this.tweens.add({
      targets: start,
      scale: 1.06,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })

    text(this, 360, 1188, `BEST  ${formatScore(readBest())}`, 26, COL.inkCss)

    this.input.once('pointerdown', () => {
      audio.resume()
      this.scene.start('play')
    })
  }
}
