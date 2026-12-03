import Phaser from 'phaser'
import { createAudio } from '../audio.js'
import { makeTraveler, paintBackdrop } from '../art.js'
import { formatScore, readBest } from '../logic.js'
import { COL, text } from '../ui.js'

const CAST = [
  {
    name: 'Pippa Snax',
    traits: {
      skin: 0xf6c7a1,
      body: 0x7b61ff,
      bodyStyle: 'dots',
      accent: 0xffe08a,
      head: 'round',
      eye: 'big',
      eyeColor: 0x2e6bff,
      mouth: 'smile',
      hat: 'prop',
      hatColor: 0xffb703,
      hair: 'puff',
      hairColor: 0x6b3a2a,
      glasses: 'round',
      extra: 'blush',
    },
  },
  {
    name: 'Bibble Crumb',
    traits: {
      skin: 0xe0b07a,
      body: 0x3d7eff,
      bodyStyle: 'buttons',
      accent: 0xffffff,
      head: 'wide',
      eye: 'happy',
      eyeColor: 0x3d2b1f,
      mouth: 'open',
      hat: 'crown',
      hatColor: 0xffb703,
      hair: 'spikes',
      hairColor: 0x2b2118,
      glasses: 'none',
      extra: 'mustache',
    },
  },
  {
    name: 'Noodle Honk',
    traits: {
      skin: 0xffe0cc,
      body: 0x2ec4b6,
      bodyStyle: 'overalls',
      accent: 0x577590,
      head: 'tall',
      eye: 'star',
      eyeColor: 0x6c4ab6,
      mouth: 'teeth',
      hat: 'flower',
      hatColor: 0xff8ec7,
      hair: 'bun',
      hairColor: 0xe6b15a,
      glasses: 'none',
      extra: 'both',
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
      const actor = makeTraveler(this, person.traits, person.name, 140 + i * 220, 690, 0.58)
      actor.startIdle()
      this.tweens.add({
        targets: actor.root,
        y: 678,
        duration: 800 + i * 140,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      })
    })
    counter.fillStyle(0xc47e2a, 1)
    counter.fillRect(0, 760, 720, 28)
    counter.fillStyle(0xe7a23a, 1)
    counter.fillRect(0, 788, 720, 70)
    counter.fillStyle(0xf0c16a, 1)
    counter.fillRect(0, 788, 720, 12)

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
