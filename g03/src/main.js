import Phaser from 'phaser'
import { BootScene } from './scenes/BootScene.js'
import { CardsScene } from './scenes/CardsScene.js'
import { EndScene } from './scenes/EndScene.js'
import { GalleryScene } from './scenes/GalleryScene.js'
import { PanelScene } from './scenes/PanelScene.js'
import { PlayScene } from './scenes/PlayScene.js'
import { TitleScene } from './scenes/TitleScene.js'
import { PANEL_IDS } from './logic.js'
import { initLiff } from './line/liff.ts'
import { registerGameWorker } from './sw-register.js'

if (location.pathname === '/g03') {
  location.replace(`/g03/${location.search}${location.hash}`)
}

async function boot() {
  registerGameWorker()
  initLiff()
  if (document.fonts?.load) {
    await Promise.race([
      Promise.all([
        document.fonts.load('400 32px "Noto Sans Thai"'),
        document.fonts.load('700 48px "Noto Sans Thai"'),
        document.fonts.load('800 64px "Noto Sans Thai"'),
        document.fonts.ready,
      ]),
      new Promise((resolve) => setTimeout(resolve, 4000)),
    ])
  }

  const params = new URLSearchParams(location.search)
  const panel = params.get('panel')
  const preview = params.get('playtest') === '1' && panel && PANEL_IDS.includes(panel)
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: 720,
    height: 1280,
    backgroundColor: '#0a0a0a',
    banner: false,
    disableContextMenu: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: 720,
      height: 1280,
    },
    scene: preview ? [PanelScene] : [BootScene, TitleScene, CardsScene, PlayScene, EndScene, GalleryScene],
  })

  if (params.has('shot') || params.has('playtest')) window.__GAME = game
}

boot()
