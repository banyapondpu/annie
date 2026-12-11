import { paintBust, makeTraveler, releaseTraveler, takeTraveler } from './flat.js'
import { text } from './ui.js'

export { makeTraveler, releaseTraveler, takeTraveler }

export function drawHeart(g, x, y, s, color) {
  g.fillStyle(color, 1)
  g.fillCircle(x - s * 0.3, y - s * 0.12, s * 0.4)
  g.fillCircle(x + s * 0.3, y - s * 0.12, s * 0.4)
  g.beginPath()
  g.moveTo(x - s * 0.66, y + 1)
  g.lineTo(x + s * 0.66, y + 1)
  g.lineTo(x, y + s * 0.86)
  g.closePath()
  g.fillPath()
  g.fillStyle(0xffffff, 0.35)
  g.fillCircle(x - s * 0.38, y - s * 0.22, s * 0.12)
}

const INK = 0x2a2340

function darken(hex, amt) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + amt))
  const gch = Math.max(0, Math.min(255, ((hex >> 8) & 255) + amt))
  const b = Math.max(0, Math.min(255, (hex & 255) + amt))
  return (r << 16) | (gch << 8) | b
}

function lerpColor(a, b, t) {
  const ar = (a >> 16) & 255
  const ag = (a >> 8) & 255
  const ab = a & 255
  const br = (b >> 16) & 255
  const bg = (b >> 8) & 255
  const bb = b & 255
  const r = Math.round(ar + (br - ar) * t)
  const g = Math.round(ag + (bg - ag) * t)
  const bl = Math.round(ab + (bb - ab) * t)
  return (r << 16) | (g << 8) | bl
}

function disc(g, x, y, r, color, weight) {
  if (weight > 0) {
    g.fillStyle(INK, 1)
    g.fillCircle(x, y, r + weight)
  }
  g.fillStyle(color, 1)
  g.fillCircle(x, y, r)
}

function egg(g, x, y, w, h, color, weight) {
  if (weight > 0) {
    g.fillStyle(INK, 1)
    g.fillEllipse(x, y, w + weight * 2, h + weight * 2)
  }
  g.fillStyle(color, 1)
  g.fillEllipse(x, y, w, h)
}

function box(g, x, y, w, h, r, color, weight) {
  if (weight > 0) {
    g.fillStyle(INK, 1)
    g.fillRoundedRect(x - weight, y - weight, w + weight * 2, h + weight * 2, r + weight)
  }
  g.fillStyle(color, 1)
  g.fillRoundedRect(x, y, w, h, r)
}

function tri(g, x1, y1, x2, y2, x3, y3, color, weight) {
  const cx = (x1 + x2 + x3) / 3
  const cy = (y1 + y2 + y3) / 3
  if (weight > 0) {
    const grow = (x, y) => [cx + (x - cx) * 1.18, cy + (y - cy) * 1.18]
    const a = grow(x1, y1)
    const b = grow(x2, y2)
    const c = grow(x3, y3)
    g.fillStyle(INK, 1)
    g.fillTriangle(a[0], a[1], b[0], b[1], c[0], c[1])
  }
  g.fillStyle(color, 1)
  g.fillTriangle(x1, y1, x2, y2, x3, y3)
}

function star(g, x, y, r, color, weight) {
  const pts = []
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.42
    const a = -Math.PI / 2 + (i * Math.PI) / 5
    pts.push([x + Math.cos(a) * rad, y + Math.sin(a) * rad])
  }
  const draw = (scale, col) => {
    g.fillStyle(col, 1)
    g.beginPath()
    g.moveTo(x + (pts[0][0] - x) * scale, y + (pts[0][1] - y) * scale)
    for (let i = 1; i < pts.length; i++) {
      g.lineTo(x + (pts[i][0] - x) * scale, y + (pts[i][1] - y) * scale)
    }
    g.closePath()
    g.fillPath()
  }
  if (weight > 0) draw(1 + weight / Math.max(r, 1), INK)
  draw(1, color)
}

function strokeArc(g, x, y, r, a0, a1, width) {
  g.lineStyle(width, INK, 1)
  g.beginPath()
  g.arc(x, y, r, a0, a1, false)
  g.strokePath()
}

function drawEyes(g, t, cx, cy, s, w) {
  const y = cy - 2 * s
  const dx = 24 * s
  const style = t.eye
  if (style === 'sleepy') {
    strokeArc(g, cx - dx, y, 12 * s, Math.PI * 1.08, Math.PI * 1.92, Math.max(3, 4 * s))
    strokeArc(g, cx + dx, y, 12 * s, Math.PI * 1.08, Math.PI * 1.92, Math.max(3, 4 * s))
    return
  }
  if (style === 'happy') {
    strokeArc(g, cx - dx, y + 6 * s, 12 * s, Math.PI * 1.15, Math.PI * 1.85, Math.max(3, 4 * s))
    strokeArc(g, cx + dx, y + 6 * s, 12 * s, Math.PI * 1.15, Math.PI * 1.85, Math.max(3, 4 * s))
    return
  }
  if (style === 'star') {
    star(g, cx - dx, y, 14 * s, 0xffb703, w)
    star(g, cx + dx, y, 14 * s, 0xffb703, w)
    return
  }
  const r = style === 'big' ? 15 * s : 9 * s
  for (const side of [-1, 1]) {
    const x = cx + side * dx
    disc(g, x, y, r, 0xffffff, w * 0.65)
    disc(g, x + 2 * s, y + 1 * s, r * 0.55, t.eyeColor, 0)
    g.fillStyle(0xffffff, 1)
    g.fillCircle(x - r * 0.28, y - r * 0.28, Math.max(2, r * 0.22))
  }
}

function drawMouth(g, t, cx, cy, s, w) {
  const y = cy + 24 * s
  if (t.mouth === 'open') {
    egg(g, cx, y, 28 * s, 24 * s, 0x3a2348, w)
    egg(g, cx, y + 6 * s, 16 * s, 10 * s, 0xff8ec7, 0)
    return
  }
  if (t.mouth === 'teeth') {
    box(g, cx - 16 * s, y - 8 * s, 32 * s, 16 * s, 5 * s, 0xffffff, w * 0.6)
    g.lineStyle(Math.max(2, 2.5 * s), INK, 1)
    g.beginPath()
    g.moveTo(cx, y - 8 * s)
    g.lineTo(cx, y + 8 * s)
    g.strokePath()
    return
  }
  if (t.mouth === 'cat') {
    g.lineStyle(Math.max(3, 4 * s), INK, 1)
    g.beginPath()
    g.moveTo(cx - 16 * s, y - 4 * s)
    g.lineTo(cx - 6 * s, y + 8 * s)
    g.lineTo(cx, y)
    g.lineTo(cx + 6 * s, y + 8 * s)
    g.lineTo(cx + 16 * s, y - 4 * s)
    g.strokePath()
    return
  }
  if (t.mouth === 'o') {
    disc(g, cx, y, 9 * s, 0x3a2348, w * 0.5)
    return
  }
  if (t.mouth === 'wavy') {
    strokeArc(g, cx - 8 * s, y, 8 * s, Math.PI * 0.15, Math.PI * 0.85, Math.max(3, 4 * s))
    strokeArc(g, cx + 8 * s, y, 8 * s, Math.PI * 1.15, Math.PI * 1.85, Math.max(3, 4 * s))
    return
  }
  strokeArc(g, cx, y - 6 * s, 16 * s, Math.PI * 0.12, Math.PI * 0.88, Math.max(3, 4 * s))
}

function drawHat(g, t, cx, top, hrX, s, w) {
  if (t.hat === 'none') return
  if (t.hat === 'beanie' || t.hat === 'prop') {
    box(g, cx - hrX * 0.78, top - 28 * s, hrX * 1.56, 40 * s, 18 * s, t.hatColor, w)
    disc(g, cx, top - 28 * s, 12 * s, t.hatColor, w)
    box(g, cx - hrX * 0.92, top + 2 * s, hrX * 1.84, 16 * s, 8 * s, t.hatColor, w)
    if (t.hat === 'prop') {
      g.lineStyle(Math.max(3, 4 * s), INK, 1)
      g.beginPath()
      g.moveTo(cx - 26 * s, top - 34 * s)
      g.lineTo(cx + 26 * s, top - 34 * s)
      g.strokePath()
      disc(g, cx - 26 * s, top - 34 * s, 8 * s, 0x3d7eff, w * 0.5)
      disc(g, cx + 26 * s, top - 34 * s, 8 * s, 0x2ec4b6, w * 0.5)
    }
    return
  }
  if (t.hat === 'tophat') {
    egg(g, cx, top + 8 * s, hrX * 2.1, 18 * s, INK, 0)
    box(g, cx - hrX * 0.55, top - 58 * s, hrX * 1.1, 66 * s, 8 * s, INK, 0)
    box(g, cx - hrX * 0.48, top - 52 * s, hrX * 0.96, 16 * s, 4 * s, t.hatColor, 0)
    return
  }
  if (t.hat === 'flower') {
    const fy = top - 6 * s
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i * Math.PI * 2) / 6
      disc(g, cx + Math.cos(a) * 18 * s, fy + Math.sin(a) * 16 * s, 12 * s, t.hatColor, w * 0.45)
    }
    disc(g, cx, fy, 9 * s, 0xffb703, w * 0.4)
    return
  }
  if (t.hat === 'crown') {
    const y = top + 8 * s
    box(g, cx - hrX * 0.85, y, hrX * 1.7, 18 * s, 4 * s, t.hatColor, w)
    tri(g, cx - hrX * 0.7, y, cx - hrX * 0.35, y - 28 * s, cx, y, t.hatColor, w * 0.4)
    tri(g, cx - hrX * 0.15, y, cx, y - 40 * s, cx + hrX * 0.15, y, t.hatColor, w * 0.4)
    tri(g, cx, y, cx + hrX * 0.35, y - 28 * s, cx + hrX * 0.7, y, t.hatColor, w * 0.4)
    disc(g, cx, y - 36 * s, 5 * s, 0xffb703, 0)
    return
  }
  if (t.hat === 'beret') {
    egg(g, cx + 8 * s, top - 4 * s, hrX * 2.1, hrYSafe(hrX) * 0.7, t.hatColor, w)
    disc(g, cx + hrX * 0.55, top - 8 * s, 7 * s, INK, 0)
    return
  }
  if (t.hat === 'cap') {
    box(g, cx - hrX * 0.15, top - 8 * s, hrX * 1.15, 16 * s, 6 * s, t.hatColor, w)
    egg(g, cx - hrX * 0.15, top + 2 * s, hrX * 1.5, 36 * s, t.hatColor, w)
    return
  }
}

function hrYSafe(hrX) {
  return hrX
}

function drawHairBack(g, t, cx, cy, hrX, hrY, s, w) {
  if (t.hair === 'puff' || t.hair === 'bob') {
    egg(g, cx, cy + 4 * s, hrX * 2.35, hrY * 2.15, t.hairColor, w * 0.45)
  }
  if (t.hair === 'spikes') {
    for (let i = 0; i < 5; i++) {
      const x = cx - hrX + ((i + 0.5) * (hrX * 2)) / 5
      tri(g, x - 10 * s, cy - hrY * 0.2, x, cy - hrY - 28 * s, x + 10 * s, cy - hrY * 0.2, t.hairColor, w * 0.35)
    }
  }
}

function drawHairFront(g, t, cx, cy, hrX, hrY, s, w) {
  if (t.hair === 'bangs') {
    box(g, cx - hrX * 0.92, cy - hrY - 4 * s, hrX * 1.84, hrY * 0.62, 12 * s, t.hairColor, w * 0.4)
  }
  if (t.hair === 'bun') {
    disc(g, cx + hrX * 0.55, cy - hrY * 0.75, 18 * s, t.hairColor, w * 0.45)
  }
  if (t.hair === 'bob') {
    box(g, cx - hrX - 6 * s, cy - 6 * s, 16 * s, hrY * 0.85, 8 * s, t.hairColor, 0)
    box(g, cx + hrX - 10 * s, cy - 6 * s, 16 * s, hrY * 0.85, 8 * s, t.hairColor, 0)
  }
}

let scratchGraphics = null

function scratch(scene) {
  if (!scratchGraphics || !scratchGraphics.scene) scratchGraphics = scene.make.graphics({ add: false })
  scratchGraphics.clear()
  return scratchGraphics
}

function portraitKey(traits, w, h, tells) {
  const t = traits || {}
  return [
    'port',
    w,
    h,
    t.skin,
    t.body,
    t.hair,
    t.hairColor,
    t.hat,
    t.hatColor,
    t.glasses,
    t.eyes,
    t.mouth,
    t.beard,
    (tells || []).join('.'),
  ].join('-')
}

export function makePortrait(scene, traits, w, h, tells = []) {
  const key = portraitKey(traits, w, h, tells)
  if (!scene.textures.exists(key)) {
    const g = scratch(scene)
    g.fillStyle(0xd7eeff, 1)
    g.fillRect(0, 0, w, h)
    paintBust(g, { ...traits, tells }, w / 2, h * 0.4, h / 200, tells)
    g.generateTexture(key, w, h)
    g.clear()
  }
  return scene.add.image(0, 0, key).setOrigin(0, 0)
}

export function makeCharacter(scene, traits, name, x, y, scale) {
  return makeTraveler(scene, { traits, name }, x, y, scale).root
}

function cloud(g, x, y, s) {
  g.fillStyle(0xffffff, 0.95)
  g.fillCircle(x, y, 26 * s)
  g.fillCircle(x + 28 * s, y + 6 * s, 20 * s)
  g.fillCircle(x - 24 * s, y + 8 * s, 16 * s)
  g.fillEllipse(x + 4 * s, y + 16 * s, 86 * s, 32 * s)
}

export function paintBackdrop(g) {
  for (let i = 0; i < 28; i++) {
    const t = i / 27
    g.fillStyle(lerpColor(0x8fd3ff, 0xffe3a3, t), 1)
    g.fillRect(0, i * 26, 720, 28)
  }
  g.fillStyle(0xffe08a, 1)
  g.fillCircle(610, 250, 64)
  g.fillStyle(0xfff6d0, 0.95)
  g.fillCircle(610, 250, 42)
  cloud(g, 150, 230, 1)
  cloud(g, 360, 180, 0.8)
  g.fillStyle(0x8fd18d, 1)
  g.fillEllipse(160, 620, 560, 280)
  g.fillStyle(0x69b974, 1)
  g.fillEllipse(560, 660, 620, 300)
  g.fillStyle(0xffc83d, 1)
  g.fillRect(0, 250, 42, 470)
  g.fillRect(678, 250, 42, 470)
  g.fillStyle(0xf4a261, 1)
  for (let i = 0; i < 8; i++) {
    g.fillCircle(21, 270 + i * 56, 18)
    g.fillCircle(699, 270 + i * 56, 18)
  }
  g.fillStyle(0xe7a23a, 1)
  g.fillRect(0, 690, 720, 590)
  g.fillStyle(0xc47e2a, 1)
  g.fillRect(0, 674, 720, 22)
  g.fillStyle(0xf0b45a, 1)
  g.fillRect(0, 696, 720, 16)
}

function queueBust(g, x, y, s, color) {
  g.fillStyle(color, 1)
  g.fillRoundedRect(x - 18 * s, y + 16 * s, 36 * s, 34 * s, 12 * s)
  g.fillCircle(x, y, 16 * s)
  g.fillStyle(darken(color, -30), 0.35)
  g.fillCircle(x + 4 * s, y + 4 * s, 10 * s)
}

export function paintBooth(g) {
  g.fillStyle(0xf7e2c0, 1)
  g.fillRect(0, 0, 720, 1280)
  g.fillStyle(0xc9e8f8, 1)
  g.fillRect(0, 0, 720, 640)
  g.fillStyle(0xe7f6ff, 1)
  g.fillRect(0, 560, 720, 40)
  // window glass
  g.fillStyle(0x8fd3ff, 1)
  g.fillRoundedRect(36, 196, 648, 390, 28)
  g.fillStyle(0xbfe6ff, 1)
  g.fillEllipse(180, 430, 280, 160)
  g.fillStyle(0xffe08a, 0.95)
  g.fillCircle(150, 280, 36)
  g.fillStyle(0xfff6d0, 0.8)
  g.fillCircle(150, 280, 20)
  cloud(g, 300, 270, 0.7)
  cloud(g, 470, 310, 0.55)
  queueBust(g, 108, 430, 1.15, 0x5c6b8a)
  queueBust(g, 168, 458, 1, 0x7d8cab)
  queueBust(g, 128, 490, 0.85, 0x46516e)
  // glass sheen
  g.fillStyle(0xffffff, 0.18)
  g.fillRoundedRect(56, 214, 180, 18, 8)
  g.fillStyle(0xffffff, 0.1)
  g.beginPath()
  g.moveTo(80, 250)
  g.lineTo(210, 250)
  g.lineTo(160, 520)
  g.lineTo(70, 520)
  g.closePath()
  g.fillPath()
  // hanging lamp
  g.fillStyle(0x243056, 1)
  g.fillRect(516, 196, 8, 34)
  g.fillRoundedRect(492, 226, 56, 30, 10)
  g.fillStyle(0xffe08a, 1)
  g.fillCircle(520, 264, 10)
  g.fillStyle(0xfff6d0, 0.55)
  g.fillCircle(520, 264, 5)
  g.fillStyle(0xfff3c4, 0.28)
  g.fillCircle(520, 286, 26)
  // window frame
  g.fillStyle(0xc4843a, 1)
  g.fillRoundedRect(24, 180, 672, 28, 8)
  g.fillRect(24, 180, 22, 420)
  g.fillRect(674, 180, 22, 420)
}

export function paintCounter(g) {
  g.fillStyle(0xc47e2a, 1)
  g.fillRect(0, 548, 720, 36)
  g.fillStyle(0xe7a23a, 1)
  g.fillRect(0, 572, 720, 708)
  g.fillStyle(0xf0c16a, 1)
  g.fillRect(0, 572, 720, 16)
  g.fillStyle(0xb56d22, 0.35)
  for (let i = 0; i < 5; i++) {
    g.fillRect(40 + i * 140, 610, 90, 4)
  }
  // approve ink pad
  g.fillStyle(0x243056, 1)
  g.fillRoundedRect(28, 600, 54, 36, 8)
  g.fillStyle(0x22c55e, 1)
  g.fillRoundedRect(34, 606, 42, 24, 6)
  // deny stamp, the only red object on the desk
  g.fillStyle(0xff2e2e, 1)
  g.fillCircle(78, 690, 16)
  g.fillStyle(0xfff6e4, 1)
  g.fillCircle(78, 690, 8)
  g.fillStyle(0x8d5a3c, 1)
  g.fillRect(74, 674, 8, 16)
}

function makeBadge(scene, name, scale) {
  const label = scene.add
    .text(0, 2, name, {
      fontFamily: 'Fredoka, Trebuchet MS, Verdana, sans-serif',
      fontSize: `${Math.max(16, Math.round(22 * scale))}px`,
      color: '#2A2340',
      fontStyle: '700',
    })
    .setOrigin(0.5)
  const w = Math.max(108 * scale, label.width + 32 * scale)
  const h = 40 * scale
  const bg = scene.add.graphics()
  bg.fillStyle(INK, 1)
  bg.fillRoundedRect(-w / 2 - 3 * scale, -h / 2 - 3 * scale, w + 6 * scale, h + 6 * scale, 14 * scale)
  bg.fillStyle(0xffffff, 1)
  bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12 * scale)
  bg.fillStyle(0xffb703, 1)
  bg.fillCircle(0, -h / 2, 6 * scale)
  bg.fillStyle(INK, 1)
  bg.fillCircle(0, -h / 2, 3 * scale)
  const root = scene.add.container(0, 0, [bg, label])
  return root
}

function fillStar(g, r, color, points, inner) {
  g.fillStyle(color, 1)
  g.beginPath()
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 === 0 ? r : r * inner
    const a = -Math.PI / 2 + (i * Math.PI) / points
    const x = Math.cos(a) * rad
    const y = Math.sin(a) * rad
    if (i === 0) g.moveTo(x, y)
    else g.lineTo(x, y)
  }
  g.closePath()
  g.fillPath()
}

function fillStampShape(g, shape, color, r) {
  if (shape === 'star') fillStar(g, r, color, 5, 0.46)
  else if (shape === 'burst') fillStar(g, r, color, 8, 0.5)
  else if (shape === 'heart') drawHeart(g, 0, r * 0.06, r * 0.7, color)
  else if (shape === 'paw') {
    g.fillStyle(color, 1)
    g.fillCircle(-r * 0.42, -r * 0.36, r * 0.24)
    g.fillCircle(0, -r * 0.56, r * 0.24)
    g.fillCircle(r * 0.42, -r * 0.36, r * 0.24)
    g.fillCircle(0, r * 0.1, r * 0.42)
  } else if (shape === 'diamond') {
    g.fillStyle(color, 1)
    g.fillTriangle(0, -r, r * 0.82, 0, 0, r)
    g.fillTriangle(0, -r, -r * 0.82, 0, 0, r)
  } else {
    g.fillStyle(color, 1)
    g.fillCircle(0, 0, r)
  }
}

// Round keeps the booth's original double ring. Other shapes get a cream rim.
// Deny stamps pass 'round' and red so the danger color never follows the ink.
export function paintStampShape(g, shape, color, r) {
  const kind = shape || 'round'
  if (kind === 'round') {
    g.fillStyle(color, 1)
    g.fillCircle(0, 0, r)
    g.lineStyle(Math.max(6, Math.round(r * 0.068)), 0xfff6e4, 0.95)
    g.strokeCircle(0, 0, Math.round(r * 0.814))
    g.lineStyle(Math.max(3, Math.round(r * 0.025)), 0xfff6e4, 0.7)
    g.strokeCircle(0, 0, Math.round(r * 0.661))
    return
  }
  fillStampShape(g, kind, 0xfff6e4, r)
  fillStampShape(g, kind, color, r * 0.8)
}

const POSTER_FILL = {
  'poster-bananaria': 0xbfe6ff,
  'poster-sockland': 0xfff6e4,
  'poster-pickleville': 0xfff6e4,
  'poster-jelly': 0xfff6e4,
  'poster-wobble': 0xd7ecff,
}

export function paintPoster(g, id) {
  g.fillStyle(POSTER_FILL[id] || 0xfff6e4, 1)
  g.fillRoundedRect(-74, -86, 148, 176, 16)
  g.lineStyle(4, 0x243056, 1)
  g.strokeRoundedRect(-74, -86, 148, 176, 16)
  if (id === 'poster-bananaria') {
    g.fillStyle(0xf2c14e, 1)
    g.fillEllipse(-4, -18, 34, 86)
    g.fillStyle(0xffe08a, 1)
    g.fillEllipse(-10, -18, 12, 64)
    g.fillStyle(0xc4843a, 1)
    g.fillCircle(-4, -60, 7)
  } else if (id === 'poster-sockland') {
    g.fillStyle(0x3d7eff, 1)
    g.fillRoundedRect(-18, -36, 36, 70, 16)
    g.fillStyle(0xfff6e4, 1)
    g.fillRoundedRect(-18, -48, 36, 22, 8)
    g.lineStyle(4, 0x243056, 1)
    g.strokeRoundedRect(-18, -48, 36, 22, 8)
  } else if (id === 'poster-pickleville') {
    g.fillStyle(0x69b974, 1)
    g.fillEllipse(0, -8, 40, 88)
    g.fillStyle(0x2e8b57, 1)
    g.fillCircle(-8, -24, 4)
    g.fillCircle(7, -2, 4)
    g.fillCircle(-5, 18, 4)
  } else if (id === 'poster-jelly') {
    g.fillStyle(0xff8ec7, 1)
    g.fillRoundedRect(-26, -48, 52, 34, 14)
    g.fillEllipse(0, 0, 70, 46)
    g.fillStyle(0xffffff, 0.55)
    g.fillCircle(-12, -24, 6)
  } else if (id === 'poster-wobble') {
    g.fillStyle(0x8fd18d, 1)
    g.fillEllipse(-10, -18, 78, 26)
    g.fillEllipse(16, 8, 50, 20)
    g.fillStyle(0x69b974, 1)
    g.fillEllipse(0, 30, 84, 16)
  }
}

export function posterLines(id) {
  const titles = {
    'poster-bananaria': 'BANANARIA',
    'poster-sockland': 'SOCKLAND',
    'poster-pickleville': 'PICKLES',
    'poster-jelly': 'JELLY BAY',
    'poster-wobble': 'WOBBLE',
  }
  if (titles[id]) return [{ text: titles[id], y: 56, size: 16, color: '#243056' }]
  return [
    { text: 'WELCOME', y: -36, size: 18, color: '#243056' },
    { text: 'GOOFS', y: 16, size: 28, color: '#2A2340' },
  ]
}

export function mountPoster(scene, id) {
  const root = scene.add.container(0, 0)
  const g = scene.add.graphics()
  paintPoster(g, id)
  root.add(g)
  for (const line of posterLines(id)) root.add(text(scene, 0, line.y, line.text, line.size, line.color))
  return root
}
