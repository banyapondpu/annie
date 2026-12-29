// Chapter plate groups derived from the story data. Shared art stays in the first group that needs it.

import { BACKGROUND_URLS, SPRITE_URLS, panelUrl } from './art.js'
import {
  BEATS,
  CHAPTERS,
  HOTSPOTS,
  PANEL_IDS,
  baitHigh,
  beatIndex,
  corpsePose,
  isVisible,
} from './logic.js'

const WALK = ['walk-0', 'walk-1', 'walk-2', 'walk-3']

function panelAsset(id) {
  if (!PANEL_IDS.includes(id)) return null
  return { key: `comic-${id}`, url: panelUrl(id), file: `${id}.webp` }
}

function backgroundAsset(id) {
  const url = BACKGROUND_URLS[id]
  if (!url) return null
  const file = id === 'bait-high' ? 'hide.webp' : `${id}.webp`
  return { key: `bg-${id}`, url, file }
}

function spriteAsset(id) {
  const url = SPRITE_URLS[id]
  if (!url) return null
  const file = id === 'assistant' ? 'villager.webp' : `${id}.webp`
  return { key: `sp-${id}`, url, file }
}

function spriteIdFor(spot, state) {
  if (spot.sprite === 'corpse') {
    const pose = corpsePose(state)
    if (pose === 'clap') return 'corpseClap'
    if (pose === 'point') return 'corpsePoint'
    return 'corpseBound'
  }
  if (spot.id === 'party' || spot.sprite === 'assistant') return 'villager'
  if (spot.sprite) return spot.sprite
  if (spot.actor === 'boss') return 'boss'
  if (spot.actor === 'headman') return 'headman'
  if (spot.actor === 'hunter') return 'hunter'
  if (spot.actor === 'doctor') return 'doctor'
  if (spot.actor) return 'villager'
  return null
}

function addAsset(list, asset) {
  if (!asset || list.some((item) => item.key === asset.key)) return
  list.push(asset)
}

export function assetsNeededForChapter(chapterId) {
  const assets = []
  const beats = BEATS.filter((beat) => beat.chapter === chapterId)
  for (const beat of beats) {
    for (const page of beat.pages || []) addAsset(assets, panelAsset(page.art))
    addAsset(assets, backgroundAsset(beat.location))
    const index = beatIndex(beat.id)
    const state = { beat: index, location: beat.location, done: false }
    if (beat.location === 'bait' && baitHigh(state)) addAsset(assets, backgroundAsset('bait-high'))
    const rifle = beat.location === 'path' || beat.location === 'bait'
    const stem = rifle ? 'niwatRifle' : 'niwat'
    addAsset(assets, spriteAsset(stem))
    for (const frame of WALK) addAsset(assets, spriteAsset(`${stem}-${frame}`))
    for (const spot of HOTSPOTS) {
      if (spot.location !== beat.location || !isVisible(spot, state)) continue
      addAsset(assets, spriteAsset(spriteIdFor(spot, state)))
    }
  }
  return assets
}

export function assetGroups() {
  const chapters = Object.keys(CHAPTERS)
  const claimed = new Set()
  const take = (assets) => {
    const group = []
    for (const asset of assets) {
      if (claimed.has(asset.key)) continue
      claimed.add(asset.key)
      group.push(asset)
    }
    return group
  }
  const first = chapters[0]
  const critical = take([panelAsset('title'), ...assetsNeededForChapter(first)])
  const groups = [{ id: 'critical', chapter: first, assets: critical }]
  for (const chapter of chapters.slice(1)) {
    groups.push({ id: chapter, chapter, assets: take(assetsNeededForChapter(chapter)) })
  }
  return groups
}

export function criticalAssets() {
  return assetGroups()[0].assets
}

export function criticalAssetFiles() {
  return [...new Set(criticalAssets().map((asset) => asset.file))]
}

export function assetsForState(state) {
  if (!state || state.done) return assetsNeededForChapter('merit')
  const beat = BEATS[Math.min(Math.max(0, state.beat | 0), BEATS.length - 1)]
  return assetsNeededForChapter(beat?.chapter || Object.keys(CHAPTERS)[0])
}

export function referencedPlates() {
  const keys = new Set()
  for (const id of PANEL_IDS) keys.add(`comic-${id}`)
  for (const beat of BEATS) {
    keys.add(`bg-${beat.location}`)
    if (beat.location === 'bait' && baitHigh({ beat: beatIndex(beat.id), location: 'bait' })) keys.add('bg-bait-high')
    for (const page of beat.pages || []) keys.add(`comic-${page.art}`)
  }
  for (const chapter of Object.keys(CHAPTERS)) {
    for (const asset of assetsNeededForChapter(chapter)) {
      if (asset.key.startsWith('sp-')) keys.add(asset.key)
    }
  }
  return [...keys]
}
