import { Matrix4, Vector3 } from 'three'

const axis = new Vector3(),
  normal = new Vector3(),
  reach = new Vector3(),
  pole = new Vector3(),
  hinge = new Vector3(),
  up = new Vector3(),
  forward = new Vector3(),
  basis = new Matrix4()

// Solve to the closed fist, not the wrist. The bat can turn inside the
// hands without taking the wrists through the barrel's entire rotation.
// All directions here are relative to the moving chest.
export function gripBat(limbs, grip, tool) {
  axis.set(0, 1, 0).applyQuaternion(grip.quaternion)
  const roll = Math.max(0, Math.min(1, (axis.x + 0.75 * axis.z + 0.72) / 1.7))
  // Opposite sides of the shaft. The right fist rolls over the left
  // through contact, giving the forearms room to cross on the return.
  const tilt = 0.78 + 0.57 * axis.x
  normal.set(-axis.y, axis.x + tilt * axis.z, -tilt * axis.y).normalize()
  // Tuck the elbows in during ordinary carry. A left-side finish
  // needs clearance until the shaft has risen past the chest.
  const open = Math.max(tool.plant, Math.min(1, tool.yaw))
  for (const { s, arm, fore, hand, knuckles } of limbs) {
    const upper = -fore.position.y,
      lower = -hand.position.y,
      palm = -knuckles.position.y
    reach
      .copy(grip.position)
      .addScaledVector(axis, -0.047 + (s < 0 ? tool.gap : 0))
      .addScaledVector(normal, -s * 0.034)
      .sub(arm.position)
    const distance = reach.length()
    reach.normalize()

    // Let the loaded elbow open away from the ribs while the opposite
    // elbow leads. The forearm can only bend in this hinge plane.
    const flare = 0.31 + open * (0.42 + 0.26 * s * tool.twist)
    const lift = s < 0 ? 0.34 + 0.8 * roll : 0.32
    pole.set(s * flare, -1 + open * lift, -0.26)
    hinge.crossVectors(reach, pole).normalize()
    pole.crossVectors(hinge, reach)

    // Include the bent wrist in the effective lower link, then subtract
    // its angular offset at the elbow so the knuckles stay on the grip.
    const flex = 0.52 * reach.dot(axis)
    const along = lower + palm * Math.cos(flex)
    const across = palm * Math.sin(flex)
    const link = Math.hypot(along, across)
    // Limit the fold on a moving backhand using the actual palm offset.
    const wristOffset = Math.atan2(across, along)
    const minReach = Math.sqrt(upper ** 2 + link ** 2 + 2 * upper * link * Math.cos(2.54 - wristOffset))
    const d = Math.max(minReach, Math.min(distance, upper + link - 0.002))
    const projection = (upper * upper + d * d - link * link) / (2 * d)
    const offset = Math.sqrt(Math.max(0, upper * upper - projection * projection))
    up.copy(reach).multiplyScalar(-projection).addScaledVector(pole, -offset).normalize()
    forward.crossVectors(hinge, up)
    arm.quaternion.setFromRotationMatrix(basis.makeBasis(hinge, up, forward))
    const bend = Math.acos((d * d - upper * upper - link * link) / (2 * upper * link))
    fore.rotation.set(-bend - wristOffset, 0, 0)
    // Turn the fingers inward, limiting pronation when the arm is
    // almost parallel to the handle.
    const angle = fore.rotation.x + flex
    const z = Math.cos(angle) * forward.dot(normal) - Math.sin(angle) * up.dot(normal)
    hand.rotation.set(flex, Math.atan2(z, Math.max(0.4, -hinge.dot(normal))), 0, 'XYZ')
    knuckles.rotation.z = -s * (0.19 + 0.21 * tool.grip)
  }
}
