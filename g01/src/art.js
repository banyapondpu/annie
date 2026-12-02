const INK = 0x2a2340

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

export function drawPerson(g, t, cx, cy, s, opts = {}) {
  const bust = !!opts.bust
  const hrX = (t.head === 'wide' ? 68 : t.head === 'tall' ? 50 : 58) * s
  const hrY = (t.head === 'wide' ? 50 : t.head === 'tall' ? 70 : 56) * s
  const w = Math.max(2, 3.2 * s)

  g.fillStyle(INK, 0.1)
  g.fillEllipse(cx, cy + (bust ? 78 : 214) * s, 130 * s, 22 * s)

  drawHairBack(g, t, cx, cy, hrX, hrY, s, w)

  if (!bust) {
    disc(g, cx - 86 * s, cy + 108 * s, 18 * s, t.skin, w * 0.7)
    disc(g, cx + 86 * s, cy + 108 * s, 18 * s, t.skin, w * 0.7)
    box(g, cx - 72 * s, cy + 62 * s, 144 * s, 148 * s, 40 * s, t.body, w)
    if (t.bodyStyle === 'dots') {
      g.fillStyle(t.accent, 1)
      for (const [dx, dy] of [
        [-32, 100],
        [0, 100],
        [32, 100],
        [-32, 132],
        [0, 132],
        [32, 132],
        [-16, 164],
        [16, 164],
      ]) {
        g.fillCircle(cx + dx * s, cy + dy * s, 7 * s)
      }
    } else if (t.bodyStyle === 'buttons') {
      g.fillStyle(0xfff6e4, 1)
      g.fillCircle(cx, cy + 108 * s, 6 * s)
      g.fillCircle(cx, cy + 132 * s, 6 * s)
      g.fillCircle(cx, cy + 156 * s, 6 * s)
    } else if (t.bodyStyle === 'overalls') {
      g.fillStyle(t.accent, 1)
      g.fillRoundedRect(cx - 72 * s, cy + 128 * s, 144 * s, 82 * s, { tl: 8 * s, tr: 8 * s, bl: 40 * s, br: 40 * s })
      disc(g, cx - 28 * s, cy + 142 * s, 6 * s, 0xffb703, 0)
      disc(g, cx + 28 * s, cy + 142 * s, 6 * s, 0xffb703, 0)
    }
  } else {
    box(g, cx - 70 * s, cy + 46 * s, 140 * s, 64 * s, 28 * s, t.body, w)
  }

  box(g, cx - 16 * s, cy + hrY * 0.55, 32 * s, 28 * s, 8 * s, t.skin, 0)
  disc(g, cx - hrX + 2 * s, cy + 4 * s, 12 * s, t.skin, w * 0.55)
  disc(g, cx + hrX - 2 * s, cy + 4 * s, 12 * s, t.skin, w * 0.55)
  egg(g, cx, cy, hrX * 2, hrY * 2, t.skin, w)

  g.fillStyle(0xffffff, 0.28)
  g.fillEllipse(cx - hrX * 0.28, cy - hrY * 0.38, hrX * 0.46, hrY * 0.28)

  if (t.extra === 'blush' || t.extra === 'both') {
    g.fillStyle(0xffb7d5, 0.95)
    g.fillEllipse(cx - 30 * s, cy + 16 * s, 18 * s, 12 * s)
    g.fillEllipse(cx + 30 * s, cy + 16 * s, 18 * s, 12 * s)
  }

  drawHairFront(g, t, cx, cy, hrX, hrY, s, w)
  drawEyes(g, t, cx, cy, s, w)

  if (t.glasses !== 'none') {
    const gy = cy - 2 * s
    const gr = 16 * s
    const gdx = 24 * s
    g.lineStyle(Math.max(3, 4 * s), INK, 1)
    g.strokeCircle(cx - gdx, gy, gr)
    g.strokeCircle(cx + gdx, gy, gr)
    g.beginPath()
    g.moveTo(cx - gdx + gr, gy)
    g.lineTo(cx + gdx - gr, gy)
    g.strokePath()
    if (t.glasses === 'sun') {
      g.fillStyle(0x1f6f8b, 0.88)
      g.fillCircle(cx - gdx, gy, gr - 2 * s)
      g.fillCircle(cx + gdx, gy, gr - 2 * s)
    }
  }

  drawMouth(g, t, cx, cy, s, w)

  if (t.extra === 'mustache' || t.extra === 'both') {
    egg(g, cx - 12 * s, cy + 16 * s, 22 * s, 12 * s, t.hairColor, 0)
    egg(g, cx + 12 * s, cy + 16 * s, 22 * s, 12 * s, t.hairColor, 0)
  }

  drawHat(g, t, cx, cy - hrY, hrX, s, w)
}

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

export function makePortrait(scene, traits, w, h) {
  const rt = scene.make.renderTexture({ width: w, height: h, add: false })
  const g = scene.make.graphics({ add: false })
  g.fillStyle(0xd7eeff, 1)
  g.fillRect(0, 0, w, h)
  drawPerson(g, traits, w / 2, h * 0.58, h / 250, { bust: true })
  rt.draw(g)
  g.destroy()
  rt.setOrigin(0, 0)
  return rt
}

export function makeCharacter(scene, traits, name, x, y, scale) {
  const root = scene.add.container(x, y)
  const g = scene.add.graphics()
  drawPerson(g, traits, 0, 0, scale)
  root.add(g)
  const badge = makeBadge(scene, name, scale)
  badge.setPosition(0, 124 * scale)
  root.add(badge)
  return root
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
