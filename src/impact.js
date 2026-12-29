const sat = (x) => Math.max(0, Math.min(1, x))
const smooth = (x) => {
  const u = sat(x)
  return u * u * (3 - 2 * u)
}

export const landingTime = 0.771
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
export function reaction(a, impulse, range, angle, offset, clearance) {
  // Attenuate the impulse over the muzzle-to-hit range in metres. Damage
  // stays independent of this curve, including for multi-pellet shots.
  const power = range == null ? impulse : impulse * (0.52 + 1.12 * Math.exp(-range / 4.8))
  const strength = smooth((power - 0.29) / 1.38)
  // Measure the impact in the victim’s original facing before any movement.
  const side = Math.sin(angle - a.pose.hips),
    front = Math.cos(angle - a.pose.hips)
  const spin = Math.max(-0.58, Math.min(0.58, offset * 1.28 + side * 0.13))
  const lethal = a.hp <= 0
  const distance = lethal ? 0.07 + 0.72 * power : 0.025 + 0.079 * power
  const room = clearance(a.x, a.z, angle, distance + 0.06)
  const travel = Math.max(0, Math.min(distance, room - 0.06))
  const deflect = lethal ? landingOffset(a, angle, travel, spin, clearance) : 0
  return {
    angle,
    range,
    strength,
    // Freeze the support leg and attack at the instant of the hit. No
    // animation randomness is sampled while rendering a resting body.
    phase: a.clock * 2.3 + a.pose.phase * Math.PI * 2 + a.variant * 1.73,
    load: a.pose.load,
    drive: a.pose.drive,
    striking: a.action?.hand ?? 0,
    deflect,
    side,
    front,
    power,
    spin,
    travel,
    time: 0,
    lethal,
    duration: lethal ? 0.994 - 0.165 * power : 0.245,
    x: a.x,
    z: a.z,
  }
}

// A short impulse, yielding knees, accelerating rotation under gravity, then
// one small rebound. All channels are constant once the body has settled.
export function impactFrame(hit) {
  const t = sat(hit.time / hit.duration)
  const peak = hit.lethal ? 0.092 / hit.duration : 0.29
  const recoil = smooth(t / peak) * (1 - smooth((t - peak) / (hit.lethal ? 0.37 : 1 - peak)))
  if (!hit.lethal)
    return {
      side: hit.side,
      front: hit.front,
      recoil,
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
  if (!hit.lethal) return 1 - (1 - t) ** 3
  const burst = 0.51 + 0.31 * hit.strength
  return (
    burst * (1 - (1 - sat(t / (0.61 - 0.13 * hit.strength))) ** 2.35) +
    (1 - burst) * smooth((t - 0.26) / 0.72)
  )
}
export function displace(a, dt, move) {
  const hit = a.impact
  if (!hit || hit.time >= hit.duration) return
  const prev = displacement(hit.time / hit.duration, hit)
  hit.time = Math.min(hit.duration, hit.time + dt)
  const delta = (displacement(hit.time / hit.duration, hit) - prev) * hit.travel
  move(delta * Math.sin(hit.angle), delta * Math.cos(hit.angle))
}
