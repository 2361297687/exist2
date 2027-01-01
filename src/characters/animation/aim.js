import { Vector3, Quaternion, MathUtils } from 'three'
import { wrap } from '../movement/motion.js'
export function aimWeapon(actor, a) {
  const { grip } = actor
  // Reaction clips have no weapon socket. Carry the prop at the animated
  // palm rather than retaining a stale socket from the previous clip.
  const upper = actor.equipmentMotion ?? actor.motion
  if (a.weapon && (upper === 'Hit' || upper === 'Resist')) {
    actor.pivot.worldToLocal(actor.limbs[0].knuckles.getWorldPosition(grip.position))
    grip.quaternion.identity()
    if (!actor.muzzle) {
      grip.rotation.x = 0.72
      return
    }
    grip.rotation.set(-a.aimPitch, wrap(a.pose.gun - actor.root.rotation.y), 0, 'YXZ')
    return
  }
  if (!actor.muzzle || a.loading) return
  // Apply only the bore correction to the authored socket. Keep the sampled
  // hands and weapon aligned by turning both shoulders with the same delta.
  const base = grip.getWorldPosition(new Vector3())
  let yaw = wrap(a.pose.gun - actor.root.rotation.y),
    pitch = a.aimPitch ?? 0
  if (a.aimPoint) {
    const dx = a.aimPoint.x - base.x,
      dz = a.aimPoint.z - base.z,
      dy = a.aimPoint.y - base.y
    const horizontal = Math.hypot(dx, dz)
    if (horizontal > 0.08) {
      yaw += MathUtils.clamp(wrap(Math.atan2(dx, dz) - a.angle), -0.48, 0.48)
      pitch =
        Math.atan2(dy, horizontal) -
        Math.asin(Math.min(1, actor.muzzle.position.y / Math.hypot(horizontal, dy)))
    }
  }
  if (!a.aimPoint && !pitch && !yaw && !a.kick) return
  const delta = new Quaternion()
    .setFromEuler(
      grip.rotation.clone().set(-MathUtils.clamp(pitch, -1.17, 0.82) - 0.22 * a.kick ** 3, yaw, 0, 'YXZ'),
    )
    .multiply(grip.quaternion.clone().invert())
  const chest = actor.pelvis.quaternion.clone().multiply(actor.body.quaternion)
  const centre = new Vector3(0, 0.388, 0)
    .applyQuaternion(chest)
    .add(actor.body.position.clone().applyQuaternion(actor.pelvis.quaternion))
    .add(actor.pelvis.position)
  grip.position.sub(centre).applyQuaternion(delta).add(centre)
  grip.quaternion.premultiply(delta)
  const local = chest.clone().invert().multiply(delta).multiply(chest)
  for (const { arm } of actor.limbs) arm.quaternion.premultiply(local)
}
