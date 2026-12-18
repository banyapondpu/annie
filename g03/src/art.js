// Original ink plates. Each URL is a static literal so the bundler can see it.

export const DRAW = {
  title: 'title.webp',
  stretcher: 'stretcher.webp',
  painted: 'painted.webp',
  hide: 'hide.webp',
  corpse: 'corpse.webp',
  clap: 'clap.webp',
  tiger: 'tiger.webp',
  play: 'play.webp',
  stare: 'stare.webp',
  point: 'point.webp',
  crouch: 'crouch.webp',
  blackout: 'blackout.webp',
  tigerDead: 'tigerDead.webp',
  merit: 'merit.webp',
}

const plates = {
  title: new URL('./assets/panels/title.webp', import.meta.url),
  stretcher: new URL('./assets/panels/stretcher.webp', import.meta.url),
  painted: new URL('./assets/panels/painted.webp', import.meta.url),
  hide: new URL('./assets/panels/hide.webp', import.meta.url),
  corpse: new URL('./assets/panels/corpse.webp', import.meta.url),
  clap: new URL('./assets/panels/clap.webp', import.meta.url),
  tiger: new URL('./assets/panels/tiger.webp', import.meta.url),
  play: new URL('./assets/panels/play.webp', import.meta.url),
  stare: new URL('./assets/panels/stare.webp', import.meta.url),
  point: new URL('./assets/panels/point.webp', import.meta.url),
  crouch: new URL('./assets/panels/crouch.webp', import.meta.url),
  blackout: new URL('./assets/panels/blackout.webp', import.meta.url),
  tigerDead: new URL('./assets/panels/tigerDead.webp', import.meta.url),
  merit: new URL('./assets/panels/merit.webp', import.meta.url),
}

export function panelFile(id) {
  return plates[id]
}

export function panelUrl(id) {
  return plates[id].href
}

export const SPRITE_URLS = {
  niwat: new URL('./assets/sprites/niwat.webp', import.meta.url).href,
  'niwat-walk-0': new URL('./assets/sprites/niwat-walk-0.webp', import.meta.url).href,
  'niwat-walk-1': new URL('./assets/sprites/niwat-walk-1.webp', import.meta.url).href,
  'niwat-walk-2': new URL('./assets/sprites/niwat-walk-2.webp', import.meta.url).href,
  'niwat-walk-3': new URL('./assets/sprites/niwat-walk-3.webp', import.meta.url).href,
  niwatRifle: new URL('./assets/sprites/niwatRifle.webp', import.meta.url).href,
  'niwatRifle-walk-0': new URL('./assets/sprites/niwatRifle-walk-0.webp', import.meta.url).href,
  'niwatRifle-walk-1': new URL('./assets/sprites/niwatRifle-walk-1.webp', import.meta.url).href,
  'niwatRifle-walk-2': new URL('./assets/sprites/niwatRifle-walk-2.webp', import.meta.url).href,
  'niwatRifle-walk-3': new URL('./assets/sprites/niwatRifle-walk-3.webp', import.meta.url).href,
  boss: new URL('./assets/sprites/boss.webp', import.meta.url).href,
  headman: new URL('./assets/sprites/headman.webp', import.meta.url).href,
  hunter: new URL('./assets/sprites/hunter.webp', import.meta.url).href,
  doctor: new URL('./assets/sprites/doctor.webp', import.meta.url).href,
  villager: new URL('./assets/sprites/villager.webp', import.meta.url).href,
  assistant: new URL('./assets/sprites/villager.webp', import.meta.url).href,
  corpseBound: new URL('./assets/sprites/corpseBound.webp', import.meta.url).href,
  corpseClap: new URL('./assets/sprites/corpseClap.webp', import.meta.url).href,
  corpsePoint: new URL('./assets/sprites/corpsePoint.webp', import.meta.url).href,
  tigerCrouch: new URL('./assets/sprites/tigerCrouch.webp', import.meta.url).href,
  tigerDead: new URL('./assets/sprites/tigerDead.webp', import.meta.url).href,
}

export const BACKGROUND_URLS = {
  entrance: new URL('./assets/backgrounds/entrance.webp', import.meta.url).href,
  house: new URL('./assets/backgrounds/house.webp', import.meta.url).href,
  yard: new URL('./assets/backgrounds/yard.webp', import.meta.url).href,
  path: new URL('./assets/backgrounds/path.webp', import.meta.url).href,
  bait: new URL('./assets/backgrounds/bait.webp', import.meta.url).href,
  'bait-high': new URL('./assets/backgrounds/hide.webp', import.meta.url).href,
  porch: new URL('./assets/backgrounds/porch.webp', import.meta.url).href,
}

export function backgroundKey(location, high) {
  if (location === 'bait' && high) return 'bait-high'
  return location
}

export function queuePlates(load, textures) {
  const add = (key, src) => {
    if (!textures.exists(key)) load.image(key, src)
  }
  for (const [id, src] of Object.entries(SPRITE_URLS)) add(`sp-${id}`, src)
  for (const [id, src] of Object.entries(BACKGROUND_URLS)) add(`bg-${id}`, src)
  for (const id of Object.keys(DRAW)) add(`comic-${id}`, panelUrl(id))
}
