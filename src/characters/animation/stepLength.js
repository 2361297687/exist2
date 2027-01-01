import { Quaternion, Vector3 } from 'three'

const axis = new Vector3()
const leg = new Vector3()
const target = new Vector3()
const mid = new Quaternion()
const delta = new Quaternion()
const boot = new Quaternion()
const hinge = new Vector3(1, 0, 0)

// The GLB's two equal leg segments meet at a hinge. Rotate their bisector
// towards the adjusted ankle, preserving the boot orientation and sole height.
// Work in pelvis space so no world matrices or shared tracks need editing.
export function adjustStepLength({ pelvis, limbs }, gait) {
  const scale = gait.stepScale ?? 1
  if (scale === 1) return
  axis.set(gait.side, 0, gait.front).applyQuaternion(delta.copy(pelvis.quaternion).invert())
  for (const { thigh, shin, foot } of limbs) {
    const span = -shin.position.y - foot.position.y
    const half = shin.rotation.x / 2
    mid.copy(thigh.quaternion).multiply(delta.setFromAxisAngle(hinge, half))
    leg.set(0, -span * Math.cos(half), 0).applyQuaternion(mid)
    const along = leg.dot(axis)
    // Limit extension along the travel axis instead of stretching a straight knee.
    const limit = Math.sqrt(Math.max(0, (span - 0.002) ** 2 - leg.lengthSq() + along * along))
    const travel = Math.sign(along) * Math.min(limit, Math.abs(along) * scale)
    target.copy(leg).addScaledVector(axis, travel - along)
    const bend = Math.acos(Math.min(1, target.length() / span))
    boot.copy(thigh.quaternion).multiply(shin.quaternion).multiply(foot.quaternion)
    mid.premultiply(delta.setFromUnitVectors(leg.normalize(), target.normalize()))
    thigh.quaternion.copy(mid).multiply(delta.setFromAxisAngle(hinge, -bend))
    shin.quaternion.setFromAxisAngle(hinge, 2 * bend)
    foot.quaternion.copy(thigh.quaternion).multiply(shin.quaternion).invert().multiply(boot)
  }
}
