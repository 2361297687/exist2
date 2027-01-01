import { MathUtils, Vector3 } from 'three'
import { applyMotion } from './characterAnimation.js'
import { equip } from './characterEquipment.js'
import { addShadow, castShadow } from './characterShadow.js'
import { CharacterBody } from './characterBody.js'
import { drawRagdoll } from './ragdoll.js'
import { capture } from './targeting.js'
import { group } from './art.js'
import { mountSkin, swapSkin } from './characterSkin.js'
import { motionId } from './characterIds.js'
import { applyImpact } from './characterImpact.js'

export class CharacterController extends CharacterBody {
  constructor(scene, a, second, library, initialSkin) {
    super(a)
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
  dispose() {
    this.disposed = true
    this.chain?.dispose()
    this.root.removeFromParent()
    this.shadow.material.dispose()
    this.cast.material.dispose()
    this.model.skeleton.dispose()
  }
  advance(t, distance) {
    const a = this.entity
    const distant = !!(
      a.monster &&
      distance > 5.5 &&
      a.hp > 0 &&
      !a.action &&
      !a.interrupted &&
      !a.impact &&
      !a.stumble &&
      !a.roar &&
      !a.tackleHit
    )
    this.model.geometry = this.geometry(distant)
    this.distant = distant
    if (distant && a.rig && t < this.nextPose) {
      // Game.move translates the live contact capsules on every simulation tick.
      this.root.position.set(a.x, 0, a.z)
      this.root.updateMatrixWorld(true)
      return
    }
    this.nextPose = distant ? t + 1 / (distance > 12 ? 12 : 24) : 0
    this.update(a, t)
  }
  update(a, t) {
    this.model.userData.poseVersion = (this.model.userData.poseVersion ?? 0) + 1
    const impact = a.impact
    if (impact?.lethal) {
      if (this.lastHit !== impact) {
        if (!a.rig) {
          // A distant enemy may cross into view only after it was hit.
          this.update({ ...a, x: impact.x, z: impact.z, impact: null, dead: 0 }, t)
          a.rig = capture(this)
        }
        this.lastHit = impact
        this.ragdoll = this.knockDown(impact)
      }
      this.ragdoll.advance(a.dead)
      drawRagdoll(this, a, this.ragdoll)
      // Fade the standing silhouette with the shoulders, including when
      // a hard hit brings the body to the ground in just a few frames.
      const height = this.ragdoll.targets.collar.y
      castShadow(this, a, MathUtils.clamp((1.22 - height) / 0.94, 0, 1))
      return
    }

    this.root.position.set(a.x, 0, a.z)
    this.root.rotation.y = a.pose.moving ? a.pose.hips : (a.swing?.heading ?? a.pose.hips)
    this.pivot.position.set(0, 0, 0)
    this.pivot.quaternion.identity()
    this.model.position.set(0, 0, 0)
    applyMotion(this, a, t)
    equip(this, a)
    applyImpact(this, a)
    castShadow(this, a, Math.min(1, a.dead * 3.5))
    if (a.monster) a.rig = capture(this, a.rig)
  }
}
