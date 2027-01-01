import { Vector3, Quaternion, Matrix4 } from 'three'
const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
const up = new Vector3(0, 1, 0),
  down = new Vector3(0, -1, 0)
const delta = new Vector3(),
  axis = new Vector3(),
  tmp = new Vector3()
// Reconstruct orthonormal pelvis and shoulder frames from the two rigid
// crossbars. Preserve the mesh's bind lengths instead of stretching bones.
const hips = new Vector3(),
  shoulders = new Vector3(),
  spine = new Vector3()
const cross = new Vector3(),
  forward = new Vector3(),
  matrix = new Matrix4()
const chest = new Quaternion(),
  pose = new Quaternion(),
  parent = new Quaternion()
function frame(q, left, right) {
  cross.subVectors(right, left).normalize()
  forward.crossVectors(cross, spine).normalize()
  cross.crossVectors(spine, forward)
  q.setFromRotationMatrix(matrix.makeBasis(cross, spine, forward))
}
const neutral = new Quaternion()
function orient(bone, from, to, q, direction = down, start, relax) {
  axis.subVectors(to, from).normalize().applyQuaternion(parent.copy(q).invert())
  if (start && relax < 1) {
    // The points constrain swing, but not rotation around the bone.
    // Unwind the captured shoulder/hip roll gradually during the fall.
    parent.copy(start).slerp(neutral, relax)
    tmp.copy(direction).applyQuaternion(parent)
    bone.quaternion.setFromUnitVectors(tmp, axis).multiply(parent)
  } else bone.quaternion.setFromUnitVectors(direction, axis)
  return pose.copy(q).multiply(bone.quaternion)
}

export function drawRagdoll(actor, a, ragdoll) {
  const p = ragdoll.points
  const { model, body, head, pelvis, limbs, root, pivot, shadow } = actor
  hips.copy(p['hip-1']).lerp(p.hip1, 0.5)
  shoulders.copy(p['arm-1']).lerp(p.arm1, 0.5)
  spine.subVectors(shoulders, hips).normalize()
  root.position.set(a.x, 0, a.z)
  root.rotation.y = a.pose.hips
  pivot.position.set(0, 0, 0)
  pivot.quaternion.copy(root.quaternion).invert()
  pivot.scale.setScalar(a.build ?? 1)
  model.position.subVectors(hips, root.position).divideScalar(a.build ?? 1)
  pelvis.position.set(0, 0, 0)
  frame(pelvis.quaternion, p['hip-1'], p.hip1)
  frame(chest, p['arm-1'], p.arm1)
  body.quaternion.copy(pelvis.quaternion).invert().multiply(chest)
  // Relax the face and fingers over the first part of the fall.
  const relax = Math.min(1, ragdoll.ticks / 30)
  if (!actor.initialPose)
    actor.initialPose = {
      z: head.position.z,
      jaw: actor.jaw.rotation.x,
      curl: limbs.map((l) => l.knuckles.rotation.z),
      limbs: limbs.map(({ arm, thigh, hand, foot }) => ({
        arm: arm.quaternion.clone(),
        thigh: thigh.quaternion.clone(),
        hand: hand.quaternion.clone(),
        foot: foot.quaternion.clone(),
      })),
    }
  head.position.z = actor.initialPose.z * (1 - relax) + 0.044 * relax
  actor.jaw.rotation.x = actor.initialPose.jaw * (1 - relax) + 0.127 * relax
  for (const [i, l] of limbs.entries())
    l.knuckles.rotation.z = actor.initialPose.curl[i] * (1 - relax) - l.s * 0.31 * relax
  const neck = tmp
    .copy(head.position)
    .applyQuaternion(chest)
    .add(hips)
    .add(delta.copy(body.position).applyQuaternion(pelvis.quaternion))
  orient(head, neck, p.skull, chest, up)
  // Limit neck extension when a shoulder or the skull touches first.
  const turn = 2 * Math.acos(clamp(head.quaternion.w, -1, 1))
  if (turn > 0.68) head.quaternion.slerp(parent.identity(), 1 - 0.68 / turn)
  for (const [i, { s, thigh, shin, foot, arm, fore, hand }] of limbs.entries()) {
    const start = actor.initialPose.limbs[i]
    orient(thigh, p['hip' + s], p['shin' + s], pelvis.quaternion, down, start.thigh, relax)
    orient(shin, p['shin' + s], p['foot' + s], pose)
    // Let the toe rotate out to the side when the shin rolls face down.
    const ground = axis.set(0, 0, 1).applyQuaternion(pose).y
    foot.rotation.set(0.1 + Math.max(0, -ground) * 0.63, s * 0.19, 0)
    foot.quaternion.slerp(start.foot, 1 - relax)
    orient(arm, p['arm' + s], p['fore' + s], chest, down, start.arm, relax)
    orient(fore, p['fore' + s], p['hand' + s], pose)
    hand.rotation.set(0.13, s * 0.09, 0)
    hand.quaternion.slerp(start.hand, 1 - relax)
  }
  const feet = tmp.copy(p['foot-1']).lerp(p.foot1, 0.5)
  delta.subVectors(p.skull, feet)
  const length = Math.hypot(delta.x, delta.z)
  shadow.position.copy(feet).lerp(p.skull, 0.5).sub(root.position).applyQuaternion(pivot.quaternion)
  shadow.position.y = 0.015
  shadow.scale.y = 1.28 + length * 1.29
  shadow.rotation.set(-Math.PI / 2, Math.atan2(delta.x, delta.z) - root.rotation.y, 0, 'YXZ')
}
