import { advanceZombie, drawZombie, recycle } from '../../modules/zombie/rendering/actor.js'
import { Vector3 } from 'three'
import { applyMotion } from '../animation/playerLayers.js'
import { equip } from './characterEquipment.js'
import { addShadow, castShadow } from './characterShadow.js'
import { group } from '../../art.js'
import { mountSkin, swapSkin } from '../model/characterSkin.js'
import { motionId } from '../configs/characterIds.js'
import { applyImpact } from '../animation/characterImpact.js'

export class CharacterRenderer {
  constructor(scene, a, second, library, initialSkin) {
    this.entity = a
    this.library = library
    this.behavior = motionId(a, second)
    this.request = 0
    this.root = group(scene)
    addShadow(this)
    this.pivot = group(this.root)
    mountSkin(this, initialSkin ?? this.behavior)
    this.grip = group(this.pivot)
    this.grip.name = 'weaponSocket'
    this.nodes = { ...this.bones, weaponSocket: this.grip }
  }
  setSkin(id) {
    return swapSkin(this, id)
  }
  barrel() {
    if (!this.muzzle) return
    const origin = this.muzzle.getWorldPosition(new Vector3())
    const direction = this.muzzle.getWorldDirection(new Vector3())
    return { origin, direction }
  }
  recycle(a) {
    recycle(this, a)
  }
  dispose() {
    this.disposed = true
    this.chain?.dispose()
    this.root.removeFromParent()
    this.shadow.material.dispose()
    this.cast.material.dispose()
    this.model.skeleton.dispose()
  }
  advance(t, distance) {
    if (this.entity.monster) return advanceZombie(this, t, distance)
    this.update(this.entity, t)
  }
  update(a, t) {
    this.model.userData.poseVersion = (this.model.userData.poseVersion ?? 0) + 1
    if (a.monster) return drawZombie(this, a, t, castShadow)
    applyMotion(this, a, t)
    equip(this, a)
    applyImpact(this, a)
    castShadow(this, a, Math.min(1, a.dead * 3.5))
  }
}
