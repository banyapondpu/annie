import { ORIGINAL_WIDTH, SLAB_H, WORLD_H, WORLD_W } from './logic.js'

export const INK = 0x3a2a28
export const TEX_W = ORIGINAL_WIDTH
export const TEX_H = SLAB_H

const SKY_LOW = [0xf7c9a8, 0xf6d7b0, 0xc9e4f2]
const SKY_MID = [0xf6c445, 0xf4a3b5, 0x9fd4c8]
const SKY_HIGH = [0x7b6bb0, 0x3d6b8c, 0x243056]

function lerp(a, b, t) {
  return a + (b - a) * t
}

function lerpColor(a, b, t) {
  const ar = (a >> 16) & 255
  const ag = (a >> 8) & 255
  const ab = a & 255
  const br = (b >> 16) & 255
  const bg = (b >> 8) & 255
  const bb = b & 255
  const r = Math.round(lerp(ar, br, t))
  const g = Math.round(lerp(ag, bg, t))
  const bl = Math.round(lerp(ab, bb, t))
  return (r << 16) | (g << 8) | bl
}

function mixSky(height) {
  const t = Math.max(0, Math.min(1, height / 28))
  if (t < 0.5) {
    const u = t / 0.5
    return SKY_LOW.map((c, i) => lerpColor(c, SKY_MID[i], u))
  }
  const u = (t - 0.5) / 0.5
  return SKY_MID.map((c, i) => lerpColor(c, SKY_HIGH[i], u))
}

function strokeRound(g, x, y, w, h, r, color = INK, width = 4) {
  g.lineStyle(width, color, 1)
  g.strokeRoundedRect(x, y, w, h, r)
}

export function paintRiceSlab(g, w = TEX_W, h = TEX_H) {
  g.fillStyle(INK, 1)
  g.fillRoundedRect(0, 0, w, h, 14)
  g.fillStyle(0xfff6e4, 1)
  g.fillRoundedRect(3, 3, w - 6, h - 6, 12)
  g.fillStyle(0xf3e2c4, 1)
  g.fillRoundedRect(3, h * 0.62, w - 6, h * 0.32, 10)
  g.fillStyle(0x7bc47f, 1)
  g.fillRoundedRect(10, h - 14, w - 20, 8, 4)
  g.lineStyle(2, 0x3e8a4a, 1)
  g.beginPath()
  g.moveTo(18, h - 10)
  g.lineTo(w - 18, h - 10)
  g.strokePath()

  const grains = [
    [22, 16], [48, 22], [76, 14], [104, 24], [132, 15], [160, 23],
    [188, 16], [216, 22], [244, 14], [272, 24], [300, 16], [328, 22],
    [356, 15], [36, 34], [64, 38], [92, 32], [120, 37], [148, 33],
    [176, 38], [204, 32], [232, 37], [260, 33], [288, 38], [316, 32],
    [344, 36], [54, 46], [110, 45], [168, 47], [226, 45], [284, 47], [338, 44],
  ]
  for (const [gx, gy] of grains) {
    if (gx > w - 16) continue
    g.fillStyle(0xf0dcb8, 1)
    g.fillEllipse(gx, gy, 11, 6)
    g.fillStyle(0xfffaf0, 0.9)
    g.fillEllipse(gx - 1, gy - 1, 6, 3)
  }

  g.lineStyle(3, 0xfffdf6, 0.85)
  g.beginPath()
  g.moveTo(24, 12)
  for (let x = 24; x < w - 24; x += 18) {
    g.lineTo(x + 9, 16)
    g.lineTo(x + 18, 12)
  }
  g.strokePath()
  strokeRound(g, 3, 3, w - 6, h - 6, 12, INK, 3)
}

export function paintMangoSlab(g, w = TEX_W, h = TEX_H) {
  g.fillStyle(INK, 1)
  g.fillRoundedRect(0, 0, w, h, 14)
  g.fillStyle(0xf6c445, 1)
  g.fillRoundedRect(3, 3, w - 6, h - 6, 12)
  g.fillStyle(0xf0a202, 1)
  g.fillRoundedRect(3, h * 0.58, w - 6, h * 0.36, 10)
  g.fillStyle(0xf08a3a, 0.55)
  g.fillEllipse(w * 0.78, h * 0.42, 70, 28)
  g.fillStyle(0xffe08a, 0.9)
  g.fillEllipse(w * 0.28, h * 0.32, 90, 16)

  g.lineStyle(3, 0xd98412, 1)
  g.beginPath()
  g.moveTo(28, h * 0.52)
  g.lineTo(w * 0.42, h * 0.38)
  g.lineTo(w * 0.58, h * 0.56)
  g.lineTo(w * 0.74, h * 0.4)
  g.strokePath()

  const cubes = [40, 88, 136, 184, 232, 280, 328]
  for (const cx of cubes) {
    if (cx > w - 28) continue
    g.fillStyle(0xffd56a, 1)
    g.fillRoundedRect(cx, 12, 28, 18, 5)
    g.lineStyle(2, INK, 0.55)
    g.strokeRoundedRect(cx, 12, 28, 18, 5)
  }

  g.fillStyle(0x7bc47f, 1)
  g.fillEllipse(w - 28, 16, 22, 12)
  g.lineStyle(2, INK, 1)
  g.strokeEllipse(w - 28, 16, 22, 12)
  g.lineStyle(2, 0x3e8a4a, 1)
  g.beginPath()
  g.moveTo(w - 36, 16)
  g.lineTo(w - 18, 16)
  g.strokePath()
  strokeRound(g, 3, 3, w - 6, h - 6, 12, INK, 3)
}

function boat(g, x, y, s, hull) {
  g.fillStyle(INK, 1)
  g.fillEllipse(x, y + 10 * s, 150 * s, 28 * s)
  g.fillStyle(hull, 1)
  g.fillEllipse(x, y + 8 * s, 140 * s, 22 * s)
  g.fillStyle(0xf6c445, 1)
  g.fillCircle(x - 24 * s, y, 10 * s)
  g.fillStyle(0xfff6e4, 1)
  g.fillRoundedRect(x + 4 * s, y - 10 * s, 28 * s, 12 * s, 4 * s)
  g.lineStyle(3, INK, 1)
  g.strokeEllipse(x, y + 8 * s, 140 * s, 22 * s)
}

function lantern(g, x, y, color) {
  g.lineStyle(2, INK, 1)
  g.beginPath()
  g.moveTo(x, y - 18)
  g.lineTo(x, y - 8)
  g.strokePath()
  g.fillStyle(INK, 1)
  g.fillRoundedRect(x - 11, y - 8, 22, 26, 8)
  g.fillStyle(color, 1)
  g.fillRoundedRect(x - 8, y - 5, 16, 20, 6)
  g.fillStyle(0xfff6e4, 0.55)
  g.fillCircle(x, y + 4, 4)
}

export function paintMarket(g, height = 0) {
  const sky = mixSky(height)
  const bands = 32
  for (let i = 0; i < bands; i++) {
    const t = i / (bands - 1)
    const color = t < 0.55 ? lerpColor(sky[0], sky[1], t / 0.55) : lerpColor(sky[1], sky[2], (t - 0.55) / 0.45)
    g.fillStyle(color, 1)
    g.fillRect(0, Math.floor((i * WORLD_H) / bands), WORLD_W, Math.ceil(WORLD_H / bands) + 1)
  }

  const sunY = 210 - Math.min(80, height * 2)
  g.fillStyle(0xffe08a, 0.95)
  g.fillCircle(560, sunY, 54)
  g.fillStyle(0xfff6d0, 0.9)
  g.fillCircle(560, sunY, 34)

  g.fillStyle(0xffffff, 0.55)
  g.fillEllipse(140, 180, 120, 36)
  g.fillEllipse(190, 172, 80, 28)
  g.fillEllipse(340, 150, 100, 30)

  g.fillStyle(0x8fbf88, 1)
  g.fillEllipse(80, 760, 260, 90)
  g.fillEllipse(640, 780, 280, 100)
  g.fillStyle(0x6aa56a, 1)
  g.fillTriangle(70, 760, 110, 690, 150, 760)
  g.fillTriangle(560, 780, 610, 700, 660, 780)

  const water = lerpColor(0x7ec8c0, 0x3d6b8c, Math.min(1, height / 24))
  g.fillStyle(water, 1)
  g.fillRect(0, 820, WORLD_W, 460)
  g.fillStyle(0xffffff, 0.18)
  for (let i = 0; i < 7; i++) {
    g.fillEllipse(80 + i * 100, 860 + (i % 3) * 28, 70, 10)
  }

  boat(g, 150, 900, 1, 0xc9844a)
  boat(g, 520, 940, 0.86, 0xe09a5a)
  boat(g, 340, 980, 1.1, 0xb56d3a)

  lantern(g, 70, 250, 0xf4a3b5)
  lantern(g, 120, 270, 0xf6c445)
  lantern(g, 640, 240, 0xf08a3a)
  lantern(g, 590, 268, 0x7bc47f)

  g.fillStyle(0xc9844a, 1)
  g.fillRect(0, 1128, WORLD_W, 152)
  g.fillStyle(0xe0a86a, 1)
  g.fillRect(0, 1128, WORLD_W, 16)
  g.lineStyle(3, INK, 0.35)
  for (let i = 0; i < 6; i++) {
    g.beginPath()
    g.moveTo(0, 1160 + i * 20)
    g.lineTo(WORLD_W, 1160 + i * 20)
    g.strokePath()
  }
}

export function paintLeafPlate(g, x, y, w) {
  g.fillStyle(INK, 1)
  g.fillEllipse(x, y + 8, w + 36, 28)
  g.fillStyle(0x7bc47f, 1)
  g.fillEllipse(x, y + 4, w + 24, 22)
  g.fillStyle(0x3e8a4a, 1)
  g.fillEllipse(x, y + 8, w + 8, 12)
}

export function ensureTextures(scene) {
  if (!scene.textures.exists('slab-rice')) {
    const rice = scene.make.graphics({ add: false })
    paintRiceSlab(rice)
    rice.generateTexture('slab-rice', TEX_W, TEX_H)
    rice.destroy()
  }
  if (!scene.textures.exists('slab-mango')) {
    const mango = scene.make.graphics({ add: false })
    paintMangoSlab(mango)
    mango.generateTexture('slab-mango', TEX_W, TEX_H)
    mango.destroy()
  }
  if (!scene.textures.exists('cream')) {
    const cream = scene.make.graphics({ add: false })
    cream.fillStyle(0xfff6e4, 1)
    cream.fillCircle(8, 8, 7)
    cream.fillStyle(0xffffff, 0.8)
    cream.fillCircle(6, 6, 3)
    cream.generateTexture('cream', 16, 16)
    cream.destroy()
  }
  if (!scene.textures.exists('mango-bit')) {
    const bit = scene.make.graphics({ add: false })
    bit.fillStyle(0xf6c445, 1)
    bit.fillRoundedRect(1, 1, 12, 10, 3)
    bit.lineStyle(2, INK, 1)
    bit.strokeRoundedRect(1, 1, 12, 10, 3)
    bit.generateTexture('mango-bit', 14, 12)
    bit.destroy()
  }
  if (!scene.textures.exists('gold-bit')) {
    const gold = scene.make.graphics({ add: false })
    gold.fillStyle(0xf6c445, 1)
    gold.fillCircle(7, 7, 6)
    gold.generateTexture('gold-bit', 14, 14)
    gold.destroy()
  }
  for (const kind of ['rice', 'mango']) {
    for (const id of Object.keys(TOPPING_PAINT)) {
      const key = slabTexture(kind, id)
      if (scene.textures.exists(key)) continue
      const g = scene.make.graphics({ add: false })
      if (kind === 'mango') paintMangoSlab(g)
      else paintRiceSlab(g)
      paintTopping(g, id)
      g.generateTexture(key, TEX_W, TEX_H)
      g.destroy()
    }
  }
}

export function slabTexture(kind, toppingId = null) {
  const base = kind === 'mango' ? 'slab-mango' : 'slab-rice'
  return toppingId ? `${base}-${toppingId}` : base
}

function paintCoconut(g, w, h) {
  g.fillStyle(0xfffdf8, 0.95)
  g.fillRoundedRect(18, 8, w - 36, 18, 8)
  g.lineStyle(4, 0xffffff, 1)
  g.beginPath()
  g.moveTo(28, 12)
  for (let x = 28; x < w - 28; x += 22) {
    g.lineTo(x + 11, 22)
    g.lineTo(x + 22, 12)
  }
  g.strokePath()
  g.fillStyle(0xffffff, 1)
  g.fillCircle(w * 0.28, 16, 5)
  g.fillCircle(w * 0.52, 20, 4)
  g.fillCircle(w * 0.7, 15, 5)
}

function paintSesame(g, w, h) {
  const seeds = [36, 68, 102, 138, 174, 210, 246, 282, 318, 352]
  for (let i = 0; i < seeds.length; i++) {
    const x = seeds[i]
    if (x > w - 18) continue
    g.fillStyle(i % 2 ? 0xc9844a : 0xe8c27a, 1)
    g.fillEllipse(x, 16 + (i % 3) * 5, 9, 5)
    g.lineStyle(1, INK, 0.45)
    g.strokeEllipse(x, 16 + (i % 3) * 5, 9, 5)
  }
}

function paintMung(g, w, h) {
  const beans = [40, 78, 116, 154, 192, 230, 268, 306, 344]
  for (const x of beans) {
    if (x > w - 18) continue
    g.fillStyle(0xe6c84a, 1)
    g.fillEllipse(x, 18, 12, 8)
    g.fillStyle(0xf6e38a, 1)
    g.fillEllipse(x - 2, 16, 5, 3)
    g.lineStyle(1.5, INK, 0.5)
    g.strokeEllipse(x, 18, 12, 8)
  }
}

function paintPandan(g, w, h) {
  g.fillStyle(0x5aa85c, 1)
  g.fillTriangle(24, 22, 70, 8, 78, 24)
  g.fillTriangle(w - 90, 10, w - 28, 20, w - 70, 26)
  g.lineStyle(2, INK, 0.7)
  g.strokeTriangle(24, 22, 70, 8, 78, 24)
  g.fillStyle(0x7bc47f, 1)
  g.fillRoundedRect(w * 0.38, 10, 70, 8, 4)
  g.lineStyle(2, 0x3e8a4a, 1)
  g.beginPath()
  g.moveTo(w * 0.4, 14)
  g.lineTo(w * 0.4 + 62, 14)
  g.strokePath()
}

function paintButterfly(g, w, h) {
  const spots = [48, 120, 200, 280, 340]
  for (const x of spots) {
    if (x > w - 20) continue
    g.fillStyle(0x6b5bd6, 1)
    g.fillEllipse(x - 7, 16, 12, 8)
    g.fillEllipse(x + 7, 16, 12, 8)
    g.fillStyle(0x9b8cff, 1)
    g.fillCircle(x, 16, 4)
    g.lineStyle(1.5, INK, 0.55)
    g.strokeEllipse(x - 7, 16, 12, 8)
    g.strokeEllipse(x + 7, 16, 12, 8)
  }
}

const TOPPING_PAINT = {
  coconut: paintCoconut,
  sesame: paintSesame,
  mung: paintMung,
  pandan: paintPandan,
  butterfly: paintButterfly,
}

export function paintTopping(g, id, w = TEX_W, h = TEX_H) {
  TOPPING_PAINT[id]?.(g, w, h)
}

export function paintToppingIcon(g, id, x, y, locked = false) {
  g.fillStyle(INK, 1)
  g.fillCircle(x, y, 28)
  g.fillStyle(locked ? 0xd9cfc4 : 0xfff6e4, 1)
  g.fillCircle(x, y, 24)
  if (locked) {
    g.fillStyle(0x8a7a70, 1)
    g.fillRoundedRect(x - 8, y - 2, 16, 12, 3)
    g.lineStyle(3, 0x8a7a70, 1)
    g.beginPath()
    g.arc(x, y - 4, 7, Math.PI, 0, false)
    g.strokePath()
    return
  }
  if (id === 'coconut') {
    g.fillStyle(0xffffff, 1)
    g.fillEllipse(x, y + 2, 26, 14)
    g.lineStyle(2, 0xd9cfc4, 1)
    g.strokeEllipse(x, y + 2, 26, 14)
  } else if (id === 'sesame') {
    g.fillStyle(0xc9844a, 1)
    g.fillEllipse(x - 7, y, 8, 5)
    g.fillEllipse(x + 6, y - 4, 8, 5)
    g.fillEllipse(x + 2, y + 6, 8, 5)
  } else if (id === 'mung') {
    g.fillStyle(0xe6c84a, 1)
    g.fillEllipse(x - 6, y + 2, 11, 8)
    g.fillEllipse(x + 7, y - 2, 11, 8)
  } else if (id === 'pandan') {
    g.fillStyle(0x5aa85c, 1)
    g.fillTriangle(x - 14, y + 8, x, y - 12, x + 14, y + 8)
  } else if (id === 'butterfly') {
    g.fillStyle(0x6b5bd6, 1)
    g.fillEllipse(x - 8, y, 14, 10)
    g.fillEllipse(x + 8, y, 14, 10)
    g.fillStyle(0xf6c445, 1)
    g.fillCircle(x, y, 4)
  }
}

export function makeToppingRow(scene, x, y, unlockedIds) {
  const root = scene.add.container(x, y)
  const ids = ['coconut', 'sesame', 'mung', 'pandan', 'butterfly']
  const have = new Set(unlockedIds || [])
  ids.forEach((id, i) => {
    const g = scene.add.graphics()
    paintToppingIcon(g, id, (i - 2) * 72, 0, !have.has(id))
    root.add(g)
  })
  return root
}

export function makeHeroStack(scene, x, y) {
  ensureTextures(scene)
  const root = scene.add.container(x, y)
  const leaf = scene.add.graphics()
  paintLeafPlate(leaf, 0, 78, 220)
  const rice = scene.add.image(0, 48, 'slab-rice').setDisplaySize(240, 50)
  const mango = scene.add.image(0, 2, 'slab-mango').setDisplaySize(220, 50)
  const rice2 = scene.add.image(0, -44, 'slab-rice').setDisplaySize(200, 50)
  const mango2 = scene.add.image(0, -90, 'slab-mango').setDisplaySize(180, 50)
  root.add([leaf, rice, mango, rice2, mango2])
  return root
}
