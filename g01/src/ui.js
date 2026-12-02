export const FONT = 'Fredoka, Trebuchet MS, Verdana, sans-serif'

export const COL = {
  ink: 0x2a2340,
  inkCss: '#2A2340',
  red: 0xff2e2e,
  redCss: '#FF2E2E',
  green: 0x22c55e,
  greenCss: '#22C55E',
  cream: 0xfff6e4,
  creamCss: '#FFF6E4',
  navy: 0x243056,
  navyCss: '#243056',
  gold: 0xffb703,
  plate: 0xf6e7cf,
  mutedCss: '#8A7E6A',
  wood: 0xe7a23a,
  white: 0xffffff,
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
      lineSpacing: extra.lineSpacing ?? 0,
    })
    .setOrigin(extra.originX ?? 0.5, extra.originY ?? 0.5)
  if (extra.stroke) obj.setStroke(extra.stroke, extra.strokeWidth ?? 6)
  return obj
}
