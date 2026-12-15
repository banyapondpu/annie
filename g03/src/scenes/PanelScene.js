import Phaser from 'phaser'
import { panelUrl } from '../art.js'
import { H, W } from '../ui.js'

// Dev preview: ?playtest=1&panel=point
export class PanelScene extends Phaser.Scene {
  constructor() {
    super('panel')
  }

  preload() {
    const id = new URLSearchParams(location.search).get('panel') || 'title'
    this.load.image('preview', panelUrl(id))
  }

  create() {
    const id = new URLSearchParams(location.search).get('panel') || 'title'
    this.add.rectangle(W / 2, H / 2, W, H, 0x1a120e)
    const art = this.add.image(W / 2, H / 2, 'preview')
    art.setScale(Math.min(680 / art.width, 1100 / art.height))
    window.__G03 = {
      scene: 'panel',
      panel: id,
      objectivePoint: () => ({ x: W / 2, y: H / 2, kind: 'panel' }),
      busy: () => false,
      beatId: () => id,
    }
  }
}
