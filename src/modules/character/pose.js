export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
export const mix = (a, b, t) => a + (b - a) * t
export const curve = (t) => t * t * (3 - 2 * t)
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// Kinematics only. The GLB tracks own all joint poses and foot positions.
export function startPose(a) {
  return {
    hips: a.angle,
    aim: a.angle,
    gun: a.angle,
    phase: 0,
    runWeight: 0,
    stepScale: 1,
    vx: 0,
    vz: 0,
    front: 0,
    side: 0,
    turnRate: 0,
    idle: 0,
    moving: false,
    stopping: false,
  }
}

export function measure(g, dx, dz, dt) {
  const speed = Math.hypot(dx, dz) / dt
  const rate = 1 - Math.exp(-dt * 19)
  g.vx = mix(g.vx, dx / dt, rate)
  g.vz = mix(g.vz, dz / dt, rate)
  g.moving = speed > 0.045
  return { speed, rate, moving: g.moving }
}
