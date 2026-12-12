// Original ink drawings in the manner of a Thai ghost comic.
// Bold contour, hatch shadow, aged paper. Nothing here is traced from a printed page.

const INK = '#140e0a'
const PAPER = '#e6d3b0'
const PALE = '#f4efe6'
const BLOOD = '#7a3032'
const SICK = '#6d7348'
const NIGHT = '#12100e'
const SKIN = '#c9a07c'
const KHAKI = '#8d7d55'
const CLOTH = '#243044'
const WHITE = '#f7f1e4'

function mulberry(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function paper(ctx, w, h, seed = 3) {
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, w, h)
  const rand = mulberry(seed)
  for (let i = 0; i < 22; i++) {
    ctx.fillStyle = `rgba(80, 52, 28, ${0.03 + rand() * 0.06})`
    ctx.beginPath()
    ctx.ellipse(rand() * w, rand() * h, 24 + rand() * 90, 14 + rand() * 36, rand() * 6, 0, Math.PI * 2)
    ctx.fill()
  }
  const edge = ctx.createLinearGradient(0, 0, w, h)
  edge.addColorStop(0, 'rgba(70, 40, 20, 0.18)')
  edge.addColorStop(0.08, 'rgba(70, 40, 20, 0)')
  edge.addColorStop(0.92, 'rgba(70, 40, 20, 0)')
  edge.addColorStop(1, 'rgba(40, 24, 12, 0.28)')
  ctx.fillStyle = edge
  ctx.fillRect(0, 0, w, h)
}

function frame(ctx, w, h) {
  ctx.save()
  ctx.strokeStyle = INK
  ctx.lineWidth = Math.max(6, w * 0.012)
  ctx.strokeRect(12, 12, w - 24, h - 24)
  ctx.lineWidth = 2
  ctx.strokeRect(22, 22, w - 44, h - 44)
  ctx.restore()
}

function hatch(ctx, x, y, w, h, gap, angle, color = 'rgba(20,14,10,0.45)', width = 2) {
  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()
  ctx.translate(x + w / 2, y + h / 2)
  ctx.rotate(angle)
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.beginPath()
  const span = w + h
  for (let yy = -span; yy <= span; yy += gap) {
    ctx.moveTo(-span, yy)
    ctx.lineTo(span, yy)
  }
  ctx.stroke()
  ctx.restore()
}

function nightField(ctx, w, h) {
  paper(ctx, w, h, 9)
  ctx.fillStyle = NIGHT
  ctx.fillRect(28, 28, w - 56, h - 56)
  const g = ctx.createRadialGradient(w * 0.5, h * 0.45, w * 0.1, w * 0.5, h * 0.5, w * 0.72)
  g.addColorStop(0, 'rgba(60, 48, 32, 0.2)')
  g.addColorStop(1, 'rgba(0, 0, 0, 0.55)')
  ctx.fillStyle = g
  ctx.fillRect(28, 28, w - 56, h - 56)
}

function treeTrunk(ctx, x, y, top, girth) {
  ctx.fillStyle = '#1a140f'
  ctx.fillRect(x - girth / 2, top, girth, y - top)
  ctx.strokeStyle = '#3a2e24'
  ctx.lineWidth = 3
  for (let i = 0; i < 6; i++) {
    const lx = x - girth / 2 + 8 + i * (girth / 7)
    ctx.beginPath()
    ctx.moveTo(lx, top + 10)
    ctx.lineTo(lx + 6, y)
    ctx.stroke()
  }
  hatch(ctx, x - girth / 2, top, girth * 0.45, y - top, 7, 0.4, 'rgba(0,0,0,0.55)', 3)
  ctx.strokeStyle = INK
  ctx.lineWidth = 6
  ctx.strokeRect(x - girth / 2, top, girth, y - top)
}

function bushMass(ctx, x, y, w, h) {
  ctx.fillStyle = '#1a2218'
  ctx.beginPath()
  ctx.ellipse(x, y, w * 0.5, h * 0.42, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#243024'
  for (let i = 0; i < 5; i++) {
    ctx.beginPath()
    ctx.ellipse(x - w * 0.3 + i * w * 0.16, y - h * 0.1, w * 0.18, h * 0.28, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  hatch(ctx, x - w / 2, y - h / 2, w, h, 8, -0.6, 'rgba(0,0,0,0.45)', 2)
  ctx.strokeStyle = INK
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.ellipse(x, y, w * 0.5, h * 0.42, 0, 0, Math.PI * 2)
  ctx.stroke()
}

function deadFace(ctx, x, y, r, expression) {
  ctx.save()
  ctx.translate(x, y)
  ctx.fillStyle = '#1a120e'
  ctx.beginPath()
  ctx.ellipse(0, -r * 0.15, r * 1.05, r * 1.25, 0, Math.PI, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = PALE
  ctx.beginPath()
  ctx.ellipse(0, r * 0.02, r * 0.82, r * 1.02, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.lineWidth = Math.max(2, r * 0.07)
  ctx.strokeStyle = INK
  ctx.stroke()
  hatch(ctx, -r, r * 0.15, r * 0.7, r * 0.9, 5, 0.8, 'rgba(20,14,10,0.28)', 1.5)
  hatch(ctx, r * 0.15, r * 0.2, r * 0.7, r * 0.85, 5, -0.8, 'rgba(20,14,10,0.28)', 1.5)
  ctx.fillStyle = BLOOD
  ctx.globalAlpha = 0.9
  ctx.beginPath()
  ctx.ellipse(-r * 0.38, r * 0.22, r * 0.16, r * 0.09, -0.2, 0, Math.PI * 2)
  ctx.ellipse(r * 0.4, r * 0.24, r * 0.15, r * 0.09, 0.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1
  ctx.strokeStyle = INK
  ctx.lineWidth = Math.max(2, r * 0.055)
  ctx.beginPath()
  ctx.moveTo(-r * 0.58, -r * 0.28)
  ctx.quadraticCurveTo(-r * 0.32, -r * 0.62, -r * 0.02, -r * 0.26)
  ctx.moveTo(r * 0.08, -r * 0.24)
  ctx.quadraticCurveTo(r * 0.36, -r * 0.58, r * 0.62, -r * 0.2)
  ctx.stroke()
  const eye = (ex, ey, stare) => {
    ctx.fillStyle = WHITE
    ctx.beginPath()
    ctx.ellipse(ex, ey, r * 0.24, r * 0.16, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = INK
    ctx.lineWidth = Math.max(1.5, r * 0.045)
    ctx.stroke()
    ctx.fillStyle = INK
    ctx.beginPath()
    const py = stare ? ey + r * 0.01 : ey - r * 0.05
    ctx.ellipse(ex + (stare ? r * 0.04 : 0), py, r * 0.07, r * 0.09, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  const stare = expression === 'point' || expression === 'close'
  eye(-r * 0.3, -r * 0.02, stare)
  eye(r * 0.32, r * 0.01, stare)
  const laugh = expression === 'clap' || expression === 'laugh' || expression === 'play'
  ctx.fillStyle = BLOOD
  ctx.beginPath()
  ctx.ellipse(0, r * 0.48, laugh ? r * 0.3 : r * 0.2, laugh ? r * 0.2 : r * 0.12, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = INK
  ctx.stroke()
  ctx.fillStyle = PALE
  const teeth = laugh ? 6 : 4
  for (let i = 0; i < teeth; i++) {
    const tx = -r * 0.16 + i * (r * 0.32 / teeth)
    ctx.fillRect(tx, r * 0.4, r * 0.05, r * 0.1)
  }
  ctx.strokeStyle = 'rgba(20,14,10,0.35)'
  ctx.lineWidth = 1
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath()
    ctx.moveTo(i * r * 0.12, -r * 0.95)
    ctx.quadraticCurveTo(i * r * 0.2, -r * 0.2, i * r * 0.08, r * 0.2)
    ctx.stroke()
  }
  ctx.restore()
}

function fist(ctx, x, y, s) {
  ctx.fillStyle = '#d7cfc0'
  ctx.beginPath()
  ctx.ellipse(x, y, s * 0.7, s * 0.55, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.stroke()
}

function deadBody(ctx, x, y, s, pose) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  ctx.fillStyle = '#10140e'
  ctx.fillRect(-46, -250, 92, 250)
  ctx.strokeStyle = INK
  ctx.lineWidth = 4
  ctx.strokeRect(-46, -250, 92, 250)
  ctx.fillStyle = WHITE
  ctx.fillRect(-40, -168, 80, 78)
  ctx.strokeRect(-40, -168, 80, 78)
  hatch(ctx, -40, -168, 28, 78, 6, 0.5, 'rgba(20,14,10,0.25)', 1.5)
  ctx.fillStyle = '#2a2420'
  ctx.beginPath()
  ctx.moveTo(-38, -90)
  ctx.lineTo(-48, 0)
  ctx.lineTo(48, 0)
  ctx.lineTo(38, -90)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = '#0c0a09'
  ctx.beginPath()
  ctx.ellipse(-24, -78, 16, 22, 0, 0, Math.PI * 2)
  ctx.ellipse(26, -74, 15, 20, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#3a3028'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-36, -70)
  ctx.lineTo(-18, -88)
  ctx.moveTo(20, -86)
  ctx.lineTo(40, -68)
  ctx.stroke()
  const arm = (side, mode) => {
    ctx.strokeStyle = INK
    ctx.lineWidth = 8
    ctx.lineCap = 'round'
    ctx.beginPath()
    if (mode === 'down') {
      ctx.moveTo(side * 36, -150)
      ctx.lineTo(side * 52, -40)
      ctx.stroke()
      fist(ctx, side * 54, -28, 14)
    } else if (mode === 'clap') {
      ctx.moveTo(side * 34, -150)
      ctx.lineTo(side * 58, -210)
      ctx.lineTo(side * 18, -250)
      ctx.stroke()
      fist(ctx, side * 14, -258, 13)
    } else if (mode === 'point' && side > 0) {
      ctx.moveTo(36, -150)
      ctx.lineTo(90, -200)
      ctx.stroke()
      ctx.lineWidth = 5
      ctx.beginPath()
      ctx.moveTo(90, -200)
      ctx.lineTo(126, -214)
      ctx.stroke()
    } else {
      ctx.moveTo(side * 36, -150)
      ctx.lineTo(side * 50, -60)
      ctx.stroke()
      fist(ctx, side * 52, -48, 13)
    }
  }
  if (pose === 'clap') {
    arm(-1, 'clap')
    arm(1, 'clap')
  } else if (pose === 'point') {
    arm(-1, 'down')
    arm(1, 'point')
  } else {
    arm(-1, 'down')
    arm(1, 'down')
  }
  ctx.strokeStyle = '#5c4632'
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.moveTo(-52, -120)
  ctx.quadraticCurveTo(0, -100, 54, -124)
  ctx.moveTo(-48, -70)
  ctx.quadraticCurveTo(0, -52, 50, -74)
  ctx.stroke()
  const faceKind = pose === 'clap' ? 'clap' : pose === 'point' ? 'point' : 'bound'
  deadFace(ctx, 0, -210, 42, faceKind)
  ctx.restore()
}

function stripe(ctx, x1, y1, x2, y2, w) {
  ctx.strokeStyle = INK
  ctx.lineWidth = w
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.quadraticCurveTo((x1 + x2) / 2 + 8, (y1 + y2) / 2, x2, y2)
  ctx.stroke()
}

function tigerHead(ctx, x, y, s, look) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  ctx.fillStyle = '#c4924a'
  ctx.strokeStyle = INK
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(-34, -28)
  ctx.lineTo(-46, -62)
  ctx.lineTo(-16, -34)
  ctx.moveTo(34, -28)
  ctx.lineTo(46, -62)
  ctx.lineTo(16, -34)
  ctx.fill()
  ctx.stroke()
  ctx.beginPath()
  ctx.ellipse(0, 0, 38, 34, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  ctx.fillStyle = INK
  ctx.beginPath()
  ctx.moveTo(-18, -16)
  ctx.quadraticCurveTo(-8, -34, 0, -12)
  ctx.quadraticCurveTo(8, -34, 18, -14)
  ctx.fill()
  ctx.fillStyle = '#f4efe4'
  ctx.beginPath()
  ctx.ellipse(0, 10, 18, 14, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  const eye = (ex) => {
    ctx.fillStyle = '#f2e38a'
    ctx.beginPath()
    ctx.ellipse(ex, -4, 8, 7, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = INK
    ctx.stroke()
    ctx.fillStyle = INK
    ctx.beginPath()
    ctx.ellipse(ex, look === 'up' ? -7 : -4, 2, 5, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  if (look !== 'shut') {
    eye(-14)
    eye(14)
  }
  if (look === 'shut') {
    ctx.strokeStyle = INK
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(-22, -4)
    ctx.quadraticCurveTo(-14, 2, -6, -4)
    ctx.moveTo(6, -4)
    ctx.quadraticCurveTo(14, 2, 22, -4)
    ctx.stroke()
  }
  ctx.fillStyle = '#2a1814'
  ctx.beginPath()
  ctx.ellipse(0, 12, 4, 3, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(-16, 8)
  ctx.lineTo(-36, 4)
  ctx.moveTo(16, 8)
  ctx.lineTo(36, 4)
  ctx.moveTo(-14, 16)
  ctx.lineTo(-34, 18)
  ctx.moveTo(14, 16)
  ctx.lineTo(34, 18)
  ctx.stroke()
  ctx.restore()
}

function tigerDraw(ctx, x, y, s, pose) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  const coat = '#c4924a'
  if (pose === 'dead') {
    ctx.fillStyle = coat
    ctx.strokeStyle = INK
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.ellipse(-20, -34, 118, 30, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    for (let i = -3; i <= 2; i++) stripe(ctx, i * 32 - 10, -58, i * 32 + 6, -12, 7)
    ctx.strokeStyle = INK
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.moveTo(-90, -18)
    ctx.lineTo(-98, 0)
    ctx.moveTo(-40, -10)
    ctx.lineTo(-36, 2)
    ctx.moveTo(20, -12)
    ctx.lineTo(28, 2)
    ctx.moveTo(70, -16)
    ctx.lineTo(78, 0)
    ctx.moveTo(-130, -28)
    ctx.quadraticCurveTo(-180, -64, -156, -16)
    ctx.stroke()
    tigerHead(ctx, 108, -52, 0.85, 'shut')
    ctx.fillStyle = '#3a1818'
    ctx.beginPath()
    ctx.arc(96, -78, 5, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
    return
  }
  if (pose === 'crouch') {
    ctx.fillStyle = coat
    ctx.strokeStyle = INK
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.ellipse(0, -18, 78, 36, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.stroke()
    stripe(ctx, -40, -40, -24, 4, 8)
    stripe(ctx, -8, -46, 4, 6, 8)
    stripe(ctx, 24, -42, 36, 2, 8)
    ctx.fillStyle = coat
    ctx.fillRect(-70, -8, 22, 28)
    ctx.fillRect(48, -8, 22, 28)
    ctx.strokeRect(-70, -8, 22, 28)
    ctx.strokeRect(48, -8, 22, 28)
    tigerHead(ctx, 8, -78, 1.35, 'up')
    ctx.restore()
    return
  }
  ctx.fillStyle = coat
  ctx.strokeStyle = INK
  ctx.lineWidth = 5
  ctx.beginPath()
  ctx.ellipse(-10, -48, 78, 32, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.stroke()
  stripe(ctx, -60, -74, -48, -22, 8)
  stripe(ctx, -24, -78, -10, -20, 8)
  stripe(ctx, 12, -76, 22, -22, 8)
  ctx.lineWidth = 7
  ctx.beginPath()
  ctx.moveTo(-50, -24)
  ctx.lineTo(-58, 0)
  ctx.moveTo(-16, -20)
  ctx.lineTo(-10, 2)
  ctx.moveTo(16, -22)
  ctx.lineTo(24, 0)
  ctx.moveTo(46, -26)
  ctx.lineTo(54, -2)
  ctx.moveTo(-82, -40)
  ctx.quadraticCurveTo(-120, -80, -96, -24)
  ctx.stroke()
  tigerHead(ctx, 78, -78, 0.95, 'side')
  ctx.restore()
}

function person(ctx, w, h, opt) {
  const x = w / 2
  const foot = h - 6
  const s = (h - 8) / 220
  ctx.save()
  ctx.translate(x, foot)
  ctx.scale(s, s)
  ctx.fillStyle = 'rgba(0,0,0,0.35)'
  ctx.beginPath()
  ctx.ellipse(0, 0, 36, 8, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = INK
  ctx.lineWidth = 7
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(-16, 0)
  ctx.lineTo(-18, -70)
  ctx.moveTo(16, 0)
  ctx.lineTo(14, -70)
  ctx.stroke()
  ctx.fillStyle = opt.shirt
  ctx.fillRect(-32, -150, 64, 82)
  ctx.strokeStyle = INK
  ctx.lineWidth = 4
  ctx.strokeRect(-32, -150, 64, 82)
  if (opt.sash) {
    ctx.fillStyle = opt.sash
    ctx.fillRect(-34, -86, 68, 14)
  }
  ctx.strokeStyle = INK
  ctx.lineWidth = 7
  ctx.beginPath()
  if (opt.pose === 'wai') {
    ctx.moveTo(-30, -130)
    ctx.lineTo(-8, -100)
    ctx.moveTo(30, -130)
    ctx.lineTo(8, -100)
    ctx.stroke()
  } else if (opt.pose === 'rifle') {
    ctx.moveTo(-32, -130)
    ctx.lineTo(-48, -70)
    ctx.moveTo(20, -136)
    ctx.lineTo(46, -40)
    ctx.stroke()
    ctx.strokeStyle = '#3a2a1c'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(10, -150)
    ctx.lineTo(70, -20)
    ctx.stroke()
  } else if (opt.pose === 'bow') {
    ctx.moveTo(-28, -120)
    ctx.lineTo(-4, -70)
    ctx.moveTo(28, -120)
    ctx.lineTo(6, -78)
    ctx.stroke()
  } else {
    ctx.moveTo(-30, -136)
    ctx.lineTo(-40, -70)
    ctx.moveTo(30, -136)
    ctx.lineTo(38, -72)
    ctx.stroke()
  }
  ctx.fillStyle = opt.skin
  ctx.beginPath()
  ctx.arc(0, -186, 28, 0, Math.PI * 2)
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = INK
  ctx.stroke()
  if (opt.hair !== 'bald') {
    ctx.fillStyle = INK
    ctx.beginPath()
    if (opt.hair === 'wrap') {
      ctx.ellipse(0, -200, 30, 18, 0, Math.PI, Math.PI * 2)
      ctx.fill()
      ctx.fillRect(-30, -200, 60, 10)
    } else {
      ctx.ellipse(0, -198, 28, 16, 0, Math.PI, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.fillStyle = INK
  const worried = opt.mood === 'worry'
  ctx.fillRect(-12, worried ? -190 : -188, 5, 5)
  ctx.fillRect(7, worried ? -189 : -188, 5, 5)
  if (opt.glasses) {
    ctx.strokeStyle = INK
    ctx.lineWidth = 2
    ctx.strokeRect(-16, -196, 14, 10)
    ctx.strokeRect(2, -196, 14, 10)
    ctx.beginPath()
    ctx.moveTo(-2, -191)
    ctx.lineTo(2, -191)
    ctx.stroke()
  }
  ctx.strokeStyle = INK
  ctx.lineWidth = 2
  ctx.beginPath()
  if (opt.mood === 'worry') {
    ctx.moveTo(-8, -176)
    ctx.quadraticCurveTo(0, -170, 8, -178)
  } else {
    ctx.moveTo(-6, -174)
    ctx.quadraticCurveTo(0, -168, 7, -174)
  }
  ctx.stroke()
  if (opt.beard) {
    ctx.strokeStyle = '#3a3028'
    ctx.beginPath()
    ctx.moveTo(-8, -168)
    ctx.quadraticCurveTo(0, -156, 8, -168)
    ctx.stroke()
  }
  ctx.restore()
}

export function spriteSize(id) {
  if (id === 'tigerDead') return { w: 480, h: 200 }
  if (id === 'tigerCrouch') return { w: 300, h: 230 }
  if (id === 'stretcher') return { w: 300, h: 150 }
  if (id === 'table') return { w: 170, h: 130 }
  if (id === 'bush') return { w: 220, h: 180 }
  if (id === 'gate') return { w: 150, h: 260 }
  if (id === 'post') return { w: 70, h: 160 }
  return { w: 180, h: 340 }
}

export function paintSprite(id, ctx, w, h) {
  ctx.clearRect(0, 0, w, h)
  if (id === 'niwat') person(ctx, w, h, { shirt: KHAKI, skin: SKIN, pose: 'stand', mood: 'worry' })
  else if (id === 'niwatRifle') person(ctx, w, h, { shirt: KHAKI, skin: SKIN, pose: 'rifle', mood: 'worry' })
  else if (id === 'boss') person(ctx, w, h, { shirt: '#6d6248', skin: '#b98a68', pose: 'stand', glasses: true, mood: 'worry', hair: 'bald' })
  else if (id === 'headman') person(ctx, w, h, { shirt: '#d7c4a4', skin: '#a87555', pose: 'stand', sash: '#6e3038', beard: true, mood: 'worry' })
  else if (id === 'hunter') person(ctx, w, h, { shirt: '#2c261f', skin: '#8d5a3e', pose: 'rifle', mood: 'worry' })
  else if (id === 'doctor') person(ctx, w, h, { shirt: '#4a2c38', skin: '#c49a78', pose: 'stand', hair: 'wrap', mood: 'worry' })
  else if (id === 'villager' || id === 'assistant') person(ctx, w, h, { shirt: id === 'assistant' ? KHAKI : CLOTH, skin: SKIN, pose: 'stand', mood: 'worry' })
  else if (id === 'corpseBound') deadBody(ctx, w / 2, h - 4, h / 340, 'bound')
  else if (id === 'corpseClap') deadBody(ctx, w / 2, h - 4, h / 340, 'clap')
  else if (id === 'corpsePoint') deadBody(ctx, w / 2, h - 4, h / 340, 'point')
  else if (id === 'tigerCrouch') tigerDraw(ctx, w * 0.32, h * 0.78, 1.15, 'crouch')
  else if (id === 'tigerDead') tigerDraw(ctx, w * 0.48, h * 0.62, 1, 'dead')
  else if (id === 'bush') bushMass(ctx, w / 2, h * 0.58, w * 0.9, h * 0.8)
  else if (id === 'stretcher') {
    ctx.strokeStyle = '#6a5030'
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.moveTo(16, 40)
    ctx.lineTo(w - 16, h - 30)
    ctx.moveTo(16, h - 30)
    ctx.lineTo(w - 16, 40)
    ctx.stroke()
    ctx.fillStyle = '#6e3038'
    ctx.globalAlpha = 0.85
    ctx.beginPath()
    ctx.moveTo(40, 48)
    ctx.lineTo(w - 50, 36)
    ctx.lineTo(w - 30, h - 40)
    ctx.lineTo(30, h - 24)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.strokeStyle = INK
    ctx.lineWidth = 3
    ctx.stroke()
    hatch(ctx, 30, 30, w - 60, h - 50, 8, 0.7, 'rgba(20,14,10,0.35)', 2)
  } else if (id === 'table') {
    ctx.fillStyle = '#5c4030'
    ctx.fillRect(10, 40, w - 20, 18)
    ctx.fillRect(24, 58, 10, 60)
    ctx.fillRect(w - 34, 58, 10, 60)
    ctx.fillStyle = PALE
    ctx.fillRect(28, 18, w - 56, 28)
    ctx.strokeStyle = INK
    ctx.strokeRect(28, 18, w - 56, 28)
  } else if (id === 'gate') {
    ctx.strokeStyle = INK
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.moveTo(30, h - 4)
    ctx.lineTo(30, 30)
    ctx.lineTo(w - 30, 30)
    ctx.lineTo(w - 30, h - 4)
    ctx.stroke()
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(30, 70)
    ctx.lineTo(w - 30, 70)
    ctx.stroke()
  } else if (id === 'post') {
    ctx.fillStyle = '#3a2a1c'
    ctx.fillRect(w / 2 - 6, 10, 12, h - 10)
    ctx.fillStyle = PAPER
    ctx.fillRect(8, 16, w - 16, 36)
    ctx.strokeStyle = INK
    ctx.strokeRect(8, 16, w - 16, 36)
  }
}

function groundSky(ctx, w, h, kind) {
  const g = ctx.createLinearGradient(0, 0, 0, h * 0.78)
  if (kind === 'dusk') {
    g.addColorStop(0, '#241c18')
    g.addColorStop(0.55, '#7a4636')
    g.addColorStop(1, '#d7a06a')
  } else if (kind === 'night') {
    g.addColorStop(0, '#070605')
    g.addColorStop(1, '#221c16')
  } else if (kind === 'forest' || kind === 'bait' || kind === 'hide') {
    g.addColorStop(0, '#10140e')
    g.addColorStop(1, '#3e4634')
  } else {
    g.addColorStop(0, '#efe2c8')
    g.addColorStop(1, '#d9c4a0')
  }
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = kind === 'night' || kind === 'forest' || kind === 'bait' || kind === 'hide' ? '#1a1612' : '#8a6a48'
  ctx.fillRect(0, 1000, w, h - 1000)
  hatch(ctx, 0, 1000, w, h - 1000, 14, 0.4, 'rgba(0,0,0,0.25)', 2)
  ctx.strokeStyle = 'rgba(20,14,10,0.4)'
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.moveTo(0, 1000)
  ctx.lineTo(w, 1000)
  ctx.stroke()
}

function farTrees(ctx, w, base, dark) {
  ctx.fillStyle = dark
  for (let x = -40; x < w + 40; x += 150) {
    ctx.beginPath()
    ctx.moveTo(x, base)
    ctx.lineTo(x + 40, base - 220)
    ctx.lineTo(x + 90, base)
    ctx.fill()
  }
}

function hut(ctx, x, y, s = 1) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(s, s)
  ctx.fillStyle = '#6b5340'
  ctx.fillRect(-70, -80, 140, 80)
  ctx.fillStyle = '#3a2a22'
  ctx.beginPath()
  ctx.moveTo(-90, -70)
  ctx.lineTo(0, -150)
  ctx.lineTo(90, -70)
  ctx.fill()
  ctx.strokeStyle = INK
  ctx.lineWidth = 4
  ctx.stroke()
  ctx.strokeRect(-70, -80, 140, 80)
  ctx.fillStyle = '#1a120e'
  ctx.fillRect(-18, -48, 28, 48)
  ctx.restore()
}

export function drawLocation(ctx, location, mode) {
  const w = location === 'house' || location === 'bait' ? 2100 : 1900
  const h = 1280
  if (location === 'entrance') {
    groundSky(ctx, w, h, 'dusk')
    farTrees(ctx, w, 560, '#4a302c')
    treeTrunk(ctx, 180, 1000, 120, 80)
    treeTrunk(ctx, 860, 1000, 80, 64)
    treeTrunk(ctx, 1560, 1000, 140, 96)
    hut(ctx, 520, 1000, 1.7)
    hut(ctx, 1180, 1000, 1.45)
  } else if (location === 'house') {
    groundSky(ctx, w, h, 'day')
    hut(ctx, 700, 1000, 2.1)
    ctx.fillStyle = '#5a4030'
    ctx.fillRect(430, 860, 540, 20)
    treeTrunk(ctx, 200, 1000, 360, 50)
    treeTrunk(ctx, 1900, 1000, 300, 60)
    ctx.fillStyle = SICK
    ctx.beginPath()
    ctx.ellipse(1680, 960, 70, 30, 0, 0, Math.PI * 2)
    ctx.fill()
  } else if (location === 'yard') {
    groundSky(ctx, w, h, 'day')
    hut(ctx, 360, 1000, 1.2)
    hut(ctx, 1680, 1000, 1.3)
    farTrees(ctx, w, 820, '#6a5a48')
  } else if (location === 'path') {
    groundSky(ctx, w, h, 'forest')
    for (let x = 80; x < w; x += 220) treeTrunk(ctx, x, 1000, 80 + (x % 140), 36 + (x % 5) * 8)
    ctx.fillStyle = '#2a2418'
    ctx.beginPath()
    ctx.moveTo(80, 1040)
    ctx.quadraticCurveTo(w / 2, 960, w - 40, 1040)
    ctx.lineTo(w, 1280)
    ctx.lineTo(0, 1280)
    ctx.fill()
  } else if (location === 'bait' && mode === 'high') {
    groundSky(ctx, w, h, 'hide')
    treeTrunk(ctx, 1560, 980, 40, 80)
    bushMass(ctx, 1180, 900, 280, 220)
    ctx.fillStyle = '#c4b48a'
    for (let i = 0; i < 8; i++) {
      ctx.fillRect(40 + i * 250, 930, 220, 18)
    }
    ctx.fillStyle = '#1a140e'
    ctx.fillRect(0, 1040, w, 240)
    hatch(ctx, 0, 1040, w, 240, 10, 1.2, 'rgba(255,255,255,0.04)', 2)
    ctx.fillStyle = '#d7c39a'
    for (let y = 1088; y < 1260; y += 28) ctx.fillRect(0, y, w, 8)
  } else if (location === 'bait') {
    groundSky(ctx, w, h, 'bait')
    for (let x = 120; x < 700; x += 180) treeTrunk(ctx, x, 1000, 160, 48)
    treeTrunk(ctx, 1880, 1000, 80, 110)
    bushMass(ctx, 1500, 960, 240, 180)
  } else if (location === 'porch') {
    groundSky(ctx, w, h, 'night')
    ctx.fillStyle = '#3a2c24'
    ctx.fillRect(300, 620, 900, 380)
    ctx.fillStyle = '#1a120e'
    ctx.fillRect(460, 760, 90, 240)
    ctx.fillRect(700, 700, 160, 120)
    const lamp = ctx.createRadialGradient(860, 760, 10, 860, 780, 220)
    lamp.addColorStop(0, 'rgba(210, 160, 80, 0.45)')
    lamp.addColorStop(1, 'rgba(210, 160, 80, 0)')
    ctx.fillStyle = lamp
    ctx.fillRect(600, 560, 520, 460)
    ctx.fillStyle = '#4a382c'
    for (let y = 1004; y < 1240; y += 26) ctx.fillRect(0, y, w, 10)
  }
  const vignette = ctx.createRadialGradient(w / 2, h / 2, w * 0.2, w / 2, h / 2, w * 0.65)
  vignette.addColorStop(0, 'rgba(0,0,0,0)')
  vignette.addColorStop(1, 'rgba(0,0,0,0.38)')
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, w, h)
}

function placePerson(ctx, x, y, scale, opt) {
  ctx.save()
  ctx.translate(x - 90 * scale, y - 334 * scale)
  ctx.scale(scale, scale)
  person(ctx, 180, 340, opt)
  ctx.restore()
}

function motion(ctx, x, y, n) {
  ctx.strokeStyle = 'rgba(244,239,230,0.7)'
  ctx.lineWidth = 3
  for (let i = 0; i < n; i++) {
    ctx.beginPath()
    ctx.moveTo(x + i * 18, y)
    ctx.lineTo(x + 40 + i * 18, y - 16)
    ctx.stroke()
  }
}

export const DRAW = {
  title(ctx, w, h) {
    nightField(ctx, w, h)
    treeTrunk(ctx, w * 0.72, h - 40, 30, w * 0.16)
    deadBody(ctx, w * 0.68, h - 36, w / 520, 'bound')
    tigerDraw(ctx, w * 0.18, h * 0.72, w / 380, 'crouch')
    deadFace(ctx, w * 0.34, h * 0.34, w * 0.16, 'close')
    frame(ctx, w, h)
  },
  stretcher(ctx, w, h) {
    paper(ctx, w, h, 4)
    ctx.fillStyle = '#efe2c8'
    ctx.fillRect(28, 28, w - 56, h - 56)
    farTrees(ctx, w, h * 0.62, '#6d5b48')
    ctx.fillStyle = '#8a6a48'
    ctx.fillRect(28, h * 0.72, w - 56, h * 0.28)
    placePerson(ctx, w * 0.22, h * 0.86, 0.85, { shirt: CLOTH, skin: SKIN, pose: 'stand', mood: 'worry' })
    placePerson(ctx, w * 0.8, h * 0.86, 0.9, { shirt: '#6d6248', skin: '#b98a68', pose: 'stand', glasses: true, mood: 'worry', hair: 'bald' })
    ctx.save()
    ctx.translate(w * 0.28, h * 0.58)
    ctx.strokeStyle = '#6a5030'
    ctx.lineWidth = 10
    ctx.beginPath()
    ctx.moveTo(0, 20)
    ctx.lineTo(w * 0.42, h * 0.16)
    ctx.moveTo(0, h * 0.16)
    ctx.lineTo(w * 0.42, 10)
    ctx.stroke()
    ctx.fillStyle = '#6e3038'
    ctx.globalAlpha = 0.9
    ctx.beginPath()
    ctx.moveTo(20, 30)
    ctx.lineTo(w * 0.36, 18)
    ctx.lineTo(w * 0.4, h * 0.14)
    ctx.lineTo(10, h * 0.15)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.restore()
    frame(ctx, w, h)
  },
  painted(ctx, w, h) {
    nightField(ctx, w, h)
    bushMass(ctx, w * 0.18, h * 0.62, w * 0.3, h * 0.28)
    treeTrunk(ctx, w * 0.62, h * 0.86, h * 0.06, w * 0.14)
    deadBody(ctx, w * 0.6, h * 0.86, w / 430, 'bound')
    ctx.fillStyle = 'rgba(0,0,0,0.25)'
    ctx.fillRect(28, h * 0.86, w - 56, h * 0.14 - 28)
    frame(ctx, w, h)
  },
  hide(ctx, w, h) {
    nightField(ctx, w, h)
    bushMass(ctx, w * 0.22, h * 0.58, w * 0.34, h * 0.32)
    treeTrunk(ctx, w * 0.7, h * 0.7, h * 0.08, w * 0.08)
    deadBody(ctx, w * 0.7, h * 0.7, w / 700, 'bound')
    ctx.fillStyle = '#c4b48a'
    for (let i = 0; i < 6; i++) ctx.fillRect(30, h * 0.78 + i * 18, w - 60, 8)
    ctx.fillStyle = '#1a140e'
    ctx.fillRect(28, h * 0.9, w - 56, h * 0.1 - 28)
    placePerson(ctx, w * 0.84, h * 0.96, 0.55, { shirt: '#2c261f', skin: '#8d5a3e', pose: 'rifle', mood: 'worry' })
    frame(ctx, w, h)
  },
  corpse(ctx, w, h) {
    nightField(ctx, w, h)
    deadFace(ctx, w * 0.5, h * 0.4, Math.min(w, h) * 0.28, 'close')
    fist(ctx, w * 0.22, h * 0.78, 28)
    fist(ctx, w * 0.78, h * 0.8, 26)
    ctx.strokeStyle = '#5c4632'
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.moveTo(w * 0.15, h * 0.7)
    ctx.quadraticCurveTo(w * 0.5, h * 0.6, w * 0.85, h * 0.72)
    ctx.stroke()
    frame(ctx, w, h)
  },
  clap(ctx, w, h) {
    nightField(ctx, w, h)
    treeTrunk(ctx, w * 0.5, h * 0.92, 40, w * 0.12)
    deadBody(ctx, w * 0.5, h * 0.9, w / 400, 'clap')
    motion(ctx, w * 0.18, h * 0.18, 4)
    motion(ctx, w * 0.62, h * 0.16, 4)
    ctx.strokeStyle = PALE
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(w * 0.5, h * 0.16, 36, 0.2, Math.PI - 0.2)
    ctx.stroke()
    frame(ctx, w, h)
  },
  tiger(ctx, w, h) {
    nightField(ctx, w, h)
    bushMass(ctx, w * 0.12, h * 0.7, w * 0.28, h * 0.4)
    deadBody(ctx, w * 0.72, h * 0.88, w / 520, 'clap')
    tigerDraw(ctx, w * 0.28, h * 0.78, w / 280, 'stand')
    ctx.fillStyle = '#efe6a8'
    ctx.globalAlpha = 0.8
    ctx.beginPath()
    ctx.ellipse(w * 0.46, h * 0.42, 8, 5, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
    frame(ctx, w, h)
  },
  play(ctx, w, h) {
    nightField(ctx, w, h)
    deadBody(ctx, w * 0.58, h * 0.88, w / 460, 'clap')
    tigerDraw(ctx, w * 0.22, h * 0.7, w / 260, 'stand')
    ctx.strokeStyle = PALE
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(w * 0.48, h * 0.42)
    ctx.lineTo(w * 0.36, h * 0.36)
    ctx.moveTo(w * 0.5, h * 0.48)
    ctx.lineTo(w * 0.34, h * 0.5)
    ctx.stroke()
    motion(ctx, w * 0.1, h * 0.3, 3)
    frame(ctx, w, h)
  },
  stare(ctx, w, h) {
    nightField(ctx, w, h)
    deadBody(ctx, w * 0.66, h * 0.9, w / 480, 'bound')
    tigerDraw(ctx, w * 0.16, h * 0.72, w / 300, 'crouch')
    ctx.strokeStyle = 'rgba(239,230,168,0.7)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(w * 0.32, h * 0.48)
    ctx.lineTo(w * 0.5, h * 0.36)
    ctx.stroke()
    frame(ctx, w, h)
  },
  point(ctx, w, h) {
    nightField(ctx, w, h)
    deadFace(ctx, w * 0.56, h * 0.32, Math.min(w, h) * 0.22, 'point')
    ctx.strokeStyle = '#d7cfc0'
    ctx.lineWidth = 16
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(w * 0.62, h * 0.55)
    ctx.lineTo(w * 0.28, h * 0.72)
    ctx.stroke()
    ctx.strokeStyle = INK
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.moveTo(w * 0.28, h * 0.72)
    ctx.lineTo(w * 0.1, h * 0.66)
    ctx.stroke()
    ctx.fillStyle = PALE
    ctx.beginPath()
    ctx.arc(w * 0.1, h * 0.66, 10, 0, Math.PI * 2)
    ctx.fill()
    tigerDraw(ctx, w * 0.62, h * 0.86, w / 340, 'crouch')
    ctx.fillStyle = '#0c0a08'
    ctx.fillRect(w * 0.08, h * 0.08, w * 0.22, h * 0.12)
    ctx.fillStyle = KHAKI
    ctx.fillRect(w * 0.12, h * 0.1, 8, 18)
    ctx.fillRect(w * 0.2, h * 0.1, 8, 18)
    frame(ctx, w, h)
  },
  crouch(ctx, w, h) {
    nightField(ctx, w, h)
    ctx.fillStyle = '#c4b48a'
    for (let i = 0; i < 5; i++) ctx.fillRect(28, 36 + i * 16, w - 56, 7)
    ctx.strokeStyle = '#2a2118'
    ctx.lineWidth = 14
    ctx.beginPath()
    ctx.moveTo(w * 0.5, 40)
    ctx.lineTo(w * 0.5, h * 0.28)
    ctx.stroke()
    tigerDraw(ctx, w * 0.18, h * 0.78, w / 220, 'crouch')
    ctx.fillStyle = '#efe6a8'
    ctx.globalAlpha = 0.35
    ctx.beginPath()
    ctx.ellipse(w * 0.48, h * 0.42, 70, 28, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
    frame(ctx, w, h)
  },
  blackout(ctx, w, h) {
    ctx.fillStyle = '#070605'
    ctx.fillRect(0, 0, w, h)
    ctx.strokeStyle = PALE
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(w * 0.5, h * 0.18)
    ctx.lineTo(w * 0.42, h * 0.42)
    ctx.lineTo(w * 0.56, h * 0.4)
    ctx.lineTo(w * 0.4, h * 0.7)
    ctx.stroke()
    ctx.globalAlpha = 0.5
    ctx.strokeStyle = '#efe6a8'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.arc(w * 0.5, h * 0.48, 80, 0, Math.PI * 2)
    ctx.stroke()
    ctx.globalAlpha = 1
    ctx.fillStyle = '#efe6a8'
    ctx.fillRect(w * 0.32, h * 0.62, 10, 4)
    ctx.fillRect(w * 0.58, h * 0.6, 10, 4)
    frame(ctx, w, h)
  },
  tigerDead(ctx, w, h) {
    nightField(ctx, w, h)
    ctx.fillStyle = '#3a2c24'
    ctx.fillRect(28, h * 0.2, w * 0.4, h * 0.7)
    const lamp = ctx.createRadialGradient(w * 0.3, h * 0.35, 10, w * 0.4, h * 0.5, w * 0.4)
    lamp.addColorStop(0, 'rgba(210,160,80,0.35)')
    lamp.addColorStop(1, 'rgba(210,160,80,0)')
    ctx.fillStyle = lamp
    ctx.fillRect(28, 28, w - 56, h - 56)
    tigerDraw(ctx, w * 0.52, h * 0.66, Math.min(1.4, w / 420), 'dead')
    placePerson(ctx, w * 0.16, h * 0.78, 0.7, { shirt: '#6d6248', skin: '#b98a68', pose: 'stand', glasses: true, hair: 'bald' })
    frame(ctx, w, h)
  },
  merit(ctx, w, h) {
    paper(ctx, w, h, 11)
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#d7c4a4')
    g.addColorStop(1, '#efe6d4')
    ctx.fillStyle = g
    ctx.fillRect(28, 28, w - 56, h - 56)
    farTrees(ctx, w, h * 0.7, '#8a7a68')
    ctx.strokeStyle = INK
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(40, h * 0.78)
    ctx.lineTo(w - 40, h * 0.78)
    ctx.stroke()
    placePerson(ctx, w * 0.4, h * 0.9, 0.95, { shirt: KHAKI, skin: SKIN, pose: 'wai' })
    ctx.globalAlpha = 0.45
    placePerson(ctx, w * 0.75, h * 0.78, 0.7, { shirt: WHITE, skin: PALE, pose: 'stand', hair: 'wrap' })
    ctx.globalAlpha = 1
    ctx.strokeStyle = BLOOD
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(w * 0.22, h * 0.42)
    ctx.lineTo(w * 0.22, h * 0.62)
    ctx.stroke()
    ctx.fillStyle = '#e7d2a4'
    ctx.beginPath()
    ctx.ellipse(w * 0.22, h * 0.4, 8, 14, 0, 0, Math.PI * 2)
    ctx.fill()
    frame(ctx, w, h)
  },
}
