import { weaponClips } from './modules/weapon/registry.js'
import { HumanoidAssets } from './modules/character/assets.js'
import { playerClips, playerSkins } from './modules/player/configs/models.js'
import { requiredClips, zombieSkins } from './modules/zombie/registry.js'

// Only the game and model viewer combine the two model catalogs.
for (const id of Object.keys(zombieSkins)) {
  if (Object.hasOwn(playerSkins, id)) throw new Error('角色模型编号重复 ' + id)
}
export const skinNames = { ...playerSkins, ...zombieSkins }

function contract(id) {
  if (Object.hasOwn(playerSkins, id)) return { required: playerClips, weaponClips }
  const required = requiredClips(id)
  if (!required) throw new RangeError('未注册的角色模型 ' + id)
  return { required, weaponClips: new Set() }
}

export class CharacterAssets extends HumanoidAssets {
  constructor(files, loader) {
    super(files, contract, loader)
  }
}
