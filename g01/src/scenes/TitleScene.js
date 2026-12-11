import Phaser from 'phaser'
import { createAudio } from '../audio.js'
import { makeTraveler, paintBackdrop } from '../art.js'
import { maybeMountInstallHint } from '../installHint.js'
import {
  commitStreak,
  dateStamp,
  formatScore,
  formatStamp,
  readBest,
  readStreak,
  recordDailyPlay,
  visibleStreak,
} from '../logic.js'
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

    this.playBtn = this.makeButton(188, 1092, 250, 78, COL.navy, 'PLAY', '', COL.creamCss)
    const today = dateStamp(new Date())
    this.dailyBtn = this.makeButton(500, 1092, 300, 96, COL.gold, 'DAILY', formatStamp(today), COL.inkCss)
    this.tweens.add({
      targets: this.playBtn,
      scale: 1.04,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })

    this.collectBtn = this.makeButton(360, 1194, 360, 64, COL.cream, 'COLLECTION', '', COL.navyCss)
    const streak = visibleStreak(today, readStreak())
    if (streak > 0) text(this, 200, 1258, `🔥 streak ${streak}`, 22, '#E09A00')
    text(this, streak > 0 ? 520 : 360, 1258, `BEST  ${formatScore(readBest())}`, 22, COL.inkCss)

    this.onPointer = (pointer) => {
      audio.resume()
      if (this.collectBtn.getBounds().contains(pointer.x, pointer.y)) {
        this.scene.start('collection')
        return
      }
      if (this.dailyBtn.getBounds().contains(pointer.x, pointer.y)) {
        const stamp = dateStamp(new Date())
        const next = commitStreak(stamp)
        recordDailyPlay(stamp)
        this.scene.start('play', {
          daily: true,
          stamp,
          dailyLabel: formatStamp(stamp),
          streak: next.count,
        })
        return
      }
      if (this.playBtn.getBounds().contains(pointer.x, pointer.y)) this.scene.start('play')
    }
    this.input.on('pointerup', this.onPointer)
    this.events.once('shutdown', () => this.input.off('pointerup', this.onPointer))
    maybeMountInstallHint()
  }

  makeButton(x, y, w, h, fill, label, sub, labelColor) {
    const root = this.add.container(x, y).setDepth(5)
    const g = this.add.graphics()
    g.fillStyle(fill, 1)
    g.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2)
    g.lineStyle(4, COL.ink, 1)
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2)
    root.add(g)
    root.add(text(this, 0, sub ? -16 : 0, label, 32, labelColor))
    if (sub) root.add(text(this, 0, 18, sub, 16, COL.navyCss))
    root.add(this.add.rectangle(0, 0, w, h, 0xffffff, 0.001))
    return root
  }
}
