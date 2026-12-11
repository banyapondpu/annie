import Phaser from 'phaser'
import { mountPoster, paintBooth, paintStampShape } from '../art.js'
import { createAudio } from '../audio.js'
import { createHaptics } from '../haptics.js'
import { BOOTH_ITEMS, buyItem, equipItem, readCoins, readCosmetics, writeCoins, writeCosmetics } from '../logic.js'
import { COL, text } from '../ui.js'

const TABS = [
  ['ink', 'INK'],
  ['shape', 'SHAPE'],
  ['poster', 'POSTER'],
]

const NOTES = {
  ink: 'Approve ink. Deny stays red.',
  shape: 'The shape of your stamp.',
  poster: 'A poster on the booth wall.',
}

function paintLock(g, x, y) {
  g.lineStyle(4, COL.ink, 1)
  g.beginPath()
  g.arc(x, y - 6, 8, Math.PI, 0, false)
  g.strokePath()
  g.fillStyle(COL.gold, 1)
  g.fillRoundedRect(x - 11, y - 4, 22, 16, 4)
  g.fillStyle(COL.ink, 1)
  g.fillRoundedRect(x - 9, y - 2, 18, 12, 3)
}

export class CollectionScene extends Phaser.Scene {
  constructor() {
    super('collection')
  }

  create() {
    this.audio = this.registry.get('audio') || createAudio()
    this.registry.set('audio', this.audio)
    this.haptics = this.registry.get('haptics') || createHaptics()
    this.registry.set('haptics', this.haptics)
    this.coins = readCoins()
    this.look = readCosmetics()
    this.tab = 'ink'
    this.cards = []

    const bg = this.add.graphics().setDepth(0)
    paintBooth(bg)
    const board = this.add.graphics().setDepth(1)
    board.fillStyle(COL.cream, 0.94)
    board.fillRoundedRect(24, 168, 672, 980, 28)
    board.lineStyle(4, COL.navy, 1)
    board.strokeRoundedRect(24, 168, 672, 980, 28)

    text(this, 48, 86, 'COLLECTION', 40, COL.inkCss, { originX: 0 }).setDepth(5)
    const coin = this.add.graphics().setDepth(5)
    coin.fillStyle(COL.gold, 1)
    coin.fillCircle(642, 86, 18)
    coin.fillStyle(COL.cream, 1)
    coin.fillCircle(642, 86, 8)
    this.coinText = text(this, 612, 86, String(this.coins), 32, COL.inkCss, { originX: 1 }).setDepth(5)

    this.tabBtns = {}
    TABS.forEach(([id, label], i) => {
      const root = this.add.container(140 + i * 220, 230).setDepth(6)
      const g = this.add.graphics()
      const word = text(this, 0, 0, label, 26, COL.inkCss)
      root.add([g, word, this.add.rectangle(0, 0, 200, 64, 0xffffff, 0.001)])
      root.plate = g
      root.word = word
      this.tabBtns[id] = root
    })
    this.note = text(this, 360, 300, '', 22, COL.navyCss).setDepth(6)
    this.paintTabs()
    this.drawShelf()

    this.backBtn = this.add.container(360, 1216).setDepth(6)
    const backG = this.add.graphics()
    backG.fillStyle(COL.navy, 1)
    backG.fillRoundedRect(-120, -32, 240, 64, 32)
    this.backBtn.add([backG, text(this, 0, 0, 'BACK', 28, COL.creamCss), this.add.rectangle(0, 0, 240, 64, 0xffffff, 0.001)])

    this.onPointer = (pointer) => this.handlePointer(pointer)
    this.input.on('pointerup', this.onPointer)
    this.events.once('shutdown', () => {
      this.input.off('pointerup', this.onPointer)
      this.tweens.killAll()
    })
  }

  paintTabs() {
    for (const [id] of TABS) {
      const btn = this.tabBtns[id]
      const on = id === this.tab
      btn.plate.clear()
      btn.plate.fillStyle(on ? COL.navy : COL.cream, 1)
      btn.plate.fillRoundedRect(-96, -30, 192, 60, 30)
      btn.plate.lineStyle(4, COL.ink, 1)
      btn.plate.strokeRoundedRect(-96, -30, 192, 60, 30)
      btn.word.setColor(on ? COL.creamCss : COL.inkCss)
    }
    this.note.setText(NOTES[this.tab])
  }

  drawShelf() {
    this.shelf?.destroy(true)
    this.shelf = this.add.container(0, 0).setDepth(4)
    this.cards = []
    const items = BOOTH_ITEMS.filter((item) => item.slot === this.tab)
    items.forEach((item, index) => {
      const card = this.itemCard(item, 190 + (index % 2) * 340, 440 + Math.floor(index / 2) * 230)
      this.cards.push(card)
      this.shelf.add(card)
    })
  }

  itemCard(item, x, y) {
    const owned = this.look.owned.includes(item.id)
    const equipped = this.look.equipped[item.slot] === item.id
    const root = this.add.container(x, y)
    const g = this.add.graphics()
    g.fillStyle(COL.cream, 1)
    g.fillRoundedRect(-150, -100, 300, 200, 24)
    g.lineStyle(equipped ? 6 : 4, equipped ? COL.gold : COL.navy, 1)
    g.strokeRoundedRect(-150, -100, 300, 200, 24)
    root.add(g)
    const preview = this.add.container(0, -28)
    if (item.slot === 'poster') {
      preview.add(mountPoster(this, item.id))
      preview.setScale(0.52)
    } else {
      const ink = BOOTH_ITEMS.find((entry) => entry.id === this.look.equipped.ink)
      const stamp = this.add.graphics()
      paintStampShape(stamp, item.shape || 'round', item.color || ink?.color || COL.green, 40)
      preview.add(stamp)
    }
    if (!owned) preview.setAlpha(0.45)
    root.add(preview)
    root.add(text(this, 0, 48, item.name, 22, COL.inkCss))
    if (!owned) {
      const lock = this.add.graphics()
      paintLock(lock, -36, 80)
      root.add(lock)
      root.add(text(this, 16, 80, String(item.price), 22, COL.inkCss))
    } else {
      root.add(text(this, 0, 80, equipped ? 'EQUIPPED' : 'OWNED', 18, equipped ? '#E09A00' : COL.navyCss))
    }
    root.add(this.add.rectangle(0, 0, 300, 200, 0xffffff, 0.001))
    root.item = item
    return root
  }

  handlePointer(pointer) {
    this.audio.resume()
    if (this.backBtn.getBounds().contains(pointer.x, pointer.y)) {
      this.scene.start('title')
      return
    }
    for (const [id] of TABS) {
      if (this.tabBtns[id].getBounds().contains(pointer.x, pointer.y)) {
        if (this.tab !== id) {
          this.tab = id
          this.audio.tap()
          this.paintTabs()
          this.drawShelf()
        }
        return
      }
    }
    for (const card of this.cards) {
      if (card.getBounds().contains(pointer.x, pointer.y)) {
        this.pick(card)
        return
      }
    }
  }

  pick(card) {
    const item = card.item
    const state = { coins: this.coins, owned: this.look.owned, equipped: this.look.equipped }
    if (state.owned.includes(item.id)) {
      if (state.equipped[item.slot] === item.id) return
      const next = equipItem(item.id, state)
      if (!next.ok) return
      this.look = writeCosmetics(next)
      this.audio.tap()
      this.drawShelf()
      this.pop(this.cards.find((entry) => entry.item.id === item.id))
      return
    }
    const next = buyItem(item.id, state)
    if (!next.ok) {
      this.audio.nope()
      this.tweens.add({ targets: card, x: card.x + 8, duration: 40, yoyo: true, repeat: 2 })
      return
    }
    this.coins = writeCoins(next.coins)
    this.look = writeCosmetics(next)
    this.coinText.setText(String(this.coins))
    this.haptics.stamp()
    this.audio.tap()
    this.drawShelf()
    this.pop(this.cards.find((entry) => entry.item.id === item.id))
  }

  pop(card) {
    if (!card) return
    card.setScale(0.9)
    this.tweens.add({ targets: card, scale: 1, duration: 180, ease: 'Back.easeOut' })
  }
}
