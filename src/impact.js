const impulses = {
  Pistol: 0.52,
  SMG: 0.49,
  Rifle: 0.76,
  Revolver: 0.93,
  Shotgun: 1.18,
  Carbine: 1.04,
  LMG: 0.85,
  Bat: 0.73,
  'Fire axe': 0.91,
}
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
export function reaction(a, p, angle, offset, clearance) {
  // Store coordinates at the hit, before applying any knockback. The local
  // direction stays independent of facing, even for a hit from behind.
  const power = impulses[p.weapon] ?? 0.74
  const side = Math.sin(angle - a.pose.hips),
    front = Math.cos(angle - a.pose.hips)
  const spin = Math.max(-0.58, Math.min(0.58, offset * 1.28 + side * 0.13))
  const lethal = a.hp <= 0
  const distance = lethal ? 0.28 + 0.55 * power : 0.045 + 0.064 * power
  const room = clearance(a.x, a.z, angle, distance + 0.06)
  const travel = Math.max(0, Math.min(distance, room - 0.06))
  const deflect = lethal ? landingOffset(a, angle, travel, spin, clearance) : 0
  return {
    angle,
    deflect,
    side,
    front,
    power,
    spin,
    travel,
    time: 0,
    lethal,
    duration: lethal ? 0.99 - 0.19 * power : 0.245,
    x: a.x,
    z: a.z,
  }
}

// A short impulse, yielding knees, accelerating rotation under gravity, then
// one small rebound. All channels are constant once the body has settled.
export function impactFrame(hit) {
  const t = sat(hit.time / hit.duration)
  const recoil =
    smooth(t / (hit.lethal ? 0.092 : 0.29)) *
    (1 - smooth((t - (hit.lethal ? 0.105 : 0.31)) / (hit.lethal ? 0.39 : 0.69)))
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
      slide: 1 - (1 - t) ** 3,
    }
  const fall = sat((t - 0.078) / (landingTime - 0.078))
  const angle = Math.atan2(hit.side, hit.front) + hit.deflect * smooth((t - 0.128) / 0.412)
  const side = Math.sin(angle),
    front = Math.cos(angle)
  const tip = fall ** 1.64
  const tail = sat((t - landingTime) / (1 - landingTime))
  const bounce = Math.sin(Math.PI * tail) * (1 - tail)
  const buckle = smooth((t - 0.068) / 0.341) * (1 - smooth((t - 0.44) / 0.31))
  const loose = smooth((t - 0.24) / 0.62)
  const slide = 0.69 * (1 - (1 - sat(t / 0.54)) ** 3) + 0.31 * smooth((t - 0.33) / 0.65)
  return { side, front, recoil, fall, buckle, loose, tip, bounce, slide }
}
export function displace(a, dt, move) {
  const hit = a.impact
  if (!hit || hit.time >= hit.duration) return
  const prev = impactFrame(hit).slide
  hit.time = Math.min(hit.duration, hit.time + dt)
  const delta = (impactFrame(hit).slide - prev) * hit.travel
  move(delta * Math.sin(hit.angle), delta * Math.cos(hit.angle))
}
