import { behaviours } from '../zombies/registry.js'
import { headings } from './strides.js'
import { weapons } from './weapons.js'
export const infectedSkins = behaviours.map((b) => b.id)
export const skinNames = {
  survivor: '幸存者',
  partner: '蓝衣同伴',
  ...Object.fromEntries(behaviours.map((b) => [b.id, b.label])),
}
export const attackClip = Object.fromEntries(behaviours.map((b) => [b.attack, b.clip]))
export function motionId(a, second = false) {
  return a.monster ? a.style.id : second ? 'partner' : 'survivor'
}

// The same mount and equipment are used in the game and the animation lab.
export const clipWeapons = {
  PistolAim: 'Pistol',
  PistolReload: 'Pistol',
  RoundLoad: 'Revolver',
  RifleAim: 'Rifle',
  RifleReload: 'Rifle',
  ShellLoad: 'Shotgun',
  BatSwing: 'Bat',
  AxeSwing: 'Fire axe',
  SawIdle: 'Chainsaw',
  SawCut: 'Chainsaw',
}
// All configured weapon channels, including any future weapon-specific clips.
export const weaponClips = new Set(
  Object.values(weapons)
    .flatMap((w) => [w.clip, w.activeClip, w.reloadClip])
    .filter(Boolean),
)
export const playerClips = [
  'Idle',
  'Hit',
  'Resist',
  ...headings.flatMap(([, walk, run]) => [walk, run]),
  ...weaponClips,
]
