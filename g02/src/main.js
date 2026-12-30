import '@fontsource/noto-sans-thai/400.css'
import '@fontsource/noto-sans-thai/500.css'
import '@fontsource/noto-sans-thai/700.css'
import '@fontsource/noto-sans-thai/800.css'
import Phaser from 'phaser'
import { createAudio } from './audio.js'
import { prefersReducedMotion, readLang } from './logic.js'
import { OverScene } from './scenes/OverScene.js'
import { PlayScene } from './scenes/PlayScene.js'
import { TitleScene } from './scenes/TitleScene.js'

async function boot() {
  if (document.fonts?.load) {
    await Promise.race([
      Promise.all([
        document.fonts.load('500 16px "Noto Sans Thai"'),
        document.fonts.load('700 32px "Noto Sans Thai"'),
        document.fonts.load('800 64px "Noto Sans Thai"'),
        document.fonts.ready,
      ]),
      new Promise((resolve) => setTimeout(resolve, 4000)),
    ])
  }

  window.__G02 = window.__G02 || {}

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game',
    width: 720,
    height: 1280,
    backgroundColor: '#F7C9A8',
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

  game.registry.set('audio', createAudio())
  game.registry.set('lang', readLang())
  game.registry.set('reducedMotion', prefersReducedMotion())

  const syncVisibility = () => {
    const audio = game.registry.get('audio')
    if (document.hidden) {
      game.loop.sleep()
      audio?.suspend()
    } else {
      game.loop.wake()
      audio?.resume()
    }
  }
  document.addEventListener('visibilitychange', syncVisibility)

  const params = new URLSearchParams(location.search)
  window.__GAME = game
  window.__G02 = {
    ...(window.__G02 || {}),
    game,
    scene: window.__G02?.scene || (() => game.scene.getScenes(true)[0]?.scene.key),
    play: () => game.scene.getScene('play'),
  }
}

boot()
