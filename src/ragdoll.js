import { Vector3, Quaternion, Matrix4 } from 'three'
const step = 1 / 120
const maxTicks = 330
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

const drift = new Vector3()
const supportTime = 0.48
const fallRate = (strength) => 1.48 + 0.37 * strength

// Air resistance during the fall, then sliding friction and drag on the road.
function brake(speed, supported) {
  const decel = supported ? 2.2 + 0.36 * speed ** 2 : 0.22 * speed
  return Math.max(0, speed - decel * step)
}

// Culled enemies have no joints to detect ground contact. Use the same
// momentum loss and fixed steps with an estimated time to touch down.
export function slidePath(speed, strength, contactTime) {
  const dt = step / fallRate(strength)
  const path = [0]
  for (let i = 0; i < maxTicks && speed > 0; i++) {
    path.push(path[i] + speed * step)
    speed = brake(speed, i * dt >= contactTime || i * step >= supportTime)
  }
  return { dt, path, duration: (path.length - 1) * dt }
}

function meanVelocity(nodes, out) {
  out.set(0, 0, 0)
  for (const n of nodes) out.addScaledVector(n.v, 1 / n.inv)
  return out.divideScalar(bodyMass)
}

// A planted foot can turn some horizontal speed into lift at the instant
// support is lost. Limit the rise for downward shots and never re-launch.
function pushOff(nodes, hit, drift) {
  const speed = Math.hypot(drift.x, drift.z)
  const lift = clamp((speed - 2.3) * 1.05, 0, 1.65) * clamp(1 - 2 * Math.abs(hit.slope), 0, 1)
  if (!lift) return
  const loss = 1 - Math.sqrt(1 - (lift / speed) ** 2)
  const rise = Math.hypot(drift.y, lift) - Math.abs(drift.y)
  const change = tmp.copy(drift).multiplyScalar(-loss).setY(rise)
  for (const n of nodes) n.v.add(change)
  drift.add(change)
}

// Limits rotate with the chest, including when the body rolls onto its side.
// Distribute corrections by inverse mass to preserve the centre of mass.
function limitSpan(a, b, dir, low, high, k) {
  const span = delta.subVectors(b.p, a.p).dot(dir)
  const error = span - clamp(span, low, high)
  if (!error) return
  const shift = (k * clamp(error, -0.022, 0.022)) / (a.inv + b.inv)
  a.p.addScaledVector(dir, shift * a.inv)
  b.p.addScaledVector(dir, -shift * b.inv)
}
function hinge(a, b, c, dir, low, high, k) {
  const offset = delta.copy(a.p).lerp(c.p, 0.5).sub(b.p).dot(dir)
  const error = offset - clamp(offset, low, high)
  if (!error) return
  const shift = (k * clamp(error, -0.022, 0.022)) / (b.inv + 0.25 * (a.inv + c.inv))
  a.p.addScaledVector(dir, -0.5 * shift * a.inv)
  b.p.addScaledVector(dir, shift * b.inv)
  c.p.addScaledVector(dir, -0.5 * shift * c.inv)
}
function damp(a, b, k) {
  delta.subVectors(b.v, a.v).multiplyScalar(k / (a.inv + b.inv))
  a.v.addScaledVector(delta, a.inv)
  b.v.addScaledVector(delta, -b.inv)
}

// Inverse mass controls how much of a distance error each particle absorbs.
// All contacts are in world space, starting at the last visible walking pose.
export class Ragdoll {
  constructor(rig, hit) {
    this.hit = hit
    // Keep the solver's 120 Hz step and impulse budget. Spend less game
    // time per step on hard hits, without speeding up the rest of the game.
    this.rate = fallRate(hit.strength)
    // A weak hit or short melee swing can leave a bent knee or raised
    // elbow braced. Release the support earlier without increasing power.
    this.yieldFactor =
      hit.range == null
        ? 1
        : Math.max(clamp((hit.range - 3) / 8, 0, 1), clamp((0.86 - hit.power) / 0.24, 0, 1))
    this.ticks = 0
    this.elapsed = 0
    this.landed = false
    this.settled = false
    this.points = {}
    this.nodes = []
    this.mass = bodyMass
    this.links = []
    this.limbs = []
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
    spine.copy(rig['arm-1']).add(rig.arm1).sub(rig['hip-1']).sub(rig.hip1).normalize()
    const link = (a, b, length, stiffness = 1, minimum = false, maximum = false) => {
      this.links.push({ a: map[a], b: map[b], length, stiffness, minimum, maximum })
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
      // Bound the initial swing relative to the posture at impact.
      const start = clamp(delta.subVectors(rig[fore], rig[arm]).dot(spine), -0.302, 0.16)
      this.limbs.push({
        s,
        start,
        hip: map[hip],
        knee: map[shin],
        ankle: map[foot],
        shoulder: map[arm],
        elbow: map[fore],
        wrist: map[hand],
      })
      link(hip, arm, 0.493)
      link(hip, 'arm' + -s, 0.567, 0.48)
      link(hip, 'sternum', 0.336, 0.65)
      link(arm, 'sternum', 0.303, 0.8)
      link(arm, 'skull', 0.333, 0.78)
      link(hip, shin, 0.43)
      link(shin, foot, 0.43)
      link(arm, fore, 0.302)
      link(fore, hand, 0.324)
      link(hip, foot, 0.52, 0.86, true)
      link(arm, hand, 0.316, 0.8, true)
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
    link('foot-1', 'foot1', 0.59, 0.53, false, true)
    link('shin-1', 'shin1', 0.4, 0.46, false, true)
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
    const crouch = clamp((0.9 - this.targets.waist.y) / 0.2, 0, 1)
    this.supportLimit = 0.3 - this.yieldFactor * (0.03 + 0.15 * crouch)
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
    return !this.settled && this.elapsed < 0.85 && (!this.landed || this.elapsed - this.contactTime < 0.23)
  }

  strike(h) {
    this.tipping = null
    const initial = h === this.hit
    if (!h.hits || h.hits.length === 1) return this.applyContact(h, initial, 1)
    // Blend rotations and distribute a single impulse budget across the
    // contacts. Each one contributes its own r × J about the same centre.
    for (const c of h.hits)
      this.applyContact(
        { ...h, part: c.part, limb: c.side, point: c.point, angle: c.angle, slope: c.slope },
        initial,
        c.weight,
      )
  }

  applyContact(h, initial, weight) {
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
    // Loss of support determines the initial rotation separately from
    // the bullet's linear impulse. Later rounds add only their own spin.
    const speed = Math.max(initial ? 2.2 : 0, (3.86 * h.power) / (0.48 + h.power))
    const pitch = up.clone().cross(d)
    const moment = clamp(torque.dot(pitch) * 1.64, -1.46, 1.46)
    // A single torso zone. Vary the lever continuously along the trunk
    // instead of giving the belly and pelvis their own damage rules.
    let low = 0
    if (h.part === 'chest') {
      const { waist, collar } = this.targets
      const spineAxis = tmp.subVectors(collar, waist)
      const fraction = delta.subVectors(h.point, waist).dot(spineAxis) / Math.max(1e-6, spineAxis.lengthSq())
      low = clamp((0.48 - fraction) / 0.35, 0, 1)
    }
    let turn = moment * speed
    if (initial) {
      if (h.part === 'leg') turn = Math.min(turn, -0.87 * speed)
      if (h.part === 'arm') turn = Math.max(turn, 0.18 * speed)
      if (h.part === 'head' || h.part === 'chest') {
        // A hunched attacker can otherwise stop upright on bent knees.
        // Bias pitch against the lean, capped by the available impulse.
        const lean = Math.max(0, tmp.subVectors(this.targets.waist, this.targets.collar).dot(d))
        const tip = (h.part === 'head' ? 1.1 : 0.88) * speed + 6 * lean + this.yieldFactor * 0.4
        turn = Math.min(4.3, (1.8 + 0.2 * this.yieldFactor) * speed, Math.max(turn, tip))
        turn += (-0.52 * speed - turn) * low
        if (turn > 0 && this.yieldFactor && lean > 0.08) this.tipping = d
      }
    }
    const omega = pitch.multiplyScalar(turn)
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
      if (h.part === 'chest') {
        if (name === 'sternum') local = 1.41 - 0.69 * low
        if (name.startsWith('hip')) local = 1.45 * low
        if (name.startsWith('arm')) {
          local = 0.62 * (1 - low)
          v.y -= 0.42 * speed * low
        }
      }
      // Concentrate the hit near the actual point on the limb. A hand
      // shot pulls the elbow along, whereas a shoulder shot turns the ribs.
      if (local && (h.part === 'arm' || h.part === 'leg')) {
        local *= 0.93 + 0.34 * Math.exp(-p.distanceToSquared(h.point) / 0.054)
      }
      v.addScaledVector(impulse, speed * local)
      if (h.part === 'leg' && name.startsWith('hip')) v.y -= 0.32 * speed
      // A small axial push separates the knees from the line of support.
      if (initial && name.startsWith('shin'))
        v.addScaledVector(side, (name === 'shin1' ? 1 : -1) * (0.29 + 0.18 * h.strength))
      // Keep the unstruck half moving through the last stride. Subtracting
      // the mean below makes this a relative motion, not extra translation.
      if (initial && h.gaitX != null) {
        const lower = name.startsWith('shin') || name.startsWith('foot')
        const lowHit = h.part === 'leg' || low > 0.5
        if (lower !== lowHit) {
          v.x += h.gaitX
          v.z += h.gaitZ
        }
      }
      mean.addScaledVector(v, 1 / n.inv)
    }
    // Separate internal motion from translation. The mass-weighted sum
    // of changes is exactly the strike impulse, independent of which
    // limb leads. Add to the CURRENT velocities, including previous hits.
    mean.divideScalar(this.mass)
    const translation = impulse.multiplyScalar(h.momentum / this.mass).sub(mean)
    for (const n of this.nodes) n.v.addScaledVector(n.kick, weight).addScaledVector(translation, weight)
  }

  advance(seconds) {
    // Fixed substeps prevent a low rendering rate from changing the result.
    if (this.settled) return
    const start = this.ticks
    while (this.ticks < maxTicks) {
      // Only compress a prolonged loss of balance while still upright.
      // Ease back to normal on the way down, before impact and friction.
      const hang = this.landed ? 0 : clamp((this.ticks * step - this.supportLimit) * 6, 0, 2)
      const upright = clamp((this.points.skull.y - 0.38) / 0.64, 0, 1)
      const next = this.elapsed + step / (this.rate * (1 + hang * upright))
      if (next > seconds + 1e-9) break
      this.elapsed = next
      this.integrate()
      this.ticks++
      if (
        this.ticks >= 192 &&
        this.dampingTick != null &&
        !this.sliding &&
        this.nodes.every((n) => n.p.distanceToSquared(n.prev) < 0.006 ** 2)
      ) {
        this.settled = true
        break
      }
    }
    if (this.ticks === maxTicks) this.settled = true
    if (this.ticks !== start) this.updateTargets()
  }

  integrate() {
    const { nodes, links, points, hit } = this
    const t = this.ticks * step
    // As the knees give way, the shoes and palms can slip instead of
    // locking the upper body over a planted limb.
    const yieldWeight = this.dampingTick != null ? 0 : this.yieldFactor * clamp(t / 0.14, 0, 1)
    const drag = this.dampingTick != null && t > 0.69 ? 0.952 : 0.993
    // An attacker leaning deeply forward can rock back to vertical on
    // both knees. Keep the shoulders turning over the buckling hips until
    // gravity takes over. The equal and opposite impulses add no drift.
    if (this.tipping && !this.landed && t > 0.075 && t < 0.49) {
      const d = this.tipping
      for (const { hip, shoulder } of this.limbs) {
        const tilt = tmp.subVectors(shoulder.p, hip.p).dot(d)
        const rate = tmp.subVectors(shoulder.v, hip.v).dot(d)
        const drive = clamp(1.65 - rate, 0, 24 * step) * clamp((0.33 - tilt) / 0.13, 0, 1)
        const impulse = (drive * this.yieldFactor) / (hip.inv + shoulder.inv)
        hip.v.addScaledVector(d, -impulse * hip.inv)
        shoulder.v.addScaledVector(d, impulse * shoulder.inv)
      }
    }
    meanVelocity(nodes, drift)
    if (
      this.ticks === 0 &&
      hit.range != null &&
      hit.part !== 'leg' &&
      this.limbs.some(({ ankle }) => ankle.p.y <= ankle.radius + 0.015)
    )
      pushOff(nodes, hit, drift)
    drift.y = 0
    let budget = 0
    for (const n of nodes) {
      n.prev.copy(n.p)
      n.v.y -= 9.81 * step
      budget += n.v.lengthSq() / n.inv
      n.p.addScaledVector(n.v, step)
    }
    // Keep one anatomical frame throughout a substep. Rebuilding it
    // after every joint correction feeds hip twist back into the knees.
    spine.copy(points['arm-1']).add(points.arm1).sub(points['hip-1']).sub(points.hip1).normalize()
    cross.subVectors(points.arm1, points['arm-1']).add(points.hip1).sub(points['hip-1'])
    forward.crossVectors(cross, spine).normalize()
    cross.crossVectors(spine, forward)
    // Let a struck arm fold sooner so the elbow cannot prop up the chest.
    const releaseStart = (hit.part === 'arm' ? 0.38 : 0.58) - this.yieldFactor * 0.2
    const release = clamp(((this.dampingTick ?? this.ticks) * step - releaseStart) * 0.67, 0, 0.27)
    const slack = 0.052 + 0.042 * Math.min(0.6, t) + release
    for (let iter = 0; iter < 7; iter++) {
      for (const { a, b, length, stiffness, minimum, maximum } of links) {
        delta.subVectors(b.p, a.p)
        const len = delta.length()
        if (len < 1e-6 || (minimum && len >= length) || (maximum && len <= length)) continue
        delta.multiplyScalar(((len - length) * stiffness) / (len * (a.inv + b.inv)))
        a.p.addScaledVector(delta, a.inv)
        b.p.addScaledVector(delta, -b.inv)
      }
      // A soft hinge builds up over the first few frames so a bent attack
      // pose can unwind without being wrenched straight at the instant of death.
      const k = 0.33 * Math.min(1, (t + step) / 0.115)
      for (const { s, start, hip, knee, ankle, shoulder, elbow, wrist } of this.limbs) {
        // Under the weight of a side fall, a planted elbow folds out
        // instead of holding the shoulder up like a rigid post.
        if (
          this.dampingTick == null &&
          hit.part === 'arm' &&
          hit.limb === s &&
          elbow.p.y < elbow.radius + 0.02 &&
          hip.p.y < 0.4
        ) {
          limitSpan(shoulder, elbow, up, -0.064, 0.302, 0.21)
        }
        axis.copy(cross).multiplyScalar(s)
        limitSpan(hip, knee, axis, -0.024, 0.105, k)
        limitSpan(hip, ankle, axis, -0.038, 0.182, k)
        limitSpan(hip, knee, spine, -0.43, -0.13, k)
        limitSpan(hip, knee, forward, -0.146, 0.4, k)
        hinge(hip, knee, ankle, axis, -0.03, 0.025, k)
        hinge(hip, knee, ankle, forward, -0.345, -0.008, k)
        // Elbows can spread and fold inwards. Keep the upper arm away
        // from the ribs and prevent flinging wrists behind the shoulder.
        limitSpan(shoulder, elbow, axis, -0.05, 0.202, k)
        limitSpan(shoulder, wrist, axis, -0.262, 0.327, k)
        limitSpan(shoulder, elbow, forward, -0.154, 0.303, k)
        limitSpan(shoulder, wrist, forward, -0.125, 0.626, k)
        limitSpan(
          shoulder,
          elbow,
          spine,
          Math.max(-0.302, start - slack),
          Math.min(0.16 + 0.45 * release, start + slack),
          k,
        )
        hinge(shoulder, elbow, wrist, forward, -0.042, 0.265, k)
        hinge(shoulder, elbow, wrist, axis, -0.199, 0.055, k)
      }
      // A body rolling onto its arm is supported by the elbow/rib cage.
      // Limit axial roll as the shoulder descends, keeping the loaded
      // shoulder below its opposite rather than rolling over it.
      if (hit.part === 'arm') {
        const low = points['arm' + hit.limb],
          high = points['arm' + -hit.limb]
        // Relax the forced roll once the shoulder takes the load. Holding
        // the initial tilt can lock a raised elbow underneath the chest.
        const relax = 1 - 0.29 * clamp((t - 0.5) / 0.47, 0, 1)
        const weight = clamp((1.26 - low.y) / 0.78, 0, 1) * Math.min(1, t / 0.31) * relax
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
          if ((p.x === l && drift.x > 0) || (p.x === r && drift.x < 0)) drift.x = 0
          if ((p.z === b && drift.z > 0) || (p.z === f && drift.z < 0)) drift.z = 0
        }
      }
    }
    let touching = false,
      torsoContact = false
    let energy = 0
    for (const { p, prev, v, radius, inv } of nodes) {
      const vy = v.y
      v.subVectors(p, prev).multiplyScalar(drag / step)
      // Allow a centimetre of contact tolerance for a shoulder supported
      // by its folded arm. Actual floor friction still needs a loaded limb.
      if (radius > 0.12 && p.y <= radius + 0.01) torsoContact = true
      if (p.y <= radius + 0.001) {
        touching = true
        const friction = clamp(1 - (0.72 * Math.abs(vy)) / (Math.hypot(v.x, v.z) + 0.01), 0.38, 0.91)
        const grip = friction + (1 - friction) * yieldWeight * 0.72
        v.x *= grip
        v.z *= grip
        v.y = vy < -1.6 ? -vy * 0.087 : 0
      }
      v.clampLength(0, 11)
      energy += v.lengthSq() / inv
    }
    // The torso may rest on both forearms or land sideways on one elbow.
    // Count the load transfer once, even if the shoulder touches later.
    if (
      !this.landed &&
      touching &&
      (torsoContact ||
        this.limbs.every(({ hip, shoulder }) => hip.p.y < 0.26 && shoulder.p.y < 0.3) ||
        this.limbs.some(
          ({ hip, shoulder, elbow }) =>
            hip.p.y < 0.31 && shoulder.p.y < 0.35 && elbow.p.y <= elbow.radius + 0.001,
        ))
    ) {
      this.landed = true
      this.contactTick = this.ticks
      this.contactTime = this.elapsed
    }
    // Allow the loaded elbow to bend until the shoulder drops. If a
    // wall prevents that, start damping after the initial roll anyway.
    if (
      this.landed &&
      this.dampingTick == null &&
      (hit.part !== 'arm' || points['arm' + hit.limb].y < 0.18 || this.elapsed - this.contactTime > 0.55)
    )
      this.dampingTick = this.ticks
    // Contact damping settles each limb, but should brake the whole body
    // only once. Preserve the ray's horizontal momentum until the torso
    // lands or the knees and hands start supporting its weight.
    const speed = drift.length()
    const supported = this.landed || (touching && t >= supportTime && points.sternum.y < 0.5)
    if (speed) drift.multiplyScalar(brake(speed, supported) / speed)
    this.sliding = drift.lengthSq() > 0.0004
    meanVelocity(nodes, tmp).y = 0
    // Replace the solver's average, without adding a second impulse.
    // Reserve its kinetic energy before limiting the remaining motion.
    energy = Math.max(0, energy - this.mass * tmp.lengthSq())
    budget = Math.max(0, budget - this.mass * drift.lengthSq())
    for (const n of nodes) n.v.sub(tmp)
    const scale = energy > budget ? Math.sqrt(budget / energy) : 1
    for (const n of nodes) n.v.multiplyScalar(scale).add(drift)

    // Dissipate motion relative to the parent bone, not overall recoil.
    const resistance =
      this.dampingTick != null ? 0.32 : 0.099 - this.yieldFactor * 0.042 * clamp(1 - t / 0.28, 0, 1)
    for (const { hip, knee, ankle, shoulder, elbow, wrist } of this.limbs) {
      damp(hip, knee, resistance * 0.55)
      damp(knee, ankle, resistance)
      damp(shoulder, elbow, resistance * 0.75)
      damp(elbow, wrist, resistance)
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
  model.position.subVectors(hips, root.position)
  pelvis.position.set(0, 0, 0)
  frame(pelvis.quaternion, p['hip-1'], p.hip1)
  frame(chest, p['arm-1'], p.arm1)
  body.quaternion.copy(pelvis.quaternion).invert().multiply(chest)
  // Relax the face and fingers over the first part of the fall.
  const relax = Math.min(1, ragdoll.ticks / 30)
  if (!ragdoll.initialPose)
    ragdoll.initialPose = {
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
  head.position.z = ragdoll.initialPose.z * (1 - relax) + 0.044 * relax
  actor.jaw.rotation.x = ragdoll.initialPose.jaw * (1 - relax) + 0.127 * relax
  for (const [i, l] of limbs.entries())
    l.knuckles.rotation.z = ragdoll.initialPose.curl[i] * (1 - relax) - l.s * 0.31 * relax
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
    const start = ragdoll.initialPose.limbs[i]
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
