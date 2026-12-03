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

function metrics(t, s) {
  return {
    hrX: (t.head === 'wide' ? 68 : t.head === 'tall' ? 50 : 58) * s,
    hrY: (t.head === 'wide' ? 50 : t.head === 'tall' ? 70 : 56) * s,
    w: Math.max(2, 3.1 * s),
  }
}

function darken(hex, amt) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + amt))
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + amt))
  const b = Math.max(0, Math.min(255, (hex & 255) + amt))
  return (r << 16) | (g << 8) | b
}

function drawTorso(g, t, s) {
  const w = Math.max(2, 3.1 * s)
  const top = 48 * s
  box(g, -78 * s, top, 156 * s, 150 * s, 36 * s, t.body, w)
  g.fillStyle(darken(t.body, -28), 0.28)
  g.fillEllipse(10 * s, top + 108 * s, 120 * s, 46 * s)
  g.fillStyle(0xffffff, 0.22)
  g.fillEllipse(-28 * s, top + 28 * s, 54 * s, 22 * s)
  if (t.bodyStyle === 'dots') {
    g.fillStyle(t.accent, 1)
    for (const [dx, dy] of [
      [-36, 78],
      [0, 78],
      [36, 78],
      [-36, 112],
      [0, 112],
      [36, 112],
    ]) {
      g.fillCircle(dx * s, dy * s, 7 * s)
    }
  } else if (t.bodyStyle === 'buttons') {
    g.fillStyle(0xfff6e4, 1)
    g.fillCircle(0, 86 * s, 6.5 * s)
    g.fillCircle(0, 112 * s, 6.5 * s)
    g.fillCircle(0, 138 * s, 6.5 * s)
  } else if (t.bodyStyle === 'overalls') {
    g.fillStyle(t.accent, 1)
    g.fillRoundedRect(-78 * s, 112 * s, 156 * s, 86 * s, { tl: 10 * s, tr: 10 * s, bl: 36 * s, br: 36 * s })
    disc(g, -30 * s, 128 * s, 6 * s, 0xffb703, 0)
    disc(g, 30 * s, 128 * s, 6 * s, 0xffb703, 0)
  }
  box(g, -16 * s, 36 * s, 32 * s, 28 * s, 8 * s, t.skin, 0)
}

function drawArm(g, t, s) {
  const w = Math.max(2, 2.6 * s)
  box(g, -12 * s, 0, 24 * s, 52 * s, 12 * s, t.body, w)
  g.fillStyle(0xffffff, 0.2)
  g.fillEllipse(-2 * s, 10 * s, 10 * s, 16 * s)
  disc(g, 0, 58 * s, 13 * s, t.skin, w * 0.7)
  g.fillStyle(0xffffff, 0.35)
  g.fillCircle(-4 * s, 54 * s, 3.5 * s)
}

function drawFaceBits(g, t, s, mood) {
  const { hrX, hrY, w } = metrics(t, s)
  const eyeMood = mood === 'happy' || mood === 'smug' ? 'happy' : mood === 'sad' || mood === 'hurt' ? 'sad' : mood === 'shock' ? 'shock' : t.eye
  const mouthMood = mood === 'happy' ? 'grin' : mood === 'smug' ? 'smug' : mood === 'sad' || mood === 'hurt' ? 'frown' : mood === 'shock' ? 'o' : t.mouth
  if (mood !== 'idle') {
    g.fillStyle(t.skin, 1)
    g.fillEllipse(0, -2 * s, hrX * 1.35, 36 * s)
    g.fillEllipse(0, 26 * s, 42 * s, 30 * s)
  }
  if (eyeMood === 'sad') {
    strokeArc(g, -24 * s, 2 * s, 12 * s, Math.PI * 1.05, Math.PI * 1.9, Math.max(3, 4 * s))
    strokeArc(g, 24 * s, 2 * s, 12 * s, Math.PI * 1.05, Math.PI * 1.9, Math.max(3, 4 * s))
    g.lineStyle(Math.max(2, 3 * s), INK, 1)
    g.beginPath()
    g.moveTo(-36 * s, -16 * s)
    g.lineTo(-14 * s, -10 * s)
    g.moveTo(36 * s, -16 * s)
    g.lineTo(14 * s, -10 * s)
    g.strokePath()
  } else if (eyeMood === 'shock') {
    disc(g, -24 * s, -2 * s, 16 * s, 0xffffff, w * 0.55)
    disc(g, 24 * s, -2 * s, 16 * s, 0xffffff, w * 0.55)
    disc(g, -24 * s, -2 * s, 7 * s, t.eyeColor, 0)
    disc(g, 24 * s, -2 * s, 7 * s, t.eyeColor, 0)
  } else if (eyeMood === 'happy') {
    strokeArc(g, -24 * s, 4 * s, 13 * s, Math.PI * 1.15, Math.PI * 1.85, Math.max(3, 4 * s))
    strokeArc(g, 24 * s, 4 * s, 13 * s, Math.PI * 1.15, Math.PI * 1.85, Math.max(3, 4 * s))
  } else {
    drawEyes(g, { ...t, eye: eyeMood }, 0, 0, s, w)
  }
  if (mouthMood === 'grin') {
    egg(g, 0, 26 * s, 36 * s, 26 * s, 0x3a2348, w * 0.45)
    g.fillStyle(0xffffff, 1)
    g.fillRoundedRect(-14 * s, 18 * s, 28 * s, 10 * s, 4 * s)
    egg(g, 0, 32 * s, 16 * s, 8 * s, 0xff8ec7, 0)
  } else if (mouthMood === 'smug') {
    strokeArc(g, 4 * s, 16 * s, 14 * s, Math.PI * 0.05, Math.PI * 0.85, Math.max(3, 4 * s))
    egg(g, 16 * s, 24 * s, 12 * s, 8 * s, 0xff8ec7, 0)
  } else if (mouthMood === 'frown') {
    strokeArc(g, 0, 34 * s, 14 * s, Math.PI * 1.15, Math.PI * 1.85, Math.max(3, 4 * s))
  } else if (mouthMood === 'o') {
    disc(g, 0, 26 * s, 10 * s, 0x3a2348, w * 0.4)
  } else {
    drawMouth(g, { ...t, mouth: mouthMood }, 0, 0, s, w)
  }
  if ((t.extra === 'mustache' || t.extra === 'both') && mood === 'idle') {
    egg(g, -12 * s, 16 * s, 22 * s, 12 * s, t.hairColor, 0)
    egg(g, 12 * s, 16 * s, 22 * s, 12 * s, t.hairColor, 0)
  }
  void hrY
}

function drawHeadShell(g, t, s, extras = true) {
  const { hrX, hrY, w } = metrics(t, s)
  drawHairBack(g, t, 0, 0, hrX, hrY, s, w)
  disc(g, -hrX + 2 * s, 4 * s, 12 * s, t.skin, w * 0.55)
  disc(g, hrX - 2 * s, 4 * s, 12 * s, t.skin, w * 0.55)
  egg(g, 0, 0, hrX * 2, hrY * 2, t.skin, w)
  g.fillStyle(darken(t.skin, -26), 0.22)
  g.fillEllipse(16 * s, 18 * s, hrX * 1.15, hrY * 0.7)
  g.fillStyle(0xffffff, 0.32)
  g.fillEllipse(-hrX * 0.28, -hrY * 0.38, hrX * 0.42, hrY * 0.26)
  if (t.extra === 'blush' || t.extra === 'both') {
    g.fillStyle(0xffb7d5, 0.9)
    g.fillEllipse(-30 * s, 16 * s, 18 * s, 12 * s)
    g.fillEllipse(30 * s, 16 * s, 18 * s, 12 * s)
  }
  drawHairFront(g, t, 0, 0, hrX, hrY, s, w)
  drawFaceBits(g, t, s, 'idle')
  if (!extras) return
  drawGlasses(g, t, s)
  drawHat(g, t, 0, -hrY, hrX, s, w)
}

function drawGlasses(g, t, s) {
  if (t.glasses === 'none') return
  const gr = 16 * s
  const gdx = 24 * s
  g.lineStyle(Math.max(3, 4 * s), INK, 1)
  g.strokeCircle(-gdx, -2 * s, gr)
  g.strokeCircle(gdx, -2 * s, gr)
  g.beginPath()
  g.moveTo(-gdx + gr, -2 * s)
  g.lineTo(gdx - gr, -2 * s)
  g.strokePath()
  if (t.glasses === 'sun') {
    g.fillStyle(0x1f6f8b, 0.55)
    g.fillCircle(-gdx, -2 * s, gr - 2 * s)
    g.fillCircle(gdx, -2 * s, gr - 2 * s)
    g.fillStyle(0xffffff, 0.25)
    g.fillEllipse(-gdx - 4 * s, -6 * s, 8 * s, 4 * s)
    g.fillEllipse(gdx - 4 * s, -6 * s, 8 * s, 4 * s)
  }
}

export function paintBust(g, t, cx, cy, s) {
  const pen = offsetGraphics(g, cx, cy)
  drawTorso(pen, t, s)
  drawArm(offsetGraphics(g, cx - 78 * s, cy + 72 * s), t, s)
  drawArm(offsetGraphics(g, cx + 78 * s, cy + 72 * s), t, s)
  drawHeadShell(pen, t, s)
}

export function makeTraveler(scene, traits, name, x, y, scale) {
  const s = scale
  const root = scene.add.container(x, y)
  const torso = scene.add.graphics()
  drawTorso(torso, traits, s)
  const leftArm = scene.add.container(-78 * s, 72 * s)
  const leftG = scene.add.graphics()
  drawArm(leftG, traits, s)
  leftArm.add(leftG)
  leftArm.setAngle(16)
  const rightArm = scene.add.container(78 * s, 72 * s)
  const rightG = scene.add.graphics()
  drawArm(rightG, traits, s)
  rightArm.add(rightG)
  rightArm.setAngle(-16)
  const head = scene.add.container(0, 0)
  const shell = scene.add.graphics()
  drawHeadShell(shell, traits, s, false)
  const moods = {}
  for (const mood of ['happy', 'smug', 'sad', 'hurt', 'shock']) {
    const face = scene.add.graphics()
    drawFaceBits(face, traits, s, mood)
    face.setVisible(false)
    moods[mood] = face
  }
  const blink = scene.add.container(0, -2 * s)
  const lids = scene.add.graphics()
  lids.fillStyle(traits.skin, 1)
  lids.fillRoundedRect(-40 * s, -12 * s, 32 * s, 22 * s, 8 * s)
  lids.fillRoundedRect(8 * s, -12 * s, 32 * s, 22 * s, 8 * s)
  lids.lineStyle(Math.max(2, 2.4 * s), INK, 1)
  lids.strokeRoundedRect(-40 * s, -12 * s, 32 * s, 22 * s, 8 * s)
  lids.strokeRoundedRect(8 * s, -12 * s, 32 * s, 22 * s, 8 * s)
  blink.add(lids)
  blink.setScale(1, 0.04)
  const specs = scene.add.graphics()
  drawGlasses(specs, traits, s)
  const { hrY, w } = metrics(traits, s)
  const hat = scene.add.graphics()
  drawHat(hat, traits, 0, -hrY, metrics(traits, s).hrX, s, w)
  head.add([shell, ...Object.values(moods), blink, specs, hat])
  const badge = makeBadge(scene, name, Math.max(0.72, s * 0.92))
  badge.setPosition(0, 86 * s)
  root.add([leftArm, rightArm, torso, head, badge])

  const actor = {
    root,
    head,
    leftArm,
    rightArm,
    blink,
    scene,
    blinkEvent: null,
    idleTweens: [],
    showMood(mood) {
      for (const key of Object.keys(moods)) moods[key].setVisible(key === mood)
      blink.setVisible(mood === 'idle' || mood === 'shock')
      const up = mood === 'happy' || mood === 'smug'
      const droop = mood === 'sad' || mood === 'hurt'
      scene.tweens.killTweensOf([leftArm, rightArm, head])
      scene.tweens.add({
        targets: leftArm,
        angle: up ? 148 : droop ? 28 : 16,
        duration: 220,
        ease: 'Back.easeOut',
      })
      scene.tweens.add({
        targets: rightArm,
        angle: up ? -148 : droop ? -28 : -16,
        duration: 240,
        ease: 'Back.easeOut',
      })
      scene.tweens.add({
        targets: head,
        angle: mood === 'hurt' || mood === 'sad' ? 8 : up ? -6 : 0,
        y: up ? -8 * s : droop ? 6 * s : 0,
        duration: 220,
        ease: 'Quad.easeOut',
      })
    },
    startIdle() {
      actor.stopIdle()
      actor.idleTweens.push(
        scene.tweens.add({
          targets: torso,
          scaleY: 1.035,
          duration: 880,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        }),
        scene.tweens.add({
          targets: head,
          y: -5 * s,
          duration: 880,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        }),
        scene.tweens.add({
          targets: leftArm,
          angle: 22,
          duration: 1100,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        }),
        scene.tweens.add({
          targets: rightArm,
          angle: -22,
          duration: 1100,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        }),
      )
      const blinkOnce = () => {
        if (!blink.active || !blink.visible) return
        scene.tweens.add({
          targets: blink,
          scaleY: 1,
          duration: 70,
          yoyo: true,
          hold: 50,
          ease: 'Quad.easeIn',
        })
      }
      actor.blinkEvent = scene.time.addEvent({
        delay: 1700,
        loop: true,
        callback: blinkOnce,
      })
    },
    stopIdle() {
      actor.idleTweens.forEach((tween) => tween?.stop?.())
      actor.idleTweens = []
      if (actor.blinkEvent) {
        actor.blinkEvent.remove(false)
        actor.blinkEvent = null
      }
      scene.tweens.killTweensOf([torso, head, leftArm, rightArm, blink])
      torso.setScale(1, 1)
      blink.setScale(1, 0.04)
    },
    destroy() {
      actor.stopIdle()
      actor.root.clearMask(true)
      if (actor.maskGraphics) actor.maskGraphics.destroy()
      if (root.scene) root.destroy(true)
    },
  }
  return actor
}

function offsetGraphics(g, ox, oy) {
  const wrap = (name, n) => {
    const orig = g[name].bind(g)
    return (...args) => {
      if (n >= 1 && typeof args[0] === 'number') args[0] += ox
      if (n >= 2 && typeof args[1] === 'number') args[1] += oy
      return orig(...args)
    }
  }
  return {
    fillStyle: g.fillStyle.bind(g),
    lineStyle: g.lineStyle.bind(g),
    fillCircle: wrap('fillCircle', 2),
    fillEllipse: wrap('fillEllipse', 2),
    fillRoundedRect: wrap('fillRoundedRect', 2),
    fillRect: wrap('fillRect', 2),
    fillTriangle: (x1, y1, x2, y2, x3, y3) => g.fillTriangle(x1 + ox, y1 + oy, x2 + ox, y2 + oy, x3 + ox, y3 + oy),
    beginPath: g.beginPath.bind(g),
    moveTo: (x, y) => g.moveTo(x + ox, y + oy),
    lineTo: (x, y) => g.lineTo(x + ox, y + oy),
    arc: (x, y, r, a0, a1, rev) => g.arc(x + ox, y + oy, r, a0, a1, rev),
    strokeCircle: (x, y, r) => g.strokeCircle(x + ox, y + oy, r),
    strokePath: g.strokePath.bind(g),
    fillPath: g.fillPath.bind(g),
    closePath: g.closePath.bind(g),
  }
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
  paintBust(g, traits, w / 2, h * 0.42, h / 230)
  rt.draw(g)
  g.destroy()
  rt.setOrigin(0, 0)
  return rt
}

export function makeCharacter(scene, traits, name, x, y, scale) {
  return makeTraveler(scene, traits, name, x, y, scale).root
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
