import { MathUtils } from 'three'
import { applyZombiePose } from '../animation/pose.js'
import { drawRagdoll } from './fallPose.js'

export function recycle(actor, a) {
  actor.entity = a
  actor.initialPose = actor.frozen = null
  actor.nextPose = 0
  actor.model.visible = true
  actor.shadow.position.set(0, 0.015, 0)
  actor.shadow.rotation.set(-Math.PI / 2, 0, 0)
  actor.shadow.scale.y = 0.86
  actor.head.position.z = 0.044
}
export function advanceZombie(actor, t, distance) {
  const a = actor.entity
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
  actor.model.geometry = actor.geometry(distant)
  actor.distant = distant
  if (a.ragdoll?.settled && actor.frozen === a.ragdoll) return
  if (a.ragdoll?.settled) actor.frozen = a.ragdoll
  const moving = a.pose.moving || a.pose.walkWeight
  const throttle = distant && (!moving || distance > 18)
  if (throttle && t < actor.nextPose) {
    actor.root.position.set(a.x, 0, a.z)
    actor.root.updateMatrixWorld(true)
    return
  }
  const frequency = moving ? (distance > 32 ? 15 : 30) : distance > 32 ? 6 : distance > 12 ? 12 : 24
  actor.nextPose = throttle ? t + 1 / frequency : 0
  actor.update(a, t)
}

export function drawZombie(actor, a, t, castShadow) {
  if (a.ragdoll) {
    drawRagdoll(actor, a, a.ragdoll)
    const height = a.ragdoll.targets.collar.y
    castShadow(actor, a, MathUtils.clamp((1.22 - height) / 0.94, 0, 1))
    return
  }
  actor.model.position.set(0, 0, 0)
  applyZombiePose(actor, a, t)

  if (actor.distant) actor.root.updateMatrixWorld(true)
  castShadow(actor, a, Math.min(1, a.dead * 3.5))
}
