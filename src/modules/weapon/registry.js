import { validate } from './core/validation.js'
import smg from './types/smg/config.js'
import shotgun from './types/shotgun/config.js'
import revolver from './types/revolver/config.js'
import chainsaw from './types/chainsaw/config.js'
import bat from './types/bat/config.js'
import pistol from './types/pistol/config.js'
import rifle from './types/rifle/config.js'
import fireAxe from './types/fireAxe/config.js'
import carbine from './types/carbine/config.js'
import lmg from './types/lmg/config.js'

const catalog = [smg, shotgun, revolver, chainsaw, bat, pistol, rifle, fireAxe, carbine, lmg]
function freeze(value) {
  if (value && typeof value === 'object') {
    for (const item of Object.values(value)) freeze(item)
    Object.freeze(value)
  }
  return value
}
export const weapons = Object.create(null)
for (const spec of catalog) {
  validate(spec)
  if (weapons[spec.id]) throw new Error('重复武器编号 ' + spec.id)
  weapons[spec.id] = freeze(spec)
}
Object.freeze(weapons)
export const shotRange = Math.max(...catalog.map((w) => w.range ?? 0))

// Multiple models can use the same motion. A preferred prop represents
// each shared clip in the animation lab and in the baking script.
export const clipWeapons = Object.create(null)
for (const w of catalog) {
  for (const name of [w.clip, w.activeClip, w.reloadClip]) {
    if (name && (!clipWeapons[name] || w.preview)) clipWeapons[name] = w.id
  }
}
Object.freeze(clipWeapons)
export const weaponClips = new Set(Object.keys(clipWeapons))
