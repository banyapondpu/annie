import '@fontsource/fredoka/latin-500.css'
import '@fontsource/fredoka/latin-700.css'
import Phaser from 'phaser'
import { TitleScene } from './scenes/TitleScene.js'
import { PlayScene } from './scenes/PlayScene.js'
import { OverScene } from './scenes/OverScene.js'
import { CollectionScene } from './scenes/CollectionScene.js'

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  window.__INSTALL_EVENT = event
})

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
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width: 720,
      height: 1280,
    },
    scene: [TitleScene, PlayScene, OverScene, CollectionScene],
  })

  const canvas = game.canvas
  if (canvas) {
    canvas.style.touchAction = 'none'
    canvas.style.userSelect = 'none'
    canvas.style.webkitUserSelect = 'none'
    canvas.style.webkitTouchCallout = 'none'
  }
  document.getElementById('boot')?.remove()

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) game.loop.sleep()
    else game.loop.wake()
  })

  if (import.meta.env.DEV) {
    let stamp = performance.now()
    let frames = 0
    let time = 0
    game.events.on('poststep', () => {
      const now = performance.now()
      time += now - stamp
      stamp = now
      frames += 1
      if (time < 2000) return
      console.info(`[g01] ${Math.round((frames * 1000) / time)} fps, ${(time / frames).toFixed(1)} ms/frame`)
      frames = 0
      time = 0
    })
  }

  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {})
  }

  if (new URLSearchParams(location.search).has('shot')) window.__GAME = game
}

boot()
