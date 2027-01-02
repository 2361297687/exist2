import { files, loader } from './weaponFiles.js'
import { loadWeaponModels } from '../src/modules/weapon/rendering/gear.js'
import { createShadows } from '../src/modules/character/rendering/shadow.js'
import { ZombieRenderer } from '../src/modules/zombie/rendering/ZombieRenderer.js'

// Only the texture painters need a canvas. Exercise the real drawing paths.
const ctx = new Proxy({}, { get: () => () => ctx })
globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
const { canvasMap, cloud, decal } = await import('../src/art.js')
const { lamps } = await import('../src/surfaces.js')
const { PlayerRenderer } = await import('../src/modules/player/rendering/PlayerRenderer.js')
const shadows = createShadows({ canvasMap, cloud, decal, lamps })
export function testShadows(options) {
  return createShadows({ canvasMap: () => null, cloud, decal, lamps, ...options })
}

delete globalThis.document
await loadWeaponModels(files, loader)

export function makeRenderer(scene, entity, library, options = {}) {
  const Renderer = entity.monster ? ZombieRenderer : PlayerRenderer
  return new Renderer(scene, entity, { library, shadows, ...options })
}
