import { movementDefaults } from '../configs/movement.js'
import { authoredGait, playerCycle, playerPace, directionFactor } from '../configs/strides.js'
import { clamp, mix, curve, wrap, measure } from '../../modules/character/pose.js'
export { wrap, startPose } from '../../modules/character/pose.js'
// Integrate input velocity separately from the measured stride. Braking to
// zero before reversing avoids a sideways arc on an abrupt change of keys.
export function playerStep(p, dx, dz, dt, run = false, settings = movementDefaults) {
  const g = p.pose
  const drive = (p.drive ??= { x: 0, z: 0 })
  const speed = Math.hypot(drive.x, drive.z)
  const dot = (drive.x * dx + drive.z * dz) / (speed || 1)
  const front = Math.sin(p.angle) * dx + Math.cos(p.angle) * dz
  const side = Math.cos(p.angle) * dx - Math.sin(p.angle) * dz
  const turn = Math.abs(wrap(p.angle - g.aim))
  const pivot = speed > 1 && turn > 2.09
  const stop = (!dx && !dz) || dot < -0.48
  const pace = playerPace(front, side, run, settings)
  // Retain the previous mode's braking when Shift and movement are released together.
  if (!stop) drive.running = run || (drive.running && speed > pace + 0.01)
  const mode = drive.running ? settings.run : settings.walk
  g.stopping = stop
  const target = stop ? 0 : pace * (pivot ? 0.57 : 1)
  const x = target * dx - drive.x,
    z = target * dz - drive.z
  const braking = stop || pivot || speed > target + 0.01
  g.brake = mode.brake
  const rate = braking ? g.brake : mode.acceleration
  const amount = Math.min(1, (dt * rate) / (Math.hypot(x, z) || 1))
  // Drop momentum immediately on a grab and restore input on release.
  if (p.grabbedBy || drive.held) {
    const reduced = p.grabbedBy ? 1.146 : pace
    drive.x = dx * reduced
    drive.z = dz * reduced
    drive.held = !!p.grabbedBy
  } else {
    drive.x += x * amount
    drive.z += z * amount
  }
  return drive
}

export function advanceMotion(a, dx, dz, dt, settings = movementDefaults) {
  const heading = a.swing?.heading ?? a.angle
  const g = a.pose
  const { speed, rate, moving } = measure(g, dx, dz, dt)
  const v = Math.hypot(g.vx, g.vz)
  // Use ground speed after collisions so a wall or grab cancels the sprint.
  g.stride = curve(clamp(speed / Math.min(1.4, settings.walk.speed * 0.84), 0, 1))
  g.runWeight = 0
  g.idle = moving || a.swing || a.kick ? 0 : g.idle + dt
  if (!moving) {
    g.hips = g.aim = g.gun = wrap(heading)
    g.turnRate = 0
    g.front *= 1 - rate
    g.side *= 1 - rate
    return
  }
  const aimDiff = wrap(heading - g.aim)
  // The player clips already turn the pelvis towards the travel direction.
  // Use the aim frame here so diagonal steps don't turn the legs twice.
  const limit = dt * 24
  const look = wrap(g.aim + clamp(aimDiff * (1 - Math.exp(-dt * 65)), -limit, limit))
  const stopping = g.stopping
  const turn = wrap(look - g.hips)
  const deep = curve(clamp((Math.abs(turn) - 0.46) / 0.61, 0, 1))
  const gain = 15 + 10 * deep
  const targetRate = clamp(
    stopping ? turn / Math.max(dt, speed / (g.brake ?? settings.walk.brake)) : turn * gain,
    -9,
    9,
  )
  g.turnRate = stopping ? targetRate : mix(g.turnRate, targetRate, 1 - Math.exp(-dt * 47))
  g.hips = wrap(g.hips + g.turnRate * dt)
  const turnLimit = 0.7
  g.aim = wrap(g.hips + clamp(wrap(look - g.hips), -turnLimit, turnLimit))
  // Let the wrists lead a flick without snapping the entire spine
  // or repeatedly jerking the weapon each time an automatic gun fires.
  const lead = clamp(wrap(heading - g.gun) * (1 - Math.exp(-dt * 78)), -22 * dt, 22 * dt)
  const gunLimit = 0.29
  g.gun = wrap(g.aim + clamp(wrap(g.gun + lead - g.aim), -gunLimit, gunLimit))
  // Project into the actual model frame, independent of the melee swing.
  // A velocity reversal can cancel the filter for a tick while still moving.
  const root = g.hips
  const travel = v > 0.045 ? Math.atan2(g.vx, g.vz) : Math.atan2(dx, dz)
  g.front = Math.cos(travel - root)
  g.side = Math.sin(travel - root)
  const { walk, run } = settings
  const forwardSpeed = speed / directionFactor(g.front, g.side)
  g.runWeight = a.grabbedBy ? 0 : clamp((forwardSpeed - walk.speed) / (run.speed - walk.speed), 0, 1)
  g.stepScale = mix(walk.step / authoredGait.walk.step, run.step / authoredGait.run.step, g.runWeight)
  g.phase = (g.phase + dt * (speed / playerCycle(g))) % 1
}
