import { ACTORS, TYPE_CPS, UI, graphemes, t, typeSlice } from './logic.js'

export { TYPE_CPS, graphemes, typeSlice }

export const W = 720
export const H = 1280
export const GROUND = 1160
export const INK = '#111111'
export const PAPER = 0xf3f3f0
export const INK_N = 0x111111
export const FONT = "'Noto Sans Thai', sans-serif"

export function inkText(scene, x, y, content, size, extra = {}) {
  const text = scene.add.text(x, y, content, {
    fontFamily: FONT,
    fontSize: `${size}px`,
    color: extra.color || INK,
    fontStyle: extra.bold ? 'bold' : 'normal',
    align: extra.align || 'left',
    wordWrap: extra.wrap ? { width: extra.wrap, useAdvancedWrap: true } : undefined,
    lineSpacing: extra.leading ?? 7,
  })
  text.setOrigin(extra.originX ?? 0, extra.originY ?? 0)
  text.setScrollFactor(extra.scroll ?? 0)
  text.setDepth(extra.depth ?? 0)
  return text
}

export function paperButton(scene, x, y, w, h, label, onClick, depth = 2100) {
  const rect = scene.add.rectangle(x, y, w, h, PAPER)
    .setStrokeStyle(4, INK_N)
    .setScrollFactor(0)
    .setDepth(depth)
    .setInteractive({ useHandCursor: true })
  const text = inkText(scene, x, y, label, h > 70 ? 30 : 24, {
    originX: 0.5,
    originY: 0.5,
    depth: depth + 1,
    bold: true,
    align: 'center',
  })
  rect.on('pointerdown', (pointer) => {
    pointer.event?.preventDefault?.()
    onClick()
  })
  return {
    rect,
    text,
    setLabel(value) {
      text.setText(value)
    },
    setFill(color) {
      rect.setFillStyle(color)
    },
    setInk(color) {
      text.setColor(color)
    },
    destroy() {
      rect.destroy()
      text.destroy()
    },
  }
}

export function addLangSound(scene, opts = {}) {
  const depth = opts.depth ?? 2600
  const state = () => scene.registry.get('state')
  const langOf = () => state().lang
  const th = paperButton(scene, 548, 46, 78, 58, 'TH', () => opts.onLang?.('th'), depth)
  const en = paperButton(scene, 638, 46, 78, 58, 'EN', () => opts.onLang?.('en'), depth)
  const sound = paperButton(scene, 78, 46, 112, 58, '', () => opts.onSound?.(), depth)
  const haptics = paperButton(scene, 198, 46, 112, 58, '', () => opts.onHaptics?.(), depth)
  const menu = opts.onMenu
    ? paperButton(scene, 318, 46, 108, 58, '', () => opts.onMenu(), depth)
    : null

  function paint() {
    const lang = langOf()
    const current = state()
    th.setFill(lang === 'th' ? 0xf0d7a2 : PAPER)
    en.setFill(lang === 'en' ? 0xf0d7a2 : PAPER)
    sound.setLabel(current.mute ? UI.soundOff[lang] : UI.soundOn[lang])
    haptics.setLabel(current.haptics === false ? UI.hapticsOff[lang] : UI.hapticsOn[lang])
    haptics.setFill(current.haptics === false ? PAPER : 0xf0d7a2)
    menu?.setLabel(UI.menu[lang])
  }

  paint()
  return { paint, th, en, sound, haptics, menu }
}

export function speakerName(id, lang) {
  return (ACTORS[id] || ACTORS.narrator)[lang]
}

export function line(pair, lang) {
  return t(pair, lang)
}

export function typedInk(full, count) {
  return typeSlice(full, count)
}
