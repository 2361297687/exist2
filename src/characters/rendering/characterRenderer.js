import { MathUtils, Vector3 } from 'three'
import { applyMotion } from '../animation/animationLayers.js'
import { equip } from './characterEquipment.js'
import { addShadow, castShadow } from './characterShadow.js'
import { drawRagdoll } from './fallPose.js'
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
    this.entity = a
    this.initialPose = this.frozen = null
    this.nextPose = 0
    this.model.visible = true
    this.shadow.position.set(0, 0.015, 0)
    this.shadow.rotation.set(-Math.PI / 2, 0, 0)
    this.shadow.scale.y = 0.86
    this.head.position.z = 0.044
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
      !a.recovery &&
      !a.miss &&
      !a.interrupted &&
      !a.impact &&
      !a.stumble &&
      !a.roar &&
      !a.tackleHit
    )
    this.model.geometry = this.geometry(distant)
    this.distant = distant
    if (a.ragdoll?.settled && this.frozen === a.ragdoll) return
    if (a.ragdoll?.settled) this.frozen = a.ragdoll
    const moving = a.pose.moving || a.pose.walkWeight
    const throttle = distant && (!moving || distance > 18)
    if (throttle && t < this.nextPose) {
      this.root.position.set(a.x, 0, a.z)
      this.root.updateMatrixWorld(true)
      return
    }
    const frequency = moving ? (distance > 32 ? 15 : 30) : distance > 32 ? 6 : distance > 12 ? 12 : 24
    this.nextPose = throttle ? t + 1 / frequency : 0
    this.update(a, t)
  }
  update(a, t) {
    this.model.userData.poseVersion = (this.model.userData.poseVersion ?? 0) + 1
    if (a.ragdoll) {
      drawRagdoll(this, a, a.ragdoll)
      const height = a.ragdoll.targets.collar.y
      castShadow(this, a, MathUtils.clamp((1.22 - height) / 0.94, 0, 1))
      return
    }
    this.model.position.set(0, 0, 0)
    applyMotion(this, a, t)
    equip(this, a)
    applyImpact(this, a)
    // Crowd culling and palette upload precede WebGLRenderer.render.
    if (this.distant) this.root.updateMatrixWorld(true)
    castShadow(this, a, Math.min(1, a.dead * 3.5))
  }
}
