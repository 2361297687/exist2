import { HumanoidAssets } from '../../modules/character/assets.js'
import { requiredClips } from '../../modules/zombie/registry.js'
import { playerClips, weaponClips } from '../../modules/player/configs/models.js'

// The host combines model contracts. Neither loader nor rig needs a role registry.
export class CharacterAssets extends HumanoidAssets {
  constructor(files, loader) {
    super(files, (id) => ({ required: requiredClips(id) ?? playerClips, weaponClips }), loader)
  }
}
