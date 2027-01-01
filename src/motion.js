const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
const mix = (a, b, t) => a + (b - a) * t
const curve = (t) => t * t * (3 - 2 * t)
const brakingRate = 55
export const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// Kinematics only. The GLB tracks own all joint poses and foot positions.
export function startPose(a) {
  return {
    hips: a.angle,
    aim: a.angle,
    gun: a.angle,
    phase: 0,
    vx: 0,
    vz: 0,
    front: 0,
    side: 0,
    turnRate: 0,
    sprint: 0,
    brake: 0,
    push: 0,
    idle: 0,
    moving: false,
    stopping: false,
  }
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

export function advanceMotion(a, dx, dz, dt) {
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
  g.moving = moving
  if (!a.monster) {
    g.sprint = mix(g.sprint, clamp((speed - 3.85) / 0.76, 0, 1), 1 - Math.exp(-dt * (moving ? 15 : 8)))
    g.stride = curve(clamp(speed / 2.8, 0, 1))
    g.idle = moving || a.swing || a.kick ? 0 : g.idle + dt
  }
  if (!moving && !a.monster) {
    g.hips = g.aim = g.gun = wrap(heading)
    g.turnRate = 0
    g.front *= 1 - rate
    g.side *= 1 - rate
    return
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
  g.hips = wrap(g.hips + g.turnRate * dt)
  const turnLimit = a.monster ? 0.98 : 0.7
  g.aim = wrap(g.hips + clamp(wrap(look - g.hips), -turnLimit, turnLimit))
  // Let the wrists lead a flick without snapping the entire spine
  // or repeatedly jerking the weapon each time an automatic gun fires.
  const lead = clamp(wrap(heading - g.gun) * (1 - Math.exp(-dt * 78)), -22 * dt, 22 * dt)
  const gunLimit = a.monster ? 0.46 : 0.29
  g.gun = wrap(g.aim + clamp(wrap(g.gun + lead - g.aim), -gunLimit, gunLimit))
  if (a.monster) {
    g.front = mix(g.front, moving ? front : 0, rate)
    g.side = mix(g.side, moving ? side : 0, rate)
  } else {
    // Project into the actual model frame, independent of the melee swing.
    // A velocity reversal can cancel the filter for a tick while still moving.
    const root = g.hips
    const travel = v > 0.045 ? Math.atan2(g.vx, g.vz) : Math.atan2(dx, dz)
    g.front = Math.cos(travel - root)
    g.side = Math.sin(travel - root)
  }

  if (!moving) return
  // One phase cycle contains two steps. Keep a common clock across
  // all directions and ease between walk and run without a tempo jump.
  const hz = a.monster
    ? Math.min(
        2.72,
        a.style.cadence * (0.58 + 0.286 * speed + 0.21 * Math.sqrt(speed) + 0.315 * Math.abs(side)),
      )
    : Math.min(1, speed / 3.34) * (1.18 + 0.42 * g.sprint)
  g.phase = (g.phase + dt * hz) % 1
}
