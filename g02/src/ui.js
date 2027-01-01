export const FONT = '"Noto Sans Thai", sans-serif'

export const COL = {
  ink: 0x3a2a28,
  inkCss: '#3A2A28',
  cream: 0xfff6e4,
  creamCss: '#FFF6E4',
  mango: 0xf6c445,
  mangoCss: '#C98412',
  canal: 0x3d6b8c,
  canalCss: '#3D6B8C',
  leaf: 0x7bc47f,
  leafCss: '#3E8A4A',
  blush: 0xf4a3b5,
  blushCss: '#C45B78',
  wood: 0xc9844a,
  white: 0xffffff,
  mutedCss: '#7A655C',
  shadow: 0x2a1c18,
}

export function text(scene, x, y, str, size, color, extra = {}) {
  const obj = scene.add
    .text(x, y, str, {
      fontFamily: FONT,
      fontSize: `${size}px`,
      color,
      align: extra.align || 'center',
      fontStyle: extra.weight || '700',
      wordWrap: extra.wrap ? { width: extra.wrap, useAdvancedWrap: true } : undefined,
      lineSpacing: extra.lineSpacing ?? 4,
    })
    .setOrigin(extra.originX ?? 0.5, extra.originY ?? 0.5)
  if (extra.stroke) obj.setStroke(extra.stroke, extra.strokeWidth ?? 6)
  return obj
}

function channel(value) {
  const c = value / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

export function relativeLuminance(hex) {
  const n = typeof hex === 'string' ? Number.parseInt(hex.replace('#', ''), 16) : hex
  const r = channel((n >> 16) & 255)
  const g = channel((n >> 8) & 255)
  const b = channel(n & 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrastRatio(fg, bg) {
  const a = relativeLuminance(fg)
  const b = relativeLuminance(bg)
  const lighter = Math.max(a, b)
  const darker = Math.min(a, b)
  return (lighter + 0.05) / (darker + 0.05)
}

export function touchMin(scene) {
  const canvas = scene.game?.canvas
  const rect = canvas?.getBoundingClientRect?.()
  const gameW = scene.scale?.gameSize?.width || 720
  const scale = rect?.width ? rect.width / gameW : 1
  return Math.max(48, Math.ceil(48 / Math.max(scale, 0.01)))
}

function paintPill(g, w, h, fill) {
  const r = h / 2
  g.clear()
  g.fillStyle(COL.shadow, 0.28)
  g.fillRoundedRect(-w / 2, -h / 2 + 6, w, h, r)
  g.fillStyle(COL.ink, 1)
  g.fillRoundedRect(-w / 2 - 3, -h / 2 - 3, w + 6, h + 6, r + 3)
  g.fillStyle(fill, 1)
  g.fillRoundedRect(-w / 2, -h / 2, w, h, r)
}

export function makeButton(scene, x, y, w, h, label, onClick, opts = {}) {
  const min = touchMin(scene)
  const width = Math.max(w, min)
  const height = Math.max(h, min)
  const kind = opts.kind || 'secondary'
  const fill = opts.fill ?? (kind === 'primary' ? COL.mango : COL.cream)
  const reduced = opts.reduced ?? !!scene.registry?.get('reducedMotion')
  const root = scene.add.container(x, y).setDepth(opts.depth ?? 20)
  const bg = scene.add.graphics()
  paintPill(bg, width, height, fill)
  const caption = text(scene, 0, 0, label || '', opts.size || 28, COL.inkCss, { wrap: width - 28 })
  if (!label) caption.setVisible(false)
  const hit = scene.add.rectangle(0, 0, width, height, 0xffffff, 0.001).setInteractive({ useHandCursor: true })
  root.add([bg, caption, hit])

  let armed = false
  let locked = false
  let currentFill = fill

  const contains = (pointer) => {
    const bounds = hit.getBounds()
    return bounds.contains(pointer.x, pointer.y)
  }

  const setPressed = (pressed) => {
    if (reduced) {
      root.setScale(1)
      root.y = y
      return
    }
    root.setScale(pressed ? 0.96 : 1)
    root.y = pressed ? y + 3 : y
  }

  const feedback = () => {
    const audio = scene.registry?.get('audio')
    audio?.resume?.()
    audio?.tap?.()
    if (reduced) return
    try {
      navigator.vibrate?.(12)
    } catch {
      /* optional */
    }
  }

  const release = (pointer) => {
    if (!armed) return
    const inside = pointer ? contains(pointer) : false
    armed = false
    setPressed(false)
    scene.input.off('pointerup', release)
    if (!inside || locked || opts.enabled?.() === false) return
    locked = true
    feedback()
    onClick?.(pointer)
    scene.time.delayedCall(opts.lockMs ?? 280, () => {
      locked = false
    })
  }

  hit.on('pointerdown', (pointer) => {
    pointer.event?.stopPropagation?.()
    if (locked || opts.enabled?.() === false) return
    armed = true
    setPressed(true)
    scene.input.on('pointerup', release)
  })

  scene.events.once('shutdown', () => {
    scene.input.off('pointerup', release)
  })

  return {
    root,
    hit,
    caption,
    width,
    height,
    contains,
    setLabel(value) {
      caption.setText(value)
      caption.setVisible(!!value)
    },
    setFill(next) {
      currentFill = next
      paintPill(bg, width, height, currentFill)
    },
    destroy() {
      scene.input.off('pointerup', release)
      root.destroy(true)
    },
  }
}

export function makeMuteButton(scene, x, y, onToggle, opts = {}) {
  const button = makeButton(scene, x, y, opts.size || 72, opts.size || 72, '', onToggle, {
    ...opts,
    kind: 'secondary',
  })
  const icon = scene.add.graphics()
  button.root.addAt(icon, 1)
  button.icon = icon
  button.drawIcon = (muted) => {
    const g = icon
    g.clear()
    g.fillStyle(COL.ink, 1)
    g.fillRoundedRect(-16, -6, 8, 12, 2)
    g.fillTriangle(-10, -8, -10, 8, 6, 14)
    g.fillTriangle(-10, -8, 6, 14, 6, -14)
    g.lineStyle(3, COL.ink, 1)
    if (muted) {
      g.beginPath()
      g.moveTo(12, -10)
      g.lineTo(24, 10)
      g.moveTo(24, -10)
      g.lineTo(12, 10)
      g.strokePath()
    } else {
      g.beginPath()
      g.arc(10, 0, 8, -0.8, 0.8, false)
      g.strokePath()
      g.beginPath()
      g.arc(10, 0, 14, -0.7, 0.7, false)
      g.strokePath()
    }
  }
  return button
}
