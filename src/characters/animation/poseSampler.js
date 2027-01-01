import { Group, Vector3 } from 'three'
import { bindBones } from '../model/humanoid.js'
import { applyMotion } from './animationLayers.js'
import { applyImpact } from './characterImpact.js'
import { aimWeapon } from './aim.js'
import { capture } from '../combat/targeting.js'
import { weapons } from '../configs/weapons.js'

// A single scratch hierarchy per simulation. Only snapshots escape the
// sampler. No mesh, canvas, renderer, skin or camera is needed.
export class PoseSampler {
  constructor(library) {
    this.library = library
    this.root = new Group()
    this.pivot = new Group()
    this.grip = new Group()
    this.muzzle = new Group()
    this.root.add(this.pivot)
    this.pivot.add(this.grip)
    this.grip.add(this.muzzle)
    Object.assign(this, bindBones(this.pivot, library.get('survivor').skeleton))
    this.nodes = { ...this.bones, weaponSocket: this.grip }
  }
  sample({ entity: a, behavior, game }) {
    this.behavior = behavior
    applyMotion(this, a, game.elapsed)
  }
  capture(controller) {
    this.sample(controller)
    const a = controller.entity
    applyImpact(this, a)
    a.rig = capture(this, a.rig)
  }
  barrel(controller) {
    const a = controller.entity
    const tip = weapons[a.weapon]?.tip
    if (!tip) return
    this.sample(controller)
    this.muzzle.position.fromArray(tip)
    aimWeapon(this, a)
    applyImpact(this, a)
    return {
      origin: this.muzzle.getWorldPosition(new Vector3()),
      direction: this.muzzle.getWorldDirection(new Vector3()),
    }
  }
}
