import { BaseRenderer } from '../../character/rendering/BaseRenderer.js'
import { MathUtils } from 'three'
import { applyZombiePose } from '../animation/pose.js'
import { drawRagdoll } from './fallPose.js'

export class ZombieRenderer extends BaseRenderer {
  constructor(scene, entity, options) {
    super(scene, entity, options, entity.style.id, 'biter')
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

  advance(t, distance) {
    const a = this.entity
    const distant = !!(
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

  draw(a, t) {
    if (a.ragdoll) {
      drawRagdoll(this, a, a.ragdoll)
      const height = a.ragdoll.targets.collar.y
      this.shadows.castShadow(this, a, MathUtils.clamp((1.22 - height) / 0.94, 0, 1))
      return
    }
    this.model.position.set(0, 0, 0)
    applyZombiePose(this, a, t)

    if (this.distant) this.root.updateMatrixWorld(true)
    this.shadows.castShadow(this, a, Math.min(1, a.dead * 3.5))
  }
}
