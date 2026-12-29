import { Euler, Quaternion, Vector3 } from 'three'

const down = new Vector3(0, -1, 0)
const rot = (x, y, z) => new Quaternion().setFromEuler(new Euler(x, y, z, 'YXZ'))
const relative = (parent, q) => parent.clone().invert().multiply(q)
const clamp = (v, min, max) => Math.max(min, Math.min(max, v))
export const restingHeight = (side) => 0.169 + 0.094 * side * side

// Compute a single resting skeleton per kill. In the tilted pivot's frame
// +Y lies along the ground toward the head and the shot axis points down.
// Specify the heights of the joints, keeping both bone lengths exact.
export function landingPose(hit) {
  const { phase, drive, load, striking, spin, strength: k } = hit
  const angle = Math.atan2(hit.side, hit.front) + hit.deflect
  const side = Math.sin(angle),
    front = Math.cos(angle)
  const normal = new Vector3(side, 0, front)
  const height = restingHeight(side)
  function segment(azimuth, length, start, end) {
    const drop = clamp((start - end) / length, -0.93, 0.93)
    const dir = new Vector3(front * Math.sin(azimuth), -Math.cos(azimuth), -side * Math.sin(azimuth))
      .multiplyScalar(Math.sqrt(1 - drop * drop))
      .addScaledVector(normal, drop)
    return new Quaternion().setFromUnitVectors(down, dir)
  }

  // The unloaded knee gives way first. An off-centre hit pulls the
  // shoulders around, and the leading arm of a strike stays extended.
  const freeLeg = Math.sign(load - 0.41 * drive + 0.32 * Math.sin(phase)) || 1
  const reach = striking || Math.sign(spin + 0.4 * Math.cos(phase)) || -freeLeg
  const curl = spin * (0.26 + 0.26 * k) + 0.146 * Math.sin(phase) * (1 - k) - 0.075 * drive
  const body = new Quaternion()
    .setFromAxisAngle(normal, curl)
    .multiply(rot(-0.037 * front, spin * 0.14, 0.056 * side))
  const head = rot(
    0.047 * front,
    clamp(0.54 * Math.cos(phase) + spin * 0.61, -0.78, 0.78),
    -0.12 * side + 0.094 * Math.sin(phase),
  )
  const limbs = [-1, 1].map((s) => {
    const raised = s === freeLeg
    const leading = s === reach
    const variation = 0.5 + 0.5 * Math.sin(phase + s * 1.76)
    // A weak shot leaves one leg folded. A stronger one drags the
    // trailing foot along and opens the legs as the hips slide.
    const bend = (raised ? 0.82 : 0.19) * (1 - 0.78 * k) + 0.26 * variation + 0.09 * Math.abs(drive)
    const spread = 0.076 + 0.2 * variation + 0.26 * k
    const thighAngle = s * front * (spread + 0.59 * bend) - side * (0.15 + 0.84 * bend)
    const shinAngle = s * front * (spread - 0.49 * bend) + side * (0.09 + 0.51 * bend)
    const knee = 0.102 + 0.1 * bend * Math.max(0, -front) + 0.045 * (1 - s * side)
    const ankle = 0.105 + 0.054 * Math.max(0, front)
    const thigh = segment(thighAngle, 0.43, height - s * 0.094 * side, knee)
    const calf = segment(shinAngle, 0.43, knee, ankle)
    const boot = rot(
      0.15 + 1.19 * Math.max(front, 0),
      s * (0.28 + 0.42 * variation) * Math.abs(front),
      0.13 * side,
    )

    const shoulder = new Vector3(s * 0.207, 0.388, 0).applyQuaternion(body)
    const y = height - normal.dot(shoulder)
    const outward = Math.abs(front) < 0.49 ? -Math.sign(side) : s * Math.sign(front)
    const upper = 0.23 + 0.56 * variation + (leading ? 0.54 : 0.04) + k * (leading ? 0.92 : 0.61)
    const elbow = clamp(0.098 + 0.27 * (y - 0.15), 0.086, 0.24)
    const arm = segment(outward * upper, 0.302, y, elbow)
    // Bend one elbow toward the head and tuck the other toward the ribs.
    const flex = (leading ? 1 : -1) * (0.38 + 0.93 * (1 - k) + 0.36 * variation)
    const fore = segment(outward * clamp(upper + flex, -0.56, 2.74), 0.324, elbow, 0.089)
    return {
      thigh,
      shin: relative(thigh, calf),
      foot: relative(calf, boot),
      arm: relative(body, arm),
      fore: relative(arm, fore),
      hand: rot(0.088 * s, 0.17 * spin, 0.19 * (variation - 0.5)),
      legDelay: raised ? -0.045 : 0.053,
      armDelay: leading ? 0.074 : -0.032,
    }
  })
  return { body, head, limbs }
}

// Delay each joint's release from the captured gait. Hands and feet
// follow elbows and knees, then settle slightly after the torso.
export function release(t, delay) {
  const f = clamp((t - 0.173 - delay) / 0.613, 0, 1)
  return f * f * (3 - 2 * f)
}
