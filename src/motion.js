// Distances are in world metres. Feet remain planted in world space during
// contact, even if the player changes aim while passing over the planted foot.
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const mix = (a, b, t) => a + (b - a) * t
const curve = (t) => t * t * (3 - 2 * t)
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

function footprint(a, g, f, lead) {
  const heading = g.hips + clamp(g.turnRate * lead * 0.4, -0.29, 0.29)
  const c = Math.cos(heading),
    s = Math.sin(heading)
  const width = f.side * ((a.monster ? 0.096 : 0.117) + 0.092 * Math.abs(g.side))
  // Stagger the feet during lateral travel so the trailing leg can pass
  // behind the leading one. Walking backward preserves the shooting stance.
  const stagger = f.side * (0.039 + 0.033 * Math.abs(g.side))
  f.tx = a.x + width * c + stagger * s + g.vx * lead
  f.tz = a.z - width * s + stagger * c + g.vz * lead
  f.heading = heading + f.side * 0.087
}
export function startPose(a) {
  const g = {
    hips: a.angle,
    aim: a.angle,
    gun: a.angle,
    phase: 0,
    weight: 0,
    vx: 0,
    vz: 0,
    front: 0,
    side: 0,
    bank: 0,
    turnRate: 0,
    drive: 0,
    load: 0,
    passing: 0,
    armDrive: 0,
    stepLift: 0,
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
  f.toAngle = f.fromAngle = f.angle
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
  f.toAngle += wrap(f.heading - f.toAngle)
  f.angle = mix(f.fromAngle, f.toAngle, t)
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
  if (first && !g.feet.some((f) => f.swing) && !first.swing) {
    lift(first)
    first.settle = 0.001
  }
  for (const f of g.feet)
    if (f.swing) {
      f.settle += dt * (6.8 + Math.min(6, Math.abs(g.turnRate)))
      if (f.settle >= 1) {
        land(f)
        f.settle = 0
      } else {
        sweep(f, f.settle, 0.051, 0.25)
        const c = Math.cos(g.hips),
          s = Math.sin(g.hips)
        const outward = Math.sin(f.settle * Math.PI) * Math.min(0.097, Math.abs(g.turnRate) * 0.013) * f.side
        f.x += outward * c
        f.z -= outward * s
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
  // A smooth turn begins at the gaze and propagates to the shoulders,
  // pelvis, then the next step. Never rotate a support foot with the mouse.
  const limit = dt * (a.monster ? 8 : 16)
  const look = wrap(g.aim + clamp(aimDiff * (1 - Math.exp(-dt * (a.monster ? 16 : 36))), -limit, limit))
  const front = Math.sin(look) * x + Math.cos(look) * z
  const side = Math.cos(look) * x - Math.sin(look) * z
  const desired = look + (moving ? side * (0.36 + 0.49 * front) : 0)
  const turn = wrap(desired - g.hips)
  const targetRate = clamp(turn * (moving ? 13 : 10), -9, 9)
  g.turnRate = mix(g.turnRate, targetRate, 1 - Math.exp(-dt * 30))
  g.bank = mix(g.bank, g.turnRate / 9, 1 - Math.exp(-dt * 14))
  g.hips = wrap(g.hips + g.turnRate * dt)
  g.aim = wrap(g.hips + clamp(wrap(look - g.hips), -0.98, 0.98))
  // Let the wrists lead a flick without snapping the entire spine
  // or repeatedly jerking the weapon each time an automatic gun fires.
  const lead = clamp(wrap(a.angle - g.gun) * (1 - Math.exp(-dt * 78)), -22 * dt, 22 * dt)
  g.gun = wrap(g.aim + clamp(wrap(g.gun + lead - g.aim), -0.46, 0.46))
  g.front = mix(g.front, moving ? front : 0, rate)
  g.side = mix(g.side, moving ? side : 0, rate)
  g.weight = mix(g.weight, Math.min(1, speed / (a.monster ? 1.45 : 3.3)), 1 - Math.exp(-dt * 12))
  if (!moving) {
    settle(a, g, dt)
    g.moving = false
    coordinate(g, dt)
    return
  }
  const hz = Math.min(
    2.72,
    (a.style?.cadence ?? 1) * (0.58 + 0.286 * speed + 0.21 * Math.sqrt(speed) + 0.315 * Math.abs(side)),
  )
  // Shorten the support phase before a tight turn so the planted ankle
  // releases before the other hip moves across it.
  const lateralSpeed = Math.abs(Math.cos(g.hips) * x - Math.sin(g.hips) * z)
  const turning = Math.abs(g.turnRate) / 9
  const stride = (0.586 - 0.238 * Math.max(Math.abs(side), lateralSpeed)) * (1 - 0.32 * turning)
  const contact = clamp((stride * hz) / speed, 0.115, 0.575)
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
      const limp =
        a.style?.name === 'limper' && f.side === (a.variant % 2 ? 1 : -1) ? 0.21 : (a.style?.lift ?? 1)
      const height = limp * (0.057 + Math.min(v, 5.45) * (0.031 - 0.013 * Math.abs(g.side)))
      sweep(f, u, height, g.front)
      // During a side shuffle the free leg follows the moving pelvis.
      // Keep the supporting foot anchored and avoid crossing the shins.
      const c = Math.cos(g.hips),
        s = Math.sin(g.hips)
      const lateral = f.side * ((f.x - a.x) * c - (f.z - a.z) * s)
      const ease = curve(Math.min(1, u * 5, (1 - u) * 5))
      const correction = f.side * (clamp(lateral, 0.084, 0.405) - lateral) * ease
      f.x += c * correction
      f.z -= s * correction
      f.pitch += f.fromPitch * (1 - u) ** 3
    }
  }
  const [left, right] = g.feet
  const c = Math.cos(g.hips),
    s = Math.sin(g.hips)
  const gap = (right.x - left.x) * c - (right.z - left.z) * s
  if (gap < 0.113) {
    // Only adjust the free leg. When both feet are airborne, favour
    // the higher one, which is further from a landing or push-off.
    const l = left.swing ? left.height + 0.005 : 0,
      r = right.swing ? right.height + 0.005 : 0
    const shift = (0.113 - gap) / (l + r || 1)
    left.x -= l * shift * c
    left.z += l * shift * s
    right.x += r * shift * c
    right.z -= r * shift * s
  }
  coordinate(g, dt)
}

// Measure the actual foot separation instead of running a second oscillator
// for the arms. A blocked stride, backpedal or change in cadence stays in phase.
function coordinate(g, dt) {
  const [l, r] = g.feet,
    c = Math.cos(g.hips),
    s = Math.sin(g.hips)
  const forward = (l.x - r.x) * s + (l.z - r.z) * c
  const lateral = (r.x - l.x) * c - (r.z - l.z) * s
  const energy = 1 - Math.exp(-dt * 54)
  const drive = clamp((forward + 0.078) / 0.655, -1, 1) * g.weight
  const load = clamp((r.height - l.height) / 0.145, -1, 1)
  g.drive = mix(g.drive, drive, energy)
  g.armDrive = mix(g.armDrive, drive, 1 - Math.exp(-dt * 32))
  g.passing = mix(g.passing, clamp((lateral - 0.325) / 0.4, -1, 1) * Math.abs(g.side), energy)
  g.load = mix(g.load, load, energy)
  g.stepLift = mix(g.stepLift, clamp((r.height + l.height) * 5.4, 0, 1), energy)
}
