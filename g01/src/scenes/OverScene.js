import Phaser from 'phaser'
import { paintBackdrop, paintStampShape } from '../art.js'
import { createHaptics } from '../haptics.js'
import { maybeMountInstallHint } from '../installHint.js'
import { equippedLook, formatScore, overQuip, readCosmetics, shiftReport } from '../logic.js'
import { COL, text } from '../ui.js'

const CARD_X = 72
const CARD_Y = 48
const CARD_W = 576
const CARD_H = 1024
const SHARE_URL = 'https://annie-g01.vercel.app'

function shareBlurb(report) {
  if (report.daily) {
    const short = String(report.dailyLabel || '').split(' ').slice(0, 2).join(' ')
    return `Daily ${short}: ${formatScore(report.score)} pts — beat me! ${SHARE_URL}`
  }
  const stamp = report.approved ? 'APPROVED' : 'DENIED'
  return `${report.title} — ${formatScore(report.score)} points, day ${report.day}, combo x${report.bestCombo}, aliens ${report.aliens}. ${stamp}. Play Pretty, Please! ${SHARE_URL}`
}

function canShareFile(file) {
  try {
    return typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })
  } catch {
    return false
  }
}

function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1500)
}

async function copyText(value) {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    return false
  }
}

function imageToBlob(img) {
  const canvas = document.createElement('canvas')
  canvas.width = CARD_W
  canvas.height = CARD_H
  const ctx = canvas.getContext('2d')
  const scaleX = img.width / 720
  const scaleY = img.height / 1280
  ctx.drawImage(
    img,
    CARD_X * scaleX,
    CARD_Y * scaleY,
    CARD_W * scaleX,
    CARD_H * scaleY,
    0,
    0,
    CARD_W,
    CARD_H,
  )
  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'))
}

export class OverScene extends Phaser.Scene {
  constructor() {
    super('over')
  }

  create(data) {
    this.report = shiftReport(data)
    this.best = Math.max(0, Math.floor(Number(data?.best)) || 0)
    this.coinsEarned = Math.max(0, Math.floor(Number(data?.coins) || 0))
    this.sharing = false
    this.haptics = this.registry.get('haptics') || createHaptics()
    this.registry.set('haptics', this.haptics)

    const bg = this.add.graphics()
    paintBackdrop(bg)

    this.buildCard()
    this.buildButtons()
    this.note = text(this, 360, 1104, '', 22, COL.inkCss, { stroke: COL.creamCss, strokeWidth: 6 }).setDepth(30)
    this.note.setAlpha(0)

    this.onPointer = (pointer) => this.handlePointer(pointer)
    this.input.on('pointerup', this.onPointer)
    this.events.once('shutdown', () => {
      this.input.off('pointerup', this.onPointer)
      this.tweens.killAll()
    })
    if (this.report.daily) maybeMountInstallHint()
  }

  buildCard() {
    const report = this.report
    const card = this.add.container(360, CARD_Y + CARD_H / 2).setDepth(2)
    const g = this.add.graphics()
    g.fillStyle(COL.ink, 1)
    g.fillRoundedRect(-288, -512, 576, 1024, 36)
    g.fillStyle(COL.cream, 1)
    g.fillRoundedRect(-276, -500, 552, 1000, 30)
    g.fillStyle(COL.navy, 1)
    g.fillRoundedRect(-276, -500, 552, 118, { tl: 30, tr: 30, bl: 0, br: 0 })
    card.add(g)
    card.add(text(this, 0, -468, 'GOOF GATE', 20, COL.creamCss))
    card.add(text(this, 0, report.daily ? -442 : -430, 'SHIFT REPORT', 36, COL.creamCss))
    if (report.daily) {
      card.add(text(this, 0, -404, `DAILY · ${report.dailyLabel}`, 18, '#FFE08A'))
    }
    card.add(text(this, 0, report.daily ? -312 : -330, report.title, 52, report.title === 'Border Legend' ? '#E09A00' : COL.inkCss))
    card.add(text(this, 0, report.daily ? -258 : -270, overQuip(report.score), 24, COL.navyCss))
    if (report.daily) card.add(text(this, 0, 168, `🔥 streak ${report.streak}`, 28, '#E09A00'))
    card.add(text(this, 0, -170, formatScore(report.score), 76, COL.inkCss))
    card.add(text(this, 0, -112, 'POINTS', 22, COL.navyCss))
    const bestColor = report.score >= this.best && report.score > 0 ? '#E09A00' : COL.inkCss
    card.add(text(this, 0, -60, `BEST  ${formatScore(this.best)}`, 28, bestColor))
    card.add(this.statPill(-176, 30, 'DAY', String(report.day)))
    card.add(this.statPill(0, 30, 'COMBO', `x${report.bestCombo}`))
    card.add(this.statPill(176, 30, 'ALIENS', String(report.aliens), true))
    card.add(this.makeStamp(report.approved))
    this.coinLabel = text(this, 0, 452, '+0 coins', 30, '#E09A00')
    card.add(this.coinLabel)
    this.cardRoot = card
    this.countCoins()
  }

  countCoins() {
    const counter = { v: 0 }
    this.tweens.add({
      targets: counter,
      v: this.coinsEarned,
      duration: 800,
      ease: 'Cubic.easeOut',
      onUpdate: () => {
        if (this.coinLabel?.active) this.coinLabel.setText(`+${Math.floor(counter.v)} coins`)
      },
    })
  }

  statPill(x, y, label, value, alien = false) {
    const pill = this.add.container(x, y)
    const g = this.add.graphics()
    g.fillStyle(COL.cream, 1)
    g.fillRoundedRect(-78, -48, 156, 108, 22)
    g.lineStyle(4, alien ? 0x1fa85a : COL.navy, 1)
    g.strokeRoundedRect(-78, -48, 156, 108, 22)
    pill.add(g)
    pill.add(text(this, 0, -18, label, 16, alien ? '#128A4A' : COL.navyCss))
    pill.add(text(this, 0, 16, value, 32, COL.inkCss))
    return pill
  }

  makeStamp(approved) {
    const look = equippedLook(readCosmetics())
    const root = this.add.container(0, 300)
    const g = this.add.graphics()
    const shape = approved ? look.shape : 'round'
    paintStampShape(g, shape, approved ? look.inkColor : COL.red, 108)
    const fancy = shape !== 'round'
    const word = text(
      this,
      0,
      fancy ? 14 : 0,
      approved ? 'APPROVED' : 'DENIED',
      fancy ? 24 : 32,
      COL.creamCss,
      fancy ? { stroke: COL.inkCss, strokeWidth: 6 } : {},
    )
    const limit = fancy ? 112 : 150
    if (word.width > limit) word.setScale(limit / word.width)
    root.add([g, word])
    root.setAngle(-14)
    root.setScale(1.35)
    this.tweens.add({ targets: root, scale: 1, duration: 320, ease: 'Back.easeOut' })
    return root
  }

  buildButtons() {
    this.shareBtn = this.add.container(210, 1160).setDepth(6)
    const shareG = this.add.graphics()
    shareG.fillStyle(COL.gold, 1)
    shareG.fillRoundedRect(-130, -40, 260, 80, 40)
    shareG.lineStyle(4, COL.ink, 1)
    shareG.strokeRoundedRect(-130, -40, 260, 80, 40)
    const shareHit = this.add.rectangle(0, 0, 260, 80, 0xffffff, 0.001)
    this.shareBtn.add([shareG, text(this, 0, 0, 'SHARE', 32, COL.inkCss), shareHit])
    this.tweens.add({
      targets: this.shareBtn,
      scale: 1.06,
      duration: 700,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    })

    this.retryBtn = this.add.container(510, 1160).setDepth(6)
    const retryG = this.add.graphics()
    retryG.fillStyle(COL.navy, 1)
    retryG.fillRoundedRect(-120, -40, 240, 80, 40)
    const retryHit = this.add.rectangle(0, 0, 240, 80, 0xffffff, 0.001)
    this.retryBtn.add([retryG, text(this, 0, 0, 'RETRY', 32, COL.creamCss), retryHit])

    this.homeText = text(this, 360, 1248, 'HOME', 24, COL.inkCss, { stroke: COL.creamCss, strokeWidth: 6 }).setDepth(6)
  }

  handlePointer(pointer) {
    const audio = this.registry.get('audio')
    audio?.resume()
    if (this.shareBtn.getBounds().contains(pointer.x, pointer.y)) {
      this.haptics.stamp()
      this.shareCard()
      return
    }
    if (this.homeText.getBounds().contains(pointer.x, pointer.y)) {
      this.scene.start('title')
      return
    }
    if (this.retryBtn.getBounds().contains(pointer.x, pointer.y)) {
      if (this.report.daily) {
        this.scene.start('play', {
          daily: true,
          stamp: this.report.stamp,
          dailyLabel: this.report.dailyLabel,
          streak: this.report.streak,
        })
      } else this.scene.start('play')
    }
  }

  showNote(message) {
    this.tweens.killTweensOf(this.note)
    this.note.setText(message).setAlpha(1)
    this.tweens.add({
      targets: this.note,
      alpha: 0,
      delay: 1400,
      duration: 320,
    })
  }

  cardFile() {
    if (this.cardBlob) {
      return Promise.resolve(new File([this.cardBlob], 'pretty-please-shift.png', { type: 'image/png' }))
    }
    return new Promise((resolve, reject) => {
      this.game.renderer.snapshot((img) => {
        if (!img) {
          reject(new Error('snapshot failed'))
          return
        }
        const ready = () => {
          imageToBlob(img).then((blob) => {
            if (!blob) {
              reject(new Error('png failed'))
              return
            }
            this.cardBlob = blob
            resolve(new File([blob], 'pretty-please-shift.png', { type: 'image/png' }))
          }, reject)
        }
        if (img.complete) ready()
        else img.addEventListener('load', ready, { once: true })
      }, 'image/png')
    })
  }

  async shareCard() {
    if (this.sharing) return
    this.sharing = true
    const text = shareBlurb(this.report)
    try {
      const file = await this.cardFile()
      if (canShareFile(file)) {
        try {
          await navigator.share({ files: [file], title: 'Pretty, Please!', text })
          return
        } catch (err) {
          if (err?.name === 'AbortError') return
        }
      }
      downloadBlob(file, 'pretty-please-shift.png')
      const copied = await copyText(text)
      this.showNote(copied ? 'Card saved. Link copied.' : 'Card saved.')
    } catch {
      const copied = await copyText(text)
      this.showNote(copied ? 'Link copied.' : 'Could not share.')
    } finally {
      this.sharing = false
    }
  }
}
