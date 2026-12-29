// Distances are in world metres. Feet remain planted in world space during
// contact, even if the player changes aim while passing over the planted foot.
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const mix = (a, b, t) => a + (b - a) * t
const curve = (t) => t * t * (3 - 2 * t)
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

function footprint(a, g, f, lead) {
  const c = Math.cos(g.hips),
    s = Math.sin(g.hips)
  const width = f.side * ((a.monster ? 0.096 : 0.117) + 0.092 * Math.abs(g.side))
  // Stagger the feet during lateral travel so the trailing leg can pass
  // behind the leading one. Walking backward preserves the shooting stance.
  const stagger = f.side * (0.039 + 0.033 * Math.abs(g.side))
  f.tx = a.x + width * c + stagger * s + g.vx * lead
  f.tz = a.z - width * s + stagger * c + g.vz * lead
  f.heading = g.hips + f.side * 0.087
}
export function startPose(a) {
  const g = {
    hips: a.angle,
    aim: a.angle,
    phase: 0,
    weight: 0,
    vx: 0,
    vz: 0,
    front: 0,
    side: 0,
    bank: 0,
    feet: [-1, 1].map((side) => ({ side, height: 0, pitch: 0, swing: false, contact: true })),
  }
  for (const f of g.feet) {
    footprint(a, g, f, 0)
    f.x = f.tx
    f.z = f.tz
    f.angle = f.heading
  }
  return g
}
function lift(f) {
  f.fromX = f.x
  f.fromZ = f.z
  f.fromAngle = f.angle
  f.fromHeight = f.height
  f.swing = true
  f.contact = false
  f.fromPitch = f.pitch
}
function land(f) {
  f.x = f.tx
  f.z = f.tz
  f.angle = f.heading
  f.swing = false
  f.contact = true
  f.height = 0
  f.pitch = 0
  f.settle = 0
}
function sweep(f, u, height, direction) {
  const t = curve(u)
  f.x = mix(f.fromX, f.tx, t)
  f.z = mix(f.fromZ, f.tz, t)
  f.angle = f.fromAngle + wrap(f.heading - f.fromAngle) * t
  const arc = Math.sin(u * Math.PI)
  f.height = f.fromHeight * (1 - t) + height * arc * arc
  f.pitch = direction * arc * arc * (0.25 + 0.44 * Math.cos(Math.PI * u))
}

function settle(a, g, dt) {
  // Finish the last stride and step around the planted foot on a standing turn.
  let first = null,
    dist = 0.045
  for (const f of g.feet) {
    footprint(a, g, f, 0)
    const error = Math.hypot(f.tx - f.x, f.tz - f.z) + 0.105 * Math.abs(wrap(f.heading - f.angle))
    if (error > dist) {
      first = f
      dist = error
    }
    if (f.swing && !f.settle) {
      lift(f)
      f.settle = 0.001
    }
  }
  if (first && (!g.feet.some((f) => f.swing) || dist > 0.32) && !first.swing) {
    lift(first)
    first.settle = 0.001
  }
  for (const f of g.feet)
    if (f.swing) {
      f.settle += dt * 6.8
      if (f.settle >= 1) {
        land(f)
        f.settle = 0
      } else {
        sweep(f, f.settle, 0.051, 0.25)
        f.pitch += f.fromPitch * (1 - f.settle) ** 2
      }
    }
}

export function advanceFeet(a, dx, dz, dt) {
  if (a.pose.feet.every((f) => Math.hypot(f.x - a.x, f.z - a.z) > 1.12)) a.pose = startPose(a)
  const g = a.pose
  const speed = Math.hypot(dx, dz) / dt
  const moving = speed > 0.045
  const rate = 1 - Math.exp(-dt * 19)
  g.vx = mix(g.vx, dx / dt, rate)
  g.vz = mix(g.vz, dz / dt, rate)
  const v = Math.hypot(g.vx, g.vz)
  const x = g.vx / Math.max(v, 0.3),
    z = g.vz / Math.max(v, 0.3)
  const aimDiff = wrap(a.angle - g.aim)
  // The simulation always fires along the cursor ray. Soften small turns
  // visually but let a shot or a large flick catch up immediately.
  const limit = dt * (a.monster ? 8 : 23)
  const delta = clamp(aimDiff * (1 - Math.exp(-dt * (a.monster ? 16 : 42))), -limit, limit)
  g.aim = a.kick > 0 && !a.monster ? a.angle : wrap(g.aim + delta)
  const front = Math.sin(g.aim) * x + Math.cos(g.aim) * z
  const side = Math.cos(g.aim) * x - Math.sin(g.aim) * z
  const desired = g.aim + (moving ? side * (0.36 + 0.49 * front) : 0)
  const turn = wrap(desired - g.hips)
  g.bank = mix(g.bank, clamp(turn, -0.72, 0.72), 1 - Math.exp(-dt * 9))
  g.hips = wrap(g.hips + turn * (1 - Math.exp(-dt * (moving ? 15 : 10))))
  g.hips = wrap(g.aim - clamp(wrap(g.aim - g.hips), -0.98, 0.98))
  g.front = mix(g.front, moving ? front : 0, rate)
  g.side = mix(g.side, moving ? side : 0, rate)
  g.weight = mix(g.weight, Math.min(1, speed / (a.monster ? 1.45 : 3.3)), 1 - Math.exp(-dt * 12))
  if (!moving) {
    settle(a, g, dt)
    g.moving = false
    return
  }
  const hz = Math.min(2.72, 0.58 + 0.286 * speed + 0.21 * Math.sqrt(speed) + 0.315 * Math.abs(side))
  const contact = clamp(((0.586 - 0.238 * Math.abs(side)) * hz) / speed, 0.148, 0.575)
  const hold = (contact * 0.5) / hz
  if (!g.moving) {
    const [l, r] = g.feet
    g.phase = ((l.x - r.x) * dx + (l.z - r.z) * dz > 0 ? 0 : 0.5) + contact * 0.54
    for (const f of g.feet) {
      f.swing = false
      f.settle = 0
      f.contact = true
    }
  }
  g.moving = true
  g.phase = (g.phase + dt * hz) % 1
  for (const f of g.feet) {
    const phase = (g.phase + (f.side > 0 ? 0.5 : 0)) % 1
    const touchdown = phase < dt * hz
    if (touchdown || (!f.swing && phase < contact)) {
      if (f.swing) {
        footprint(a, g, f, hold)
        land(f)
      }
      f.contact = true
      // Lift the heel as the other leg swings through.
      const push = curve(clamp((phase / contact - 0.7) / 0.3, 0, 1)) * g.weight
      f.pitch = 0.23 * push * g.front
      f.height = Math.max(0.18 * f.pitch, -0.067 * f.pitch)
    } else {
      if (!f.swing) {
        lift(f)
        f.begin = phase
      }
      const u = clamp((phase - f.begin) / (1 - f.begin), 0, 1)
      footprint(a, g, f, hold + (1 - phase) / hz)
      const limp = a.monster && f.side === (a.variant % 2 ? 1 : -1) ? 0.51 : 1
      const height = limp * (0.057 + Math.min(v, 5.45) * (0.031 - 0.013 * Math.abs(g.side)))
      sweep(f, u, height, g.front)
      // During a side shuffle the free leg follows the moving pelvis.
      // Keep the supporting foot anchored and avoid crossing the shins.
      const c = Math.cos(g.hips),
        s = Math.sin(g.hips)
      const lateral = f.side * ((f.x - a.x) * c - (f.z - a.z) * s)
      const correction = f.side * (clamp(lateral, 0.084, 0.405) - lateral)
      f.x += c * correction
      f.z -= s * correction
      f.pitch += f.fromPitch * (1 - u) ** 3
    }
  }
}
