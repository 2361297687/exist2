import { headings } from './strides.js'
import { weaponClips } from '../../weapon/registry.js'
export const playerSkins = { survivor: '幸存者', partner: '蓝衣同伴' }
export function playerModel(second = false) {
  return second ? 'partner' : 'survivor'
}

export const playerClips = [
  'Idle',
  'Hit',
  'Resist',
  ...headings.flatMap(([, walk, run]) => [walk, run]),
  ...weaponClips,
]
