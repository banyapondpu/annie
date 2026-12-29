// Texture loads shared across scenes. One request per plate, even if scenes overlap.

import { UI } from './logic.js'
import { assetGroups, assetsForState, criticalAssets } from './plates.js'
import { H, W, inkText } from './ui.js'

const inflight = new Map()
let textures = null
let backgroundStarted = false

function loadOne(scene, asset) {
  if (scene?.textures) textures = scene.textures
  if (!asset || !textures) return Promise.resolve()
  if (textures.exists(asset.key)) return Promise.resolve()
  if (inflight.has(asset.key)) return inflight.get(asset.key)
  const pending = new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      if (!textures.exists(asset.key)) textures.addImage(asset.key, image)
      inflight.delete(asset.key)
      resolve()
    }
    image.onerror = () => {
      inflight.delete(asset.key)
      reject(new Error(asset.key))
    }
    image.src = asset.url
  })
  inflight.set(asset.key, pending)
  return pending
}

export function texturesReady(scene, assets) {
  return assets.every((asset) => scene.textures.exists(asset.key))
}

export function ensureAssets(scene, assets) {
  if (scene?.textures) textures = scene.textures
  const missing = assets.filter((asset) => !textures?.exists(asset.key))
  if (!missing.length) return Promise.resolve()
  return (async () => {
    for (const asset of missing) await loadOne(scene, asset)
  })()
}

export function ensureCritical(scene) {
  return ensureAssets(scene, criticalAssets())
}

export function ensureStateAssets(scene, state) {
  return ensureAssets(scene, assetsForState(state))
}

export function startBackgroundLoads(scene) {
  if (backgroundStarted) return Promise.resolve()
  backgroundStarted = true
  if (scene?.textures) textures = scene.textures
  return (async () => {
    for (const group of assetGroups().slice(1)) {
      for (const asset of group.assets) {
        try {
          await loadOne(scene, asset)
        } catch {
          /* a later jump can retry a plate that failed in the background */
        }
      }
    }
  })()
}

export function showLanternWait(scene) {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false
  scene.add.rectangle(W / 2, H / 2, W, H, 0x0a0a0a).setDepth(5000)
  const lamp = scene.add.graphics().setDepth(5001)
  lamp.fillStyle(0xe0a045, 1)
  lamp.fillTriangle(W / 2, 520, W / 2 - 16, 558, W / 2 + 16, 558)
  lamp.fillStyle(0xf3f3f0, 1)
  lamp.fillRect(W / 2 - 26, 558, 52, 68)
  lamp.fillStyle(0x111111, 1)
  lamp.fillRect(W / 2 - 18, 570, 36, 44)
  inkText(scene, W / 2, 680, UI.loading.th, 36, {
    originX: 0.5, originY: 0, depth: 5002, color: '#f3f3f0', align: 'center', bold: true,
  })
  inkText(scene, W / 2, 736, UI.loading.en, 24, {
    originX: 0.5, originY: 0, depth: 5002, color: '#e0a045', align: 'center',
  })
  if (!reduced) scene.tweens.add({ targets: lamp, alpha: 0.55, duration: 700, yoyo: true, repeat: -1 })
}

export function whenReady(scene, assets, resume) {
  if (texturesReady(scene, assets)) return true
  showLanternWait(scene)
  ensureAssets(scene, assets).then(() => {
    if (scene.sys?.isActive()) resume()
  }).catch(() => {
    if (scene.sys?.isActive()) resume()
  })
  return false
}
