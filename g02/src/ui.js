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

export function hitRect(scene, x, y, w, h) {
  return scene.add.rectangle(x, y, w, h, 0xffffff, 0.001).setInteractive({ useHandCursor: true })
}
