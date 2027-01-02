import { Group, Vector3 } from 'three'
import { BaseRenderer } from '../../character/rendering/BaseRenderer.js'
import { playerModel } from '../configs/models.js'
import { applyMotion } from '../animation/playerLayers.js'
import { applyImpact } from '../animation/characterImpact.js'
import { equip } from '../../weapon/rendering/WeaponRenderer.js'
import { aimWeapon } from '../animation/aim.js'

export class PlayerRenderer extends BaseRenderer {
  constructor(scene, player, options) {
    super(scene, player, options, playerModel(options.second), playerModel())
    this.grip = new Group()
    this.pivot.add(this.grip)
    this.grip.name = 'weaponSocket'
    this.nodes = { ...this.bones, weaponSocket: this.grip }
  }

  barrel() {
    if (!this.muzzle) return
    const origin = this.muzzle.getWorldPosition(new Vector3())
    const direction = this.muzzle.getWorldDirection(new Vector3())
    return { origin, direction }
  }

  advance(time) {
    this.update(this.entity, time)
  }

  draw(player, time) {
    applyMotion(this, player, time)
    equip(this, player)
    aimWeapon(this, player)
    applyImpact(this, player)
    this.shadows.castShadow(this, player, Math.min(1, player.dead * 3.5))
  }

  dispose() {
    this.chain?.dispose()
    super.dispose()
  }
}
