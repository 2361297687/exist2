import { bodyMass, slidePath } from './ragdoll.js'

const sat = (x) => Math.max(0, Math.min(1, x))
const smooth = (x) => {
  const u = sat(x)
  return u * u * (3 - 2 * u)
}

export const landingTime = 0.771

// Gameplay scale: convert weapon power to impulse, then J / m to a velocity
// change. Distance decay follows quadratic drag (dv/dx = -v / length).
const falloffLength = 9.5
const impulseScale = 128
const braking = 7.3 // maximum deceleration from foot contact, m/s²

export function transfer(a, hit) {
  const old = a.impact
  const staggered = old && !old.lethal && old.time < old.duration
  // The feet support vertical load. Only the horizontal projection
  // contributes to stagger while the victim is still standing.
  const speed = hit.momentum / (bodyMass * Math.hypot(1, hit.slope))
  // Carry real residual velocity through the transition. During stagger
  // the foot solver already follows the shove, so don't count gait twice.
  // A charging leg buckles before the foot can brake. Carry more of
  // the runner's existing forward speed into this nonlethal stumble.
  const carry = a.stumble && !hit.lethal ? 0.72 : 0.16
  hit.vx = staggered ? old.pushX : carry * a.pose.vx
  hit.vz = staggered ? old.pushZ : carry * a.pose.vz
  if (hit.lethal) {
    if (!staggered) {
      hit.vx = hit.gaitX = 0.42 * a.pose.vx
      hit.vz = hit.gaitZ = 0.42 * a.pose.vz
    }
    // A stumble can carry a runner toward the shooter even faster than
    // normal gait. Cap only the opposing component, regardless of its
    // source. Preserve lateral motion and the push from earlier rounds.
    const dx = Math.sin(hit.angle),
      dz = Math.cos(hit.angle)
    const absorbed = Math.min(0, hit.vx * dx + hit.vz * dz + 0.16 * speed)
    hit.vx -= dx * absorbed
    hit.vz -= dz * absorbed
  } else {
    hit.pushX = hit.vx + Math.sin(hit.angle) * speed
    hit.pushZ = hit.vz + Math.cos(hit.angle) * speed
    const magnitude = Math.hypot(hit.pushX, hit.pushZ)
    hit.duration = Math.max(hit.duration, magnitude / braking)
    hit.travel = 0.5 * magnitude * hit.duration
    if (staggered) hit.residual = impactFrame(old).pose
  }
}
// Keep the short impulse on the bullet ray. If there's no room to lie
// flat, let the upper body crumple toward the nearest free side instead.
function landingOffset(a, angle, travel, spin, clearance) {
  const x = a.x + travel * Math.sin(angle),
    z = a.z + travel * Math.cos(angle)
  const preferred = spin < 0 ? -1 : 1
  if (clearance(x, z, angle, 1.82) >= 1.82) return 0
  for (let i = 1; i <= 12; i++) {
    for (const sign of [preferred, -preferred]) {
      const delta = (sign * i * Math.PI) / 12
      if (clearance(x, z, angle + delta, 1.82) >= 1.82) return delta
    }
  }
  return 0
}
function shotPower(impulse, range, killingBlow, share) {
  if (range == null) return impulse
  if (share <= 0) return 0
  const muzzle = 1.64 * impulse
  if (!killingBlow) return share * muzzle * Math.exp(-range / falloffLength)
  // A lethal hit removes support once per victim, even if only one pellet
  // connects. Keep this minimum separate from the pellet-dependent kick.
  // A partial pattern stays below a full shell at the same distance.
  const floor = 0.335 + 0.07 * impulse
  const extra = (Math.max(0.86, muzzle) - floor) * Math.exp(-range / 7.2)
  return floor + extra * Math.sqrt(share)
}

export function reaction(a, impulse, range, angle, offset, clearance, slope = 0, share = 1, lethalScale = 1) {
  const lethal = a.hp <= 0
  const killingBlow = lethal && !a.ragdoll
  const power =
    shotPower(impulse, range, killingBlow, share) * (killingBlow ? lethalScale : 1) * (a.tuning?.impulse ?? 1)
  const strength = smooth((power - 0.29) / 1.38)
  // Measure the impact in the victim’s original facing before any movement.
  const side = Math.sin(angle - a.pose.hips),
    front = Math.cos(angle - a.pose.hips)
  const spin = Math.max(-0.58, Math.min(0.58, offset * 1.28 + side * 0.13))
  const duration = lethal ? 0.52 - 0.24 * strength : 0.245
  const momentum = impulseScale * power
  const glide =
    lethal && !a.rig
      ? slidePath(
          momentum / (bodyMass * Math.hypot(1, slope)),
          strength,
          duration * landingTime,
          a.tuning?.slide,
        )
      : null
  const distance = glide ? glide.path.at(-1) : lethal ? 0.07 + 0.72 * power : 0
  const room = lethal ? clearance(a.x, a.z, angle, distance + 0.06) : 0
  const travel = Math.max(0, Math.min(distance, room - 0.06))
  const deflect = lethal ? landingOffset(a, angle, travel, spin, clearance) : 0
  return {
    angle,
    range,
    strength,
    deflect,
    side,
    front,
    power,
    momentum,
    glide,
    spin,
    travel,
    time: 0,
    lethal,
    duration,
    x: a.x,
    z: a.z,
  }
}

// Local rotations in the standing pose. Carry the last offsets through
// the next recoil so the struck limb won't snap to rest between rounds.
function flinch(hit, recoil) {
  if (hit.hits?.length > 1) {
    const combined = {}
    for (const c of hit.hits) {
      const delta = c.angle - hit.angle
      const pose = flinch(
        {
          ...hit,
          hits: null,
          part: c.part,
          limb: c.side,
          spin: Math.max(
            -0.58,
            Math.min(
              0.58,
              ((hit.x - c.point.x) * Math.cos(c.angle) - (hit.z - c.point.z) * Math.sin(c.angle)) * 1.28,
            ),
          ),
          front: hit.front * Math.cos(delta) - hit.side * Math.sin(delta),
          side: hit.side * Math.cos(delta) + hit.front * Math.sin(delta),
        },
        recoil,
      )
      for (const key in pose) combined[key] = (combined[key] || 0) + pose[key] * c.weight
    }
    return combined
  }
  const force = recoil * Math.min(1.48, hit.power)
  const front = hit.front * force,
    side = hit.side * force
  const lean = hit.part === 'leg' ? -0.12 : 0.33
  const pose = {
    lean: front * lean,
    twist: 0.72 * hit.spin * force,
    bank: -side * lean,
    nod: (hit.part === 'head' ? 0.32 : 0.095) * front,
    tilt: -0.19 * side,
  }
  for (const s of [-1, 1]) {
    const arm = hit.part === 'arm' && hit.limb === s ? 0.49 : 0.14
    pose['armX' + s] = -arm * front
    pose['armZ' + s] = -arm * side
    const leg = hit.part === 'leg' && hit.limb === s ? force : 0
    pose['thighX' + s] = -0.23 * hit.front * leg
    pose['thighZ' + s] = 0.16 * hit.side * leg
    pose['shin' + s] = 0.16 * leg
  }
  if (hit.residual) {
    const weight = 1 - smooth(hit.time / 0.085)
    for (const key in pose) pose[key] += weight * hit.residual[key]
  }
  return pose
}

// A short impulse, yielding knees, accelerating rotation under gravity, then
// one small rebound. All channels are constant once the body has settled.
export function impactFrame(hit) {
  const t = sat(hit.time / hit.duration)
  const peak = hit.lethal ? 0.12 : 0.059 / hit.duration
  const recoil = smooth(t / peak) * (1 - smooth((t - peak) / (hit.lethal ? 0.37 : 1 - peak)))
  if (!hit.lethal)
    return {
      side: hit.side,
      front: hit.front,
      recoil,
      pose: flinch(hit, recoil),
      fall: 0,
      buckle: 0,
      loose: 0,
      tip: 0,
      bounce: 0,
      slide: displacement(t, hit),
    }
  const k = hit.strength
  // Weak hits fold the knees first. Hard hits accelerate the upper body
  // immediately, taking the feet off the ground before the hips catch up.
  const onset = 0.13 - 0.094 * k
  const fall = sat((t - onset) / (landingTime - onset))
  const angle = Math.atan2(hit.side, hit.front) + hit.deflect * smooth((t - 0.128) / 0.412)
  const side = Math.sin(angle),
    front = Math.cos(angle)
  const tip = fall ** (2.12 - 0.85 * k)
  const tail = sat((t - landingTime) / (1 - landingTime))
  const bounce = Math.sin(Math.PI * tail) * (1 - tail) * (0.36 + 1.06 * k)
  const buckle = smooth((t - 0.068) / 0.341) * (1 - smooth((t - 0.44) / 0.31))
  const loose = smooth((t - 0.255 + 0.073 * k) / 0.6)
  const lift = t < 0.63 ? 0.135 * k * k * Math.sin((Math.PI * t) / 0.63) ** 2 : 0
  const sweep = t > 0.08 && t < 0.74 ? Math.sin((Math.PI * (t - 0.08)) / 0.66) : 0
  const slide = displacement(t, hit)
  return { side, front, recoil, fall, buckle, loose, tip, bounce, slide, lift, sweep, t }
}

function displacement(t, hit) {
  if (!hit.lethal) return 1 - (1 - t) ** 2
  const burst = 0.51 + 0.31 * hit.strength
  return (
    burst * (1 - (1 - sat(t / (0.61 - 0.13 * hit.strength))) ** 2.35) +
    (1 - burst) * smooth((t - 0.26) / 0.72)
  )
}
function travelAt(hit, time) {
  if (!hit.glide) return displacement(time / hit.duration, hit) * hit.travel
  const { dt, path } = hit.glide
  const t = Math.min(time / dt, path.length - 1)
  const i = Math.floor(t)
  return Math.min(hit.travel, path[i] + (t - i) * (path[Math.ceil(t)] - path[i]))
}

export function displace(a, dt, move) {
  const hit = a.impact
  if (!hit) return
  const duration = Math.max(hit.duration, hit.glide?.duration ?? 0)
  if (hit.time >= duration) return
  if (!hit.lethal) {
    // The feet regain balance over the stagger. Integrate the linearly
    // decreasing velocity exactly, including a partial last step.
    const left = hit.duration - hit.time
    const elapsed = Math.min(dt, left)
    hit.time = Math.min(hit.duration, hit.time + dt)
    const remaining = 1 - elapsed / left
    const scale = 0.5 * elapsed * (1 + remaining)
    const dx = hit.pushX * scale,
      dz = hit.pushZ * scale
    const { x, z } = a
    move(dx, dz)
    // Remove only the blocked velocity component when sliding along a wall.
    hit.pushX = Math.abs(a.x - x - dx) < 1e-7 ? hit.pushX * remaining : 0
    hit.pushZ = Math.abs(a.z - z - dz) < 1e-7 ? hit.pushZ * remaining : 0
    return
  }
  const prev = travelAt(hit, hit.time)
  hit.time = Math.min(duration, hit.time + dt)
  const delta = travelAt(hit, hit.time) - prev
  move(delta * Math.sin(hit.angle), delta * Math.cos(hit.angle))
}
