import { Vector3, Quaternion, Matrix4 } from 'three'
const step = 1 / 120
const clamp = (n, a, b) => Math.max(a, Math.min(b, n))
const up = new Vector3(0, 1, 0),
  down = new Vector3(0, -1, 0)
const delta = new Vector3(),
  axis = new Vector3(),
  tmp = new Vector3()
const sides = [-1, 1]

// [landmark, mass in kg, contact radius in m, side]. Use the same total
// mass before and after the transition to the articulated body.
const particles = [
  ['skull', 5, 0.157],
  ['sternum', 9, 0.079],
  ...sides.flatMap((s) => [
    ['hip' + s, 8, 0.136, s],
    ['arm' + s, 6, 0.127, s],
    ['fore' + s, 2, 0.083, s],
    ['hand' + s, 1.3, 0.08, s],
    ['shin' + s, 4, 0.094, s],
    ['foot' + s, 2, 0.105, s],
  ]),
]
export const bodyMass = particles.reduce((total, [, mass]) => total + mass, 0)

// Inverse mass controls how much of a distance error each particle absorbs.
// All contacts are in world space, starting at the last visible walking pose.
export class Ragdoll {
  constructor(rig, hit) {
    this.hit = hit
    this.ticks = 0
    this.landed = false
    this.points = {}
    this.nodes = []
    this.mass = bodyMass
    this.links = []
    for (const [name, mass, radius, side = 0] of particles) {
      const p = rig[name].clone()
      this.points[name] = p
      this.nodes.push({
        name,
        side,
        p,
        prev: p.clone(),
        v: new Vector3(hit.vx, 0, hit.vz),
        kick: new Vector3(),
        inv: 1 / mass,
        radius,
      })
    }
    const map = Object.fromEntries(this.nodes.map((n) => [n.name, n]))
    const link = (a, b, length, stiffness = 1, minimum = false) => {
      this.links.push({ a: map[a], b: map[b], length, stiffness, minimum })
    }
    link('hip-1', 'hip1', 0.188)
    link('arm-1', 'arm1', 0.414)
    link('skull', 'sternum', 0.455, 0.19)
    for (const s of sides) {
      const hip = 'hip' + s,
        arm = 'arm' + s,
        fore = 'fore' + s,
        hand = 'hand' + s,
        shin = 'shin' + s,
        foot = 'foot' + s
      link(hip, arm, 0.493)
      link(hip, 'arm' + -s, 0.567, 0.48)
      link(hip, 'sternum', 0.336, 0.65)
      link(arm, 'sternum', 0.303, 0.8)
      link(arm, 'skull', 0.333, 0.78)
      link(hip, shin, 0.43)
      link(shin, foot, 0.43)
      link(arm, fore, 0.302)
      link(fore, hand, 0.324)
      link(hip, foot, 0.32, 0.86, true)
      link(arm, hand, 0.188, 0.8, true)
      link(arm, shin, 0.405, 0.7, true)
      link('sternum', fore, 0.194, 0.65, true)
      link('sternum', hand, 0.166, 0.62, true)
      link('skull', hand, 0.203, 0.7, true)
      link('skull', fore, 0.213, 0.7, true)
      link(hip, hand, 0.178, 0.68, true)
      link(hip, 'skull', 0.698, 0.75, true)
    }
    link('shin-1', 'shin1', 0.175, 0.8, true)
    link('foot-1', 'foot1', 0.154, 0.8, true)
    link('hand-1', 'hand1', 0.133, 0.7, true)
    // These landmarks track the falling skeleton, not the last standing pose.
    this.targets = {
      ...this.points,
      waist: new Vector3(),
      collar: new Vector3(),
      chin: new Vector3(),
      crown: new Vector3(),
      'fingers-1': new Vector3(),
      fingers1: new Vector3(),
    }
    this.updateTargets()
    this.strike(hit)
  }

  updateTargets() {
    const p = this.targets
    p.waist.copy(p['hip-1']).lerp(p.hip1, 0.5)
    p.collar.copy(p['arm-1']).lerp(p.arm1, 0.5)
    p.chin.copy(p.skull).lerp(p.collar, 0.17)
    p.crown.copy(p.skull).lerp(p.collar, -0.14)
    for (const s of sides) p['fingers' + s].copy(p['hand' + s]).lerp(p['fore' + s], -0.345)
  }

  // Once the body has settled it no longer intercepts shots aimed at
  // standing pursuers. The first floor contact needn't end a tumble.
  get falling() {
    return this.ticks * step < 0.85 && (!this.landed || this.ticks - this.contactTick < 28)
  }

  strike(h) {
    const pts = this.points
    const d = new Vector3(Math.sin(h.angle), 0, Math.cos(h.angle))
    const impulse = d.clone().setY(h.slope).normalize()
    const centre = new Vector3()
    for (const n of this.nodes) centre.addScaledVector(n.p, 1 / n.inv)
    centre.divideScalar(this.mass)
    const side = pts.arm1.clone().sub(pts['arm-1']).normalize()
    const lever = new Vector3().subVectors(h.point, centre)
    const torque = lever.cross(impulse)
    // Pitch from the moment about the centre of mass. Near a foot the
    // moment reverses: the leg is swept away under the falling torso.
    const speed = (3.86 * h.power) / (0.48 + h.power)
    const pitch = up.clone().cross(d)
    const sign = h.part === 'leg' ? -1 : 1
    const minimum = { head: 0.89, leg: 0.87, arm: 0.18, chest: 0.43 }[h.part]
    // After losing support, use the current lever arm even if the torso
    // is already horizontal or the shot comes from the other side.
    const moment = clamp(sign * torque.dot(pitch) * 1.64, h === this.hit ? minimum : -1.46, 1.46)
    const omega = pitch.multiplyScalar(
      sign * (h.part === 'head' ? Math.min(2.96, moment * speed) : moment * speed),
    )
    // A crossed wrist pulls through its own shoulder, not the opposite one.
    if (h.part === 'arm') {
      const shoulder = tmp.subVectors(pts['arm' + h.limb], centre).cross(impulse)
      torque.y = 0.32 * torque.y + 1.1 * shoulder.y
    }
    omega.y = clamp(torque.y * speed * 3.15, -3.5, 3.5)
    if (h.part === 'arm') {
      // The struck shoulder loses support. Its downward impulse also
      // produces a roll about the spine's transverse support line.
      omega.addScaledVector(tmp.crossVectors(up, side), h.limb * speed * 1.13)
    }
    const mean = new Vector3()
    for (const n of this.nodes) {
      const { name, p, kick: v } = n
      const same = n.side === h.limb
      v.crossVectors(omega, delta.subVectors(p, centre))
      let local = 0
      if (h.part === 'head') local = name === 'skull' ? 1.78 : name.startsWith('arm') ? 0.36 : 0
      if (h.part === 'leg' && same)
        local = name.startsWith('shin')
          ? 2.38
          : name.startsWith('foot')
            ? 2.1
            : name.startsWith('hip')
              ? 0.45
              : 0
      if (h.part === 'arm' && same) {
        local = name.startsWith('arm')
          ? 1.53
          : name.startsWith('fore')
            ? 1.95
            : name.startsWith('hand')
              ? 1.62
              : 0
        if (local) v.y -= speed * 0.82
      }
      if (h.part === 'chest') local = name === 'sternum' ? 1.41 : name.startsWith('arm') ? 0.62 : 0
      // Concentrate the hit near the actual point on the limb. A hand
      // shot pulls the elbow along, whereas a shoulder shot turns the ribs.
      if (local && (h.part === 'arm' || h.part === 'leg')) {
        local *= 0.93 + 0.34 * Math.exp(-p.distanceToSquared(h.point) / 0.054)
      }
      v.addScaledVector(impulse, speed * local)
      if (h.part === 'leg' && name.startsWith('hip')) v.y -= 0.32 * speed
      // A small axial push separates the knees from the line of support.
      if (h === this.hit && name.startsWith('shin'))
        v.addScaledVector(side, (name === 'shin1' ? 1 : -1) * (0.29 + 0.18 * h.strength))
      mean.addScaledVector(v, 1 / n.inv)
    }
    // Separate internal motion from translation. The mass-weighted sum
    // of changes is exactly the projectile impulse, independent of which
    // limb leads. Add to the CURRENT velocities, including previous hits.
    mean.divideScalar(this.mass)
    const translation = impulse.multiplyScalar(h.momentum / this.mass).sub(mean)
    for (const n of this.nodes) n.v.add(n.kick).add(translation)
  }

  advance(seconds) {
    // Fixed substeps prevent a low rendering rate from changing the result.
    const target = Math.min(192, Math.floor(seconds / step + 1e-7))
    if (this.ticks >= target) return
    while (this.ticks < target) {
      this.integrate()
      this.ticks++
    }
    this.updateTargets()
  }

  integrate() {
    const { nodes, links, points, hit } = this
    const t = this.ticks * step
    const drag = t < 0.69 ? 0.993 : 0.958
    for (const n of nodes) {
      n.prev.copy(n.p)
      n.v.y -= 9.81 * step
      n.p.addScaledVector(n.v, step)
    }
    for (let iter = 0; iter < 7; iter++) {
      for (const { a, b, length, stiffness, minimum } of links) {
        delta.subVectors(b.p, a.p)
        const len = delta.length()
        if (len < 1e-6 || (minimum && len >= length)) continue
        delta.multiplyScalar(((len - length) * stiffness) / (len * (a.inv + b.inv)))
        a.p.addScaledVector(delta, a.inv)
        b.p.addScaledVector(delta, -b.inv)
      }
      // Use the front of the ribcage as the knee pole. Prevent the lower
      // leg folding forward through the thigh when a foot catches.
      axis.copy(points['hip-1']).lerp(points.hip1, 0.5).multiplyScalar(0.4)
      axis.addScaledVector(points['arm-1'], 0.3).addScaledVector(points.arm1, 0.3)
      axis.subVectors(points.sternum, axis).normalize()
      for (const s of sides) {
        const knee = points['shin' + s],
          foot = points['foot' + s],
          hip = points['hip' + s]
        const bend = delta.copy(hip).lerp(foot, 0.5).sub(knee).dot(axis)
        if (bend > 0.026) {
          knee.addScaledVector(axis, (bend - 0.026) * 0.43)
          foot.addScaledVector(axis, -(bend - 0.026) * 0.41)
        }
      }
      // A body rolling onto its arm is supported by the elbow/rib cage.
      // Limit axial roll as the shoulder descends, keeping the loaded
      // shoulder below its opposite rather than rolling over it.
      if (hit.part === 'arm') {
        const low = points['arm' + hit.limb],
          high = points['arm' + -hit.limb]
        const weight = clamp((1.26 - low.y) / 0.78, 0, 1) * Math.min(1, t / 0.31)
        const arc = (0.312 + 0.072 * hit.strength) * weight
        const lift = Math.max(0, arc - (high.y - low.y)) * 0.115
        high.y += lift
        low.y -= lift
        const a = points['hip' + hit.limb],
          b = points['hip' + -hit.limb]
        const support = Math.max(0, weight * 0.118 - (b.y - a.y)) * 0.095
        a.y -= support
        b.y += support
      }
      for (const { p, prev, radius } of nodes) {
        p.y = Math.max(radius, p.y)
        for (const [x0, z0, x1, z1] of hit.walls) {
          const l = x0 - radius,
            r = x1 + radius,
            b = z0 - radius,
            f = z1 + radius
          if (p.x <= l || p.x >= r || p.z <= b || p.z >= f) continue
          const d = Math.min(p.x - l, r - p.x, p.z - b, f - p.z)
          if (prev.x <= l || d === p.x - l) p.x = l
          else if (prev.x >= r || d === r - p.x) p.x = r
          else if (prev.z <= b || d === p.z - b) p.z = b
          else p.z = f
        }
      }
    }
    for (const { p, prev, v, radius } of nodes) {
      const vy = v.y
      v.subVectors(p, prev).multiplyScalar(drag / step)
      if (p.y <= radius + 0.001) {
        if (radius > 0.12 && !this.landed) {
          this.landed = true
          this.contactTick = this.ticks
        }
        const friction = clamp(1 - (0.72 * Math.abs(vy)) / (Math.hypot(v.x, v.z) + 0.01), 0.38, 0.91)
        v.x *= friction
        v.z *= friction
        v.y = vy < -1.6 ? -vy * 0.087 : 0
      }
      v.clampLength(0, 11)
    }
  }
}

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
function orient(bone, from, to, q, direction = down) {
  axis.subVectors(to, from).normalize().applyQuaternion(parent.copy(q).invert())
  bone.quaternion.setFromUnitVectors(direction, axis)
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
  model.position.subVectors(hips, root.position)
  pelvis.position.set(0, 0, 0)
  frame(pelvis.quaternion, p['hip-1'], p.hip1)
  frame(chest, p['arm-1'], p.arm1)
  body.quaternion.copy(pelvis.quaternion).invert().multiply(chest)
  const neck = tmp
    .copy(head.position)
    .applyQuaternion(chest)
    .add(hips)
    .add(delta.copy(body.position).applyQuaternion(pelvis.quaternion))
  orient(head, neck, p.skull, chest, up)
  // Limit neck extension when a shoulder or the skull touches first.
  const turn = 2 * Math.acos(clamp(head.quaternion.w, -1, 1))
  if (turn > 0.9) head.quaternion.slerp(parent.identity(), 1 - 0.9 / turn)
  for (const { s, thigh, shin, foot, arm, fore, hand } of limbs) {
    orient(thigh, p['hip' + s], p['shin' + s], pelvis.quaternion)
    orient(shin, p['shin' + s], p['foot' + s], pose)
    // Let the toe rotate out to the side when the shin rolls face down.
    const ground = axis.set(0, 0, 1).applyQuaternion(pose).y
    foot.rotation.set(0.15 + Math.max(0, -ground) * 1.14, s * 0.27, 0)
    orient(arm, p['arm' + s], p['fore' + s], chest)
    orient(fore, p['fore' + s], p['hand' + s], pose)
    hand.rotation.set(0.13, s * 0.09, 0)
  }
  const feet = tmp.copy(p['foot-1']).lerp(p.foot1, 0.5)
  delta.subVectors(p.skull, feet)
  const length = Math.hypot(delta.x, delta.z)
  shadow.position.copy(feet).lerp(p.skull, 0.5).sub(root.position).applyQuaternion(pivot.quaternion)
  shadow.position.y = 0.015
  shadow.scale.y = 1.28 + length * 1.29
  shadow.rotation.set(-Math.PI / 2, Math.atan2(delta.x, delta.z) - root.rotation.y, 0, 'YXZ')
}
