export const ALIEN = 0x3ddc6a
export const ALIEN_DARK = 0x1fa85a

function lighten(hex, amt) {
  const r = Math.max(0, Math.min(255, ((hex >> 16) & 255) + amt))
  const g = Math.max(0, Math.min(255, ((hex >> 8) & 255) + amt))
  const b = Math.max(0, Math.min(255, (hex & 255) + amt))
  return (r << 16) | (g << 8) | b
}

function darken(hex, amt) {
  return lighten(hex, -Math.abs(amt))
}

function rr(g, x, y, w, h, r, color) {
  g.fillStyle(color, 1)
  g.fillRoundedRect(x, y, w, h, r)
}

function circ(g, x, y, r, color) {
  g.fillStyle(color, 1)
  g.fillCircle(x, y, r)
}

function ell(g, x, y, w, h, color) {
  g.fillStyle(color, 1)
  g.fillEllipse(x, y, w, h)
}

function told(t, name) {
  return Array.isArray(t.tells) && t.tells.includes(name)
}

function drawHair(g, t, s) {
  const c = t.hairColor || 0x2b2118
  const hi = lighten(c, 40)
  const hair = t.hair || 'bald'
  if (hair === 'afro') {
    for (const [x, y, r] of [
      [-34, -28, 28],
      [0, -48, 32],
      [34, -28, 28],
      [-20, -8, 22],
      [20, -8, 22],
    ]) {
      circ(g, x * s, y * s, r * s, c)
    }
    circ(g, -8 * s, -46 * s, 12 * s, hi)
  } else if (hair === 'curly') {
    for (const [x, y] of [
      [-40, -18],
      [-22, -40],
      [0, -48],
      [22, -40],
      [40, -18],
      [-10, -30],
      [14, -26],
    ]) {
      circ(g, x * s, y * s, 16 * s, c)
    }
    circ(g, 0, -44 * s, 8 * s, hi)
  } else if (hair === 'bob') {
    rr(g, -62 * s, -58 * s, 124 * s, 78 * s, 36 * s, c)
    rr(g, -48 * s, -50 * s, 36 * s, 12 * s, 6 * s, hi)
  } else if (hair === 'bun') {
    circ(g, 36 * s, -52 * s, 22 * s, c)
    circ(g, 28 * s, -60 * s, 8 * s, hi)
    rr(g, -50 * s, -46 * s, 90 * s, 28 * s, 12 * s, c)
  } else if (hair === 'mohawk') {
    rr(g, -16 * s, -92 * s, 32 * s, 70 * s, 14 * s, c)
    rr(g, -8 * s, -80 * s, 10 * s, 28 * s, 5 * s, hi)
  } else if (hair === 'bangs') {
    rr(g, -58 * s, -52 * s, 116 * s, 36 * s, 16 * s, c)
    rr(g, -40 * s, -46 * s, 40 * s, 10 * s, 5 * s, hi)
  }
}

function drawHat(g, t, s) {
  const hat = t.hat || 'none'
  if (hat === 'none') return
  const c = t.hatColor || 0x243056
  const band = darken(c, 28)
  if (hat === 'beanie') {
    rr(g, -52 * s, -70 * s, 104 * s, 40 * s, 18 * s, c)
    circ(g, 0, -72 * s, 12 * s, c)
    rr(g, -36 * s, -62 * s, 28 * s, 8 * s, 4 * s, lighten(c, 36))
  } else if (hat === 'fedora') {
    ell(g, 0, -40 * s, 130 * s, 22 * s, band)
    rr(g, -36 * s, -78 * s, 72 * s, 42 * s, 8 * s, c)
    rr(g, -36 * s, -48 * s, 72 * s, 10 * s, 4 * s, band)
  } else if (hat === 'police') {
    ell(g, 8 * s, -36 * s, 108 * s, 20 * s, 0x243056)
    rr(g, -40 * s, -64 * s, 78 * s, 32 * s, 8 * s, 0x243056)
    circ(g, 8 * s, -50 * s, 7 * s, 0xf2c14e)
  } else if (hat === 'cap') {
    rr(g, -46 * s, -62 * s, 78 * s, 28 * s, 10 * s, c)
    rr(g, -8 * s, -48 * s, 62 * s, 12 * s, 4 * s, darken(c, 20))
    rr(g, -30 * s, -58 * s, 24 * s, 8 * s, 4 * s, lighten(c, 32))
  }
}

function drawFace(g, t, s, mood) {
  const skin = t.skin || 0xf2c09a
  const mouth = mood === 'happy' || mood === 'smug' || told(t, 'grin') ? 'grin' : mood === 'sad' || mood === 'hurt' ? 'pursed' : t.mouth || 'smile'
  const wide = told(t, 'grin') || mood === 'happy'
  if (t.eyes === 'oval' || mood === 'shock') {
    ell(g, -24 * s, -8 * s, 16 * s, 20 * s, 0x243056)
    ell(g, 24 * s, -8 * s, 16 * s, 20 * s, 0x243056)
    circ(g, -22 * s, -12 * s, 3 * s, 0xffffff)
    circ(g, 26 * s, -12 * s, 3 * s, 0xffffff)
  } else {
    circ(g, -24 * s, -8 * s, 5.5 * s, 0x243056)
    circ(g, 24 * s, -8 * s, 5.5 * s, 0x243056)
  }
  const brow = t.hair === 'bald' ? 0x243056 : t.hairColor || 0x243056
  if (mood === 'sad' || mood === 'hurt') {
    rr(g, -40 * s, -28 * s, 28 * s, 8 * s, 3 * s, brow)
    rr(g, 14 * s, -32 * s, 28 * s, 8 * s, 3 * s, brow)
  } else {
    rr(g, -42 * s, -26 * s, 30 * s, 8 * s, 4 * s, brow)
    rr(g, 12 * s, -26 * s, 30 * s, 8 * s, 4 * s, brow)
  }
  rr(g, -6 * s, 6 * s, 12 * s, 16 * s, 6 * s, darken(skin, 26))
  if (mouth === 'grin') {
    const w = wide ? 78 : 58
    rr(g, (-w / 2) * s, 24 * s, w * s, wide ? 26 * s : 20 * s, 10 * s, 0x3a2348)
    rr(g, (-w / 2 + 8) * s, 26 * s, (w - 16) * s, 8 * s, 3 * s, 0xffffff)
  } else if (mouth === 'pursed') {
    rr(g, -14 * s, 28 * s, 28 * s, 12 * s, 6 * s, 0xc47a8a)
    rr(g, -8 * s, 30 * s, 10 * s, 4 * s, 2 * s, lighten(0xc47a8a, 30))
  } else {
    rr(g, -26 * s, 26 * s, 52 * s, 16 * s, 8 * s, 0x3a2348)
    rr(g, -18 * s, 28 * s, 36 * s, 6 * s, 3 * s, 0xffffff)
  }
  if (t.mustache) {
    rr(g, -28 * s, 18 * s, 22 * s, 8 * s, 4 * s, t.hairColor || 0x2b2118)
    rr(g, 6 * s, 18 * s, 22 * s, 8 * s, 4 * s, t.hairColor || 0x2b2118)
  }
}

function drawBust(g, t, s) {
  const skin = t.skin || 0xf2c09a
  const neck = told(t, 'neck') ? ALIEN : skin
  const hand = told(t, 'hands') ? ALIEN : skin
  const body = t.body || 0x3d7eff
  if (told(t, 'shadow')) {
    ell(g, 36 * s, 100 * s, 100 * s, 22 * s, ALIEN)
  } else {
    g.fillStyle(0x243056, 0.16)
    g.fillEllipse(0, 100 * s, 120 * s, 18 * s)
  }
  rr(g, -16 * s, 36 * s, 32 * s, 22 * s, 8 * s, neck)
  rr(g, -78 * s, 48 * s, 156 * s, 72 * s, 28 * s, body)
  rr(g, -40 * s, 52 * s, 34 * s, 14 * s, 7 * s, lighten(body, 28))
  rr(g, -26 * s, 46 * s, 52 * s, 18 * s, 8 * s, darken(body, 24))
  if (t.bodyStyle === 'dots') {
    circ(g, -28 * s, 78 * s, 6 * s, t.accent || 0xffe08a)
    circ(g, 0, 86 * s, 6 * s, t.accent || 0xffe08a)
    circ(g, 28 * s, 78 * s, 6 * s, t.accent || 0xffe08a)
  } else if (t.bodyStyle === 'buttons') {
    circ(g, 0, 74 * s, 5 * s, 0xfff6e4)
    circ(g, 0, 92 * s, 5 * s, 0xfff6e4)
  }
  if (!t.skipArms) {
    rr(g, -96 * s, 62 * s, 22 * s, 40 * s, 10 * s, body)
    rr(g, 74 * s, 62 * s, 22 * s, 40 * s, 10 * s, body)
    circ(g, -86 * s, 104 * s, 12 * s, hand)
    circ(g, 86 * s, 104 * s, 12 * s, hand)
    if (told(t, 'finger')) circ(g, 100 * s, 96 * s, 6 * s, hand)
  }
  rr(g, -58 * s, -56 * s, 116 * s, 108 * s, 36 * s, skin)
  drawHair(g, t, s)
  rr(g, -40 * s, -46 * s, 42 * s, 12 * s, 6 * s, lighten(skin, 28))
  circ(g, -58 * s, 0, 10 * s, skin)
  circ(g, 58 * s, 0, 10 * s, skin)
  if (t.blush !== false) {
    circ(g, -32 * s, 16 * s, 8 * s, 0xffb7d5)
    circ(g, 32 * s, 16 * s, 8 * s, 0xffb7d5)
  }
  if (t.freckles) {
    const dot = darken(skin, 36)
    circ(g, -30 * s, 8 * s, 2 * s, dot)
    circ(g, -22 * s, 14 * s, 2 * s, dot)
    circ(g, 24 * s, 10 * s, 2 * s, dot)
    circ(g, 32 * s, 16 * s, 2 * s, dot)
  }
  if (t.beard === 'full' || t.beard === 'goatee') {
    const beard = t.hairColor || 0x2b2118
    if (t.beard === 'full') rr(g, -40 * s, 10 * s, 80 * s, 48 * s, 22 * s, beard)
    else rr(g, -14 * s, 20 * s, 28 * s, 32 * s, 12 * s, beard)
  }
  if (t.earring) circ(g, -66 * s, 8 * s, 4 * s, 0xf2c14e)
  drawFace(g, t, s, 'idle')
  drawGlasses(g, t, s)
  drawHat(g, t, s)
  if (told(t, 'antenna')) {
    rr(g, -3 * s, -108 * s, 6 * s, 30 * s, 3 * s, ALIEN_DARK)
    circ(g, 0, -112 * s, 8 * s, ALIEN)
  }
  if (told(t, 'glitch')) {
    rr(g, -48 * s, -12 * s, 70 * s, 6 * s, 2 * s, ALIEN)
    rr(g, -20 * s, 20 * s, 64 * s, 5 * s, 2 * s, 0x7b3ff0)
    rr(g, -40 * s, 36 * s, 40 * s, 4 * s, 2 * s, 0xf2c14e)
  }
}

function drawGlasses(g, t, s) {
  const kind = t.glasses || 'none'
  if (kind === 'none') return
  const frame = kind === 'sun' ? 0x243056 : 0x5b4b8a
  const lens = kind === 'sun' ? 0x1f6f8b : 0xd7f4ff
  if (kind === 'square') {
    rr(g, -46 * s, -20 * s, 32 * s, 26 * s, 4 * s, frame)
    rr(g, 14 * s, -20 * s, 32 * s, 26 * s, 4 * s, frame)
    rr(g, -42 * s, -16 * s, 24 * s, 18 * s, 3 * s, lens)
    rr(g, 18 * s, -16 * s, 24 * s, 18 * s, 3 * s, lens)
  } else {
    circ(g, -26 * s, -6 * s, 16 * s, frame)
    circ(g, 26 * s, -6 * s, 16 * s, frame)
    circ(g, -26 * s, -6 * s, 11 * s, lens)
    circ(g, 26 * s, -6 * s, 11 * s, lens)
  }
  rr(g, -12 * s, -8 * s, 24 * s, 4 * s, 2 * s, frame)
}

function drawAlienHead(g, s) {
  rr(g, -52 * s, -62 * s, 104 * s, 100 * s, 34 * s, ALIEN)
  rr(g, -34 * s, -52 * s, 28 * s, 12 * s, 6 * s, lighten(ALIEN, 30))
  rr(g, -40 * s, -24 * s, 30 * s, 36 * s, 14 * s, 0x1a1a2e)
  rr(g, 10 * s, -24 * s, 30 * s, 36 * s, 14 * s, 0x1a1a2e)
  circ(g, -30 * s, -30 * s, 4 * s, 0xffffff)
  circ(g, 20 * s, -30 * s, 4 * s, 0xffffff)
  rr(g, -16 * s, 22 * s, 32 * s, 12 * s, 6 * s, 0x1a1a2e)
  rr(g, -3 * s, -96 * s, 6 * s, 36 * s, 3 * s, ALIEN_DARK)
  circ(g, 0, -100 * s, 9 * s, lighten(ALIEN, 24))
}

export function paintBust(g, traits, cx, cy, s, tells = []) {
  const look = { ...traits, tells: tells.length ? tells : traits.tells || [] }
  const pen = shift(g, cx, cy)
  drawBust(pen, look, s)
  if (look.tells.includes('thirdEye')) {
    pen.fillStyle(0xffffff, 1)
    pen.fillEllipse(0, -30 * s, 16 * s, 18 * s)
    pen.fillStyle(0x243056, 1)
    pen.fillCircle(0, -30 * s, 4.5 * s)
  }
}

function shift(g, ox, oy) {
  const wrap = (name) => {
    const orig = g[name].bind(g)
    return (x, y, ...rest) => orig(x + ox, y + oy, ...rest)
  }
  return {
    fillStyle: g.fillStyle.bind(g),
    fillRoundedRect: wrap('fillRoundedRect'),
    fillCircle: wrap('fillCircle'),
    fillEllipse: wrap('fillEllipse'),
    fillRect: wrap('fillRect'),
  }
}

const travelerPool = []

export function releaseTraveler(actor) {
  if (!actor) return
  actor.stopIdle()
  actor.root.setVisible(false)
  actor.root.setActive(false)
  if (travelerPool.length < 2 && actor.personKey) travelerPool.push(actor)
  else actor.destroy()
}

export function takeTraveler(scene, person, x, y, scale) {
  const key = travelerKey(person, scale)
  const index = travelerPool.findIndex((actor) => actor.scene === scene && actor.personKey === key)
  if (index < 0) return makeTraveler(scene, person, x, y, scale)
  const actor = travelerPool.splice(index, 1)[0]
  actor.root.setPosition(x, y)
  actor.root.setVisible(true)
  actor.root.setActive(true)
  actor.root.setScale(1)
  return actor
}

function travelerKey(person, scale) {
  const t = person.traits || person
  return [scale, person.name, t.skin, t.hair, t.hat, t.glasses, (person.tells || []).join('.')].join('-')
}

export function makeTraveler(scene, person, x, y, scale) {
  const s = scale
  const traits = { ...(person.traits || person), tells: person.tells || [] }
  const name = person.name || 'Traveler'
  const root = scene.add.container(x, y)
  const look = { ...traits, tells: traits.tells.filter((tell) => tell !== 'glitch'), skipArms: true }
  const torso = scene.add.graphics()
  drawBust(torso, look, s)
  const hand = traits.tells.includes('hands') ? ALIEN : traits.skin || 0xf2c09a
  const body = traits.body || 0x3d7eff
  const leftArm = scene.add.container(-84 * s, 70 * s)
  const rightArm = scene.add.container(84 * s, 70 * s)
  for (const arm of [leftArm, rightArm]) {
    const g = scene.add.graphics()
    rr(g, -11 * s, 0, 22 * s, 34 * s, 10 * s, body)
    circ(g, 0, 38 * s, 12 * s, hand)
    if (arm === rightArm && traits.tells.includes('finger')) circ(g, 14 * s, 30 * s, 6 * s, hand)
    arm.add(g)
  }
  leftArm.setAngle(18)
  rightArm.setAngle(-18)
  const head = scene.add.container(0, 0)
  const moods = {}
  for (const mood of ['happy', 'smug', 'sad', 'hurt']) {
    const face = scene.add.graphics()
    const skin = traits.skin || 0xf2c09a
    face.fillStyle(skin, 1)
    face.fillRoundedRect(-40 * s, -24 * s, 80 * s, 28 * s, 10 * s)
    face.fillRoundedRect(-40 * s, 16 * s, 80 * s, 36 * s, 12 * s)
    drawFace(face, traits, s, mood)
    face.setVisible(false)
    moods[mood] = face
  }
  const blink = scene.add.container(0, -8 * s)
  const lids = scene.add.graphics()
  const skin = traits.skin || 0xf2c09a
  lids.fillStyle(skin, 1)
  lids.fillRoundedRect(-34 * s, -8 * s, 22 * s, 16 * s, 6 * s)
  lids.fillRoundedRect(12 * s, -8 * s, 22 * s, 16 * s, 6 * s)
  blink.add(lids)
  blink.setScale(1, 0.05)
  const alien = scene.add.container(0, 0)
  const alienG = scene.add.graphics()
  drawAlienHead(alienG, s)
  alien.add(alienG)
  alien.setVisible(false)
  const third = scene.add.container(0, -30 * s)
  if (traits.tells.includes('thirdEye')) {
    const eye = scene.add.graphics()
    eye.fillStyle(0xffffff, 1)
    eye.fillEllipse(0, 0, 14 * s, 16 * s)
    eye.fillStyle(0x243056, 1)
    eye.fillCircle(0, 0, 4 * s)
    third.add(eye)
  }
  head.add([...Object.values(moods), blink, third, alien])
  const badge = makeFlatBadge(scene, name, Math.max(0.78, s))
  badge.setPosition(0, 78 * s)
  root.add([leftArm, rightArm, torso, head, badge])

  const actor = {
    root,
    head,
    alien,
    scene,
    personKey: travelerKey(person, scale),
    scale,
    blinkEvent: null,
    idleTweens: [],
    showMood(mood) {
      const key = mood === 'shock' ? 'happy' : mood
      for (const nameKey of Object.keys(moods)) moods[nameKey].setVisible(nameKey === key && key !== 'idle')
      blink.setVisible(key === 'idle' || !moods[key])
      const up = key === 'happy' || key === 'smug'
      const droop = key === 'sad' || key === 'hurt'
      scene.tweens.add({ targets: leftArm, angle: up ? 150 : droop ? 32 : 18, duration: 200, ease: 'Back.easeOut' })
      scene.tweens.add({ targets: rightArm, angle: up ? -150 : droop ? -32 : -18, duration: 200, ease: 'Back.easeOut' })
    },
    startIdle() {
      actor.stopIdle()
      actor.idleTweens.push(
        scene.tweens.add({
          targets: root,
          scaleY: 1.03,
          duration: 900,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        }),
      )
      actor.blinkEvent = scene.time.addEvent({
        delay: 1600,
        loop: true,
        callback: () => {
          if (!blink.active || !blink.visible) return
          scene.tweens.add({ targets: blink, scaleY: 1, duration: 60, yoyo: true, hold: 40 })
        },
      })
      if (traits.tells.includes('thirdEye') && third.list.length) {
        actor.idleTweens.push(
          scene.tweens.add({
            targets: third,
            scaleY: 0.15,
            duration: 90,
            yoyo: true,
            hold: 40,
            repeat: -1,
            repeatDelay: 1400,
          }),
        )
      }
    },
    stopIdle() {
      actor.idleTweens.forEach((tween) => tween?.stop?.())
      actor.idleTweens = []
      if (actor.blinkEvent) {
        actor.blinkEvent.remove(false)
        actor.blinkEvent = null
      }
      scene.tweens.killTweensOf([root, blink, third, alien])
      root.setScale(1, 1)
      blink.setScale(1, 0.05)
    },
    revealAlien() {
      leftArm.setAlpha(0)
      rightArm.setAlpha(0)
      alien.setVisible(true)
      alien.setScale(0.2)
      scene.tweens.add({
        targets: alien,
        scale: 1.12,
        duration: 220,
        ease: 'Back.easeOut',
        onComplete: () => {
          if (alien.scene) scene.tweens.add({ targets: alien, scale: 1, duration: 80 })
        },
      })
      for (const face of Object.values(moods)) face.setVisible(false)
      blink.setVisible(false)
      torso.setAlpha(0)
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

function makeFlatBadge(scene, name, scale) {
  const label = scene.add
    .text(0, 1, name, {
      fontFamily: 'Fredoka, Trebuchet MS, Verdana, sans-serif',
      fontSize: `${Math.max(15, Math.round(20 * scale))}px`,
      color: '#243056',
      fontStyle: '700',
    })
    .setOrigin(0.5)
  const w = Math.max(96 * scale, label.width + 28)
  const h = 34 * scale
  const bg = scene.add.graphics()
  bg.fillStyle(0xfff6e4, 1)
  bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12)
  return scene.add.container(0, 0, [bg, label])
}
