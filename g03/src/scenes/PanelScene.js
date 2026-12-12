import Phaser from 'phaser'
import { DRAW } from '../art.js'
import { H, W } from '../ui.js'

// Dev preview: ?playtest=1&panel=point
export class PanelScene extends Phaser.Scene {
  constructor() {
    super('panel')
  }

  create() {
    const id = new URLSearchParams(location.search).get('panel') || 'title'
    this.add.rectangle(W / 2, H / 2, W, H, 0x1a120e)
    const canvas = document.createElement('canvas')
    canvas.width = 680
    canvas.height = 1040
    const draw = DRAW[id] || DRAW.title
    draw(canvas.getContext('2d'), 680, 1040)
    if (this.textures.exists('preview')) this.textures.remove('preview')
    this.textures.addCanvas('preview', canvas)
    this.add.image(W / 2, H / 2, 'preview').setDisplaySize(680, 1040)
    window.__G03 = {
      scene: 'panel',
      panel: id,
      objectivePoint: () => ({ x: W / 2, y: H / 2, kind: 'panel' }),
      busy: () => false,
      beatId: () => id,
    }
  }
}
