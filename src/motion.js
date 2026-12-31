import { attacks } from './infected.js'

// Distances are in world metres. Feet remain planted in world space during
// contact, even if the player changes aim while passing over the planted foot.
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const mix = (a, b, t) => a + (b - a) * t
const curve = (t) => t * t * (3 - 2 * t)
const brakingRate = 55
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

function footprint(a, g, f, lead) {
  const heading = g.hips + clamp(g.turnRate * lead * 0.4, -0.29, 0.29)
  const c = Math.cos(heading),
    s = Math.sin(heading)
  const width = f.side * ((a.monster ? 0.096 : 0.117) + 0.061 * Math.abs(g.side))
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
    struggle: 0,
    sprint: 0,
    brake: 0,
    push: 0,
    landing: 0,
    idle: 0,
    relaxed: 0,
    stopping: false,
    replant: false,
    lag: 0,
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
}
function sweep(a, f, u, speed, back) {
  const g = a.pose
  const t = curve(u)
  f.x = mix(f.fromX, f.tx, t)
  f.z = mix(f.fromZ, f.tz, t)
  f.toAngle += wrap(f.heading - f.toAngle)
  f.angle = mix(f.fromAngle, f.toAngle, t)
  let height, pitch, peak
  if (a.monster) {
    const limp =
      a.style?.name === 'limper' && f.side === (a.variant % 2 ? 1 : -1) ? 0.21 : (a.style?.lift ?? 1)
    height =
      limp *
      (1 - 0.79 * (a.wounds?.['leg' + f.side] || 0)) *
      (0.045 + Math.min(speed, 5.45) * (0.025 - 0.011 * Math.abs(g.side)))
    pitch = 0.25 + 0.44 * Math.cos(Math.PI * u)
    peak = u
  } else {
    // Recover the heel behind the hips, then extend into the landing.
    // A side step needs less ground clearance than a forward run.
    const run = g.sprint * Math.max(0, g.front)
    height =
      (0.035 + Math.min(speed, 3.82) * 0.016 + 0.083 * run) * (1 - 0.33 * Math.abs(g.side) - 0.18 * back)
    pitch = 0.14 + 0.29 * run + 0.36 * Math.cos(Math.PI * u)
    peak = u + (0.065 + 0.085 * run) * Math.sin(Math.PI * u)
  }
  const arc = Math.sin(peak * Math.PI) ** 2
  // A planted heel may already be lifted. Blend from that height so
  // it doesn't add an extra kick at the top of the player's stride.
  const start = f.fromHeight * (1 - t)
  f.height = a.monster ? start + height * arc : mix(start, height, arc)
  f.pitch = g.front * pitch * arc + f.fromPitch * (1 - u) ** 3
  if (!a.monster) f.height = Math.max(f.height, 0.18 * f.pitch, -0.067 * f.pitch)
}

// Rotate the stance as a single rigid pair around the pelvis. Braking may
// lower an airborne foot, but yaw alone never initiates a new step.
function stand(a, g, lastYaw, dt) {
  const delta = wrap(g.hips - lastYaw)
  const c = Math.cos(delta),
    s = Math.sin(delta)
  const ease = 1 - Math.exp(-dt * 24)
  for (const f of g.feet) {
    footprint(a, g, f, 0)
    const x = f.x - a.x,
      z = f.z - a.z
    f.x = mix(a.x + x * c + z * s, f.tx, ease)
    f.z = mix(a.z + z * c - x * s, f.tz, ease)
    f.angle = f.heading + wrap(f.angle + delta - f.heading) * (1 - ease)
    f.height = Math.max(0, f.height - dt * 2.4)
    f.pitch *= 1 - ease
    if (f.height === 0) f.pitch = 0
    f.swing = false
    f.contact = f.height === 0
    if (Math.hypot(f.x - f.tx, f.z - f.tz) < 0.0001) {
      f.x = f.tx
      f.z = f.tz
      f.angle = f.heading
    }
  }
  g.moving = false
  coordinate(g, dt)
}

// On release the extrapolated walking stride is no longer a valid
// landing target. Keep the supporting foot planted and bring the free
// foot down from its current position over the remaining braking time.
function finishStep(a, g, dx, dz, dt) {
  const remaining = Math.hypot(dx, dz) / (dt * brakingRate)
  const blend = dt / (dt + remaining)
  for (const f of g.feet) {
    if (f.swing) {
      footprint(a, g, f, 0)
      f.x = mix(f.x, f.tx + (dx * remaining) / (2 * dt), blend)
      f.z = mix(f.z, f.tz + (dz * remaining) / (2 * dt), blend)
      f.angle += wrap(f.heading - f.angle) * blend
    }
    f.height *= 1 - blend
    f.pitch *= 1 - blend
  }
  // Restart from these foot positions if input resumes before a full stop.
  g.replant = true
  separateFeet(g)
  coordinate(g, dt)
}

// Anchor the feet as the pelvis moves forward. Predicting a walking stride
// from the lunge would kick a foot out in front of the target. Roll the
// rear heel up, then recover one foot at a time.
function brace(a, g, dt) {
  const act = a.action
  const { wind, drive } = attacks[act.kind]
  if (!act.plants) {
    act.plants = g.feet.map(({ x, z }) => ({ x, z }))
    act.origin = { x: a.x, z: a.z }
  }
  const after = act.time - wind - drive
  const push = clamp(Math.hypot(a.x - act.origin.x, a.z - act.origin.z) / 0.25, 0, 1)
  for (const [i, f] of g.feet.entries()) {
    const rear = f.side < 0
    const u = clamp((after - (rear ? 0.025 : 0.19)) / 0.16, 0, 1)
    const lift = (4 * u * (1 - u)) ** 2 * push
    footprint(a, g, f, 0)
    f.x = mix(act.plants[i].x, f.tx, curve(u))
    f.z = mix(act.plants[i].z, f.tz, curve(u))
    f.pitch = (rear ? 0.27 : 0.07) * push * (1 - curve(u))
    f.height = 0.15 * f.pitch + 0.046 * lift
    f.swing = lift > 0.001
    f.contact = !f.swing
  }
  coordinate(g, dt)
}

// Push off from the crouch. Limit how far each foot trails the pelvis,
// then land the front foot at contact and bring the rear foot through.
function tackleFeet(a, g, dt) {
  const act = a.action
  const { wind, drive } = attacks.tackle
  const after = act.time - wind - drive
  const dx = Math.sin(act.angle),
    dz = Math.cos(act.angle)
  const travel = Math.max(0, (a.x - act.origin.x) * dx + (a.z - act.origin.z) * dz - act.travel * act.carry)
  const push = Math.min(1, travel / 0.31)
  for (const f of g.feet) {
    footprint(a, g, f, 0)
    const rear = f.side < 0
    const u = clamp(rear ? (after - 0.018) / 0.18 : (after + 0.09) / 0.09, 0, 1)
    const trail = Math.min(travel, rear ? 0.26 : 0.13) * (1 - curve(u))
    f.x = f.tx - dx * trail
    f.z = f.tz - dz * trail
    f.angle = f.heading
    f.pitch = trail * (rear ? 1.61 : 1.22)
    f.height = 0.15 * f.pitch + 0.066 * push * (4 * u * (1 - u)) ** 2
    f.swing = f.height > 0.001
    f.contact = !f.swing
  }
  coordinate(g, dt)
}

// Integrate input velocity separately from the measured stride. Braking to
// zero before reversing avoids a sideways arc on an abrupt change of keys.
export function playerStep(p, dx, dz, running, dt) {
  const g = p.pose
  const drive = (p.drive ??= { x: 0, z: 0 })
  const speed = Math.hypot(drive.x, drive.z)
  const dot = (drive.x * dx + drive.z * dz) / (speed || 1)
  const front = Math.sin(p.angle) * dx + Math.cos(p.angle) * dz
  const side = Math.cos(p.angle) * dx - Math.sin(p.angle) * dz
  const turn = Math.abs(wrap(p.angle - g.aim))
  const pivot = speed > 1 && turn > 2.09
  const stop = (!dx && !dz) || dot < -0.48
  const pace = (running ? 5.45 : 3.82) * (1 - 0.14 * Math.max(0, -front) - 0.061 * Math.abs(side))
  g.stopping = stop
  const target = stop ? 0 : pace * (pivot ? 0.57 : 1)
  const x = target * dx - drive.x,
    z = target * dz - drive.z
  const braking = stop || pivot || speed > target + 0.01
  const amount = Math.min(1, (dt * (braking ? brakingRate : 43)) / (Math.hypot(x, z) || 1))
  // Struggling is an immediate, much smaller displacement. Never carry
  // sprint momentum into the hold or lock the first push after release.
  if (p.grabbedBy || drive.held) {
    const reduced = (running ? 5.45 : 3.82) * (p.grabbedBy ? 0.3 : 1)
    drive.x = dx * reduced
    drive.z = dz * reduced
    drive.held = !!p.grabbedBy
  } else {
    drive.x += x * amount
    drive.z += z * amount
  }
  const thrust = (Math.hypot(drive.x, drive.z) - speed) / dt
  g.brake = Math.max(g.brake * Math.exp(-dt * 22), clamp(-thrust / brakingRate, 0, 1))
  g.push = Math.max(g.push * Math.exp(-dt * 17), clamp(thrust / 43, 0, 1))
  return drive
}

export function advanceFeet(a, dx, dz, dt) {
  if (a.pose.feet.every((f) => Math.hypot(f.x - a.x, f.z - a.z) > 1.12)) a.pose = startPose(a)
  const heading = a.swing?.heading ?? a.angle
  const g = a.pose
  const act = a.action
  const planted = (act?.kind === 'bite' || act?.kind === 'hook') && !act.cancelled
  const speed = planted ? 0 : Math.hypot(dx, dz) / dt
  const moving = speed > 0.045
  const rate = 1 - Math.exp(-dt * 19)
  g.vx = mix(g.vx, planted ? 0 : dx / dt, rate)
  g.vz = mix(g.vz, planted ? 0 : dz / dt, rate)
  const v = Math.hypot(g.vx, g.vz)
  const x = g.vx / Math.max(v, 0.3),
    z = g.vz / Math.max(v, 0.3)
  const lastYaw = g.hips
  if (!a.monster) {
    g.struggle = mix(g.struggle, a.grabbedBy ? 1 : 0, rate)
    g.sprint = mix(g.sprint, clamp((speed - 3.85) / 1.6, 0, 1), 1 - Math.exp(-dt * (moving ? 15 : 8)))
    g.landing *= Math.exp(-dt * 27)
    g.idle = moving || a.swing || a.kick ? 0 : g.idle + dt
    // A relaxed grip comes up over several frames when movement resumes.
    const rest = curve(clamp((g.idle - 1.1) / 2.5, 0, 1))
    g.relaxed = mix(g.relaxed, rest, 1 - Math.exp(-dt * 14))
    g.lag = mix(g.lag, moving ? clamp(wrap(heading - g.aim), -1, 1) : 0, 1 - Math.exp(-dt * 19))
  }
  if (!moving && !a.monster) {
    g.hips = g.aim = g.gun = wrap(heading)
    g.turnRate = 0
    g.bank = 0
    g.front *= 1 - rate
    g.side *= 1 - rate
    g.weight *= Math.exp(-dt * 29)
    return stand(a, g, lastYaw, dt)
  }
  const aimDiff = wrap(heading - g.aim)
  // Short corrections stay in the shoulders. A larger change recruits
  // the hips and loads the outside foot. Keep the support ankle planted.
  const limit = dt * (a.monster ? 8 : 24)
  const look = wrap(g.aim + clamp(aimDiff * (1 - Math.exp(-dt * (a.monster ? 16 : 65))), -limit, limit))
  const front = Math.sin(look) * x + Math.cos(look) * z
  const side = Math.cos(look) * x - Math.sin(look) * z
  // Use the braking distance to square the hips to the aim direction
  // before the stationary stance takes over.
  const stopping = !a.monster && g.stopping
  const swivel = a.monster ? 0.36 + 0.49 * front : 0.29 + 0.34 * front
  const desired = look + (moving && !stopping ? side * swivel : 0)
  const turn = wrap(desired - g.hips)
  const deep = curve(clamp((Math.abs(turn) - 0.46) / 0.61, 0, 1))
  const gain = a.monster ? (moving ? 13 : 10) : 15 + 10 * deep
  const targetRate = clamp(stopping ? turn / Math.max(dt, speed / brakingRate) : turn * gain, -9, 9)
  g.turnRate = stopping ? targetRate : mix(g.turnRate, targetRate, 1 - Math.exp(-dt * (a.monster ? 30 : 47)))
  const bank = (g.turnRate / 9) * (a.monster ? 1 : 0.3 + 0.7 * deep)
  g.bank = mix(g.bank, bank, 1 - Math.exp(-dt * (a.monster ? 14 : 22)))
  g.hips = wrap(g.hips + g.turnRate * dt)
  const turnLimit = a.monster ? 0.98 : 0.7
  g.aim = wrap(g.hips + clamp(wrap(look - g.hips), -turnLimit, turnLimit))
  // Let the wrists lead a flick without snapping the entire spine
  // or repeatedly jerking the weapon each time an automatic gun fires.
  const lead = clamp(wrap(heading - g.gun) * (1 - Math.exp(-dt * 78)), -22 * dt, 22 * dt)
  const gunLimit = a.monster ? 0.46 : 0.29
  g.gun = wrap(g.aim + clamp(wrap(g.gun + lead - g.aim), -gunLimit, gunLimit))
  g.front = mix(g.front, moving ? front : 0, rate)
  g.side = mix(g.side, moving ? side : 0, rate)
  g.weight = mix(
    g.weight,
    Math.min(1, speed / (a.monster ? 1.45 : 3.3)),
    1 - Math.exp(-dt * (a.monster ? 12 : 23)),
  )
  if (planted && act.time >= attacks[act.kind].wind - 0.04) return brace(a, g, dt)
  if (act?.kind === 'tackle') {
    if (act.time < attacks.tackle.wind) return stand(a, g, lastYaw, dt)
    return tackleFeet(a, g, dt)
  }
  if (!moving) return stand(a, g, lastYaw, dt)
  if (stopping) return finishStep(a, g, dx, dz, dt)
  const hz = Math.min(
    2.72,
    (a.style?.cadence ?? 1) * (0.58 + 0.286 * speed + 0.21 * Math.sqrt(speed) + 0.315 * Math.abs(side)),
  )
  // Shorten the support phase before a tight turn so the planted ankle
  // releases before the other hip moves across it.
  const lateralSpeed = Math.abs(Math.cos(g.hips) * x - Math.sin(g.hips) * z)
  const turning = Math.abs(g.turnRate) / 9
  const back = a.monster ? 0 : Math.max(0, -front)
  const stride = (0.54 - 0.213 * Math.max(Math.abs(side), lateralSpeed) - 0.064 * back) * (1 - 0.32 * turning)
  const contact = clamp((stride * hz) / speed, 0.115, 0.575)
  const hold = (contact * 0.5) / hz
  if (!g.moving || g.replant) {
    const [l, r] = g.feet
    const continuing = g.moving && g.replant
    const leftLead =
      continuing && Math.abs(r.height - l.height) > 0.035
        ? r.height > l.height
        : (l.x - r.x) * dx + (l.z - r.z) * dz > 0
    // A sidestep releases the support foot sooner so it does not get
    // trapped behind the hips while the other foot catches up.
    const supportPhase = continuing ? 0.1 + 0.7 * lateralSpeed : 0.54
    g.phase = (leftLead ? 0 : 0.5) + contact * supportPhase
    g.replant = false
    for (const f of g.feet) {
      f.swing = false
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
        if (!a.monster) g.landing = g.weight * (0.63 + 0.37 * g.sprint)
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
      sweep(a, f, u, v, back)
      // During a side shuffle the free leg follows the moving pelvis.
      // Keep the supporting foot anchored and avoid crossing the shins.
      const c = Math.cos(g.hips),
        s = Math.sin(g.hips)
      const lateral = f.side * ((f.x - a.x) * c - (f.z - a.z) * s)
      const ease = curve(Math.min(1, u * 5, (1 - u) * 5))
      const correction = f.side * (clamp(lateral, 0.085, 0.321) - lateral) * ease
      f.x += c * correction
      f.z -= s * correction
    }
  }
  separateFeet(g)
  coordinate(g, dt)
}

function separateFeet(g) {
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
