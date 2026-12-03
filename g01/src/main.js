import '@fontsource/fredoka/latin-500.css'
import '@fontsource/fredoka/latin-700.css'
import Phaser from 'phaser'
import { TitleScene } from './scenes/TitleScene.js'
import { PlayScene } from './scenes/PlayScene.js'
import { OverScene } from './scenes/OverScene.js'

async function boot() {
  if (document.fonts?.load) {
    await Promise.all([
      document.fonts.load('500 16px Fredoka'),
      document.fonts.load('700 32px Fredoka'),
      document.fonts.ready,
    ])
  }

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: 720,
    height: 1280,
    backgroundColor: '#8FD3FF',
    banner: false,
    disableContextMenu: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: 720,
      height: 1280,
    },
    scene: [TitleScene, PlayScene, OverScene],
  })

  if (new URLSearchParams(location.search).has('shot')) window.__GAME = game
}

boot()
