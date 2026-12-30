import { Euler, Quaternion, Vector3 } from 'three'
import { wrap } from './motion.js'
import { toolContact } from './targeting.js'

const clamp = (x, a, b) => Math.max(a, Math.min(x, b))
const mix = (a, b, t) => a + (b - a) * t
function smooth(t, lo = 0, hi = 1) {
  const u = clamp((t - lo) / (hi - lo), 0, 1)
  return u * u * (3 - 2 * u)
}

// +Y runs up the shaft and +Z points out through the axe blade. These
// dimensions are shared with the meshes, including the sharpened edge.
export const tools = {
  Bat: { scale: 1.2, radius: 0.064, stop: 0.05, arc: 1.485 },
  'Fire axe': { scale: 1.32, radius: 0.054, stop: 0.051, arc: 1.28 },
}

// Fractions of a stroke. The hit window is inside the locked heading
// window. A buffered second click can only take effect after release.
const timing = {
  Bat: { lock: 0.18, start: 0.245, end: 0.486, unlock: 0.66, release: 1 },
  'Fire axe': { lock: 0.28, start: 0.285, end: 0.684, unlock: 0.684, release: 0.727 },
}

// Keep the finishing side available briefly, then lift the bat back
// to the right shoulder. The axe retains its alternating grip.
const batHold = 0.14
const batReturn = 0.38
// Remaining return time when the bat starts crossing the body and
// when it is upright enough to load the next forehand.
const batCross = 0.26
const batUpright = 0.16

function carry(p, bat, side, recovery = smooth(p.chain ?? 0, 0, 0.34)) {
  const g = p.pose
  const ready = p.guard ?? 0,
    run = g.sprint
  const rest = g.relaxed * (1 - ready)
  const breath = Math.sin(2.65 * (p.clock ?? 0))
  const reach = smooth(p.equip ?? 0, 0, 0.22)
  const sway = 0.022 * g.armDrive - 0.037 * g.lag
  const stance = {
    x: (bat ? side * 0.151 : 0.012 + side * 0.024) + sway,
    y:
      (bat ? 1.199 : 1.126) +
      (bat ? 0.112 : 0.228) * ready -
      (bat ? 0.068 : 0.092) * rest -
      (bat ? 0.075 : 0.136) * run +
      0.009 * breath +
      0.026 * g.stepLift,
    z: (bat ? 0.348 : 0.276) + 0.043 * ready - 0.042 * g.struggle,
    yaw: side * (bat ? 1.5 - 0.32 * run : 0.86 + 0.19 * ready) - 0.17 * g.lag + 0.06 * g.armDrive,
    elevation:
      (bat
        ? 0.94 - 0.26 * run - 0.16 * rest
        : -0.37 + 1.12 * ready + (0.81 - 1.03 * ready) * run - 0.157 * rest) +
      0.024 * breath +
      0.065 * g.drive,
    roll: bat ? 1.46 : 0.46 + 0.52 * ready,
    gap: bat ? 0.107 : 0.321 - 0.014 * ready + 0.007 * breath + 0.046 * reach,
    twist: side * ((bat ? 0.193 : 0.126) + 0.1 * ready) - (bat ? 0.058 : 0.096) * g.armDrive,
    lean: 0.21 * reach,
    bank: 0,
    hip: 0,
    shift: 0,
    push: 0,
    compress: 0,
    plant: 0,
    heel: 0,
    grip: ready * 0.36 - reach * 0.75,
  }
  // Between strokes the body is square and the barrel stays low on
  // the finishing side. Lift it to the shoulder only when clicks stop.
  if (bat && recovery) {
    stance.x = mix(stance.x, side * 0.124 + sway, recovery)
    stance.y = mix(stance.y, 1.224 - side * 0.056 - 0.087 * run + 0.009 * breath, recovery)
    stance.z = mix(stance.z, 0.346, recovery)
    stance.yaw = mix(stance.yaw, side * 1.39, recovery)
    stance.elevation = mix(stance.elevation, side > 0 ? -0.064 : 0.53 - 0.09 * run, recovery)
    stance.twist = mix(stance.twist, side * 0.085, recovery)
  }
  // Take the long handle across both palms before lowering the head.
  // Picking up an already tilted axe would pull the lead hand out of reach.
  if (reach) {
    stance.x = mix(stance.x, bat ? -0.127 : 0.041, reach)
    stance.y = mix(stance.y, bat ? 1.07 : 0.982, reach)
    stance.z = mix(stance.z, 0.39, reach)
    stance.elevation = mix(stance.elevation, bat ? 0.762 : 0.072, reach)
    if (!bat) stance.yaw = mix(stance.yaw, side * 1.216, reach)
  }
  // After striking a wall, draw the shaft close to the chest until
  // there is clearance to lower it again.
  if (p.tuck) {
    stance.z = mix(stance.z, 0.209, p.tuck)
    stance.y = mix(stance.y, 1.26, p.tuck)
    stance.elevation = mix(stance.elevation, 1.46, p.tuck)
  }
  return stance
}

function blend(from, to, u) {
  const result = {}
  for (const key in from) result[key] = mix(from[key], to[key], u)
  return result
}

// Local -X is the player's right. Lift the barrel almost vertically
// before crossing the chest so the reset never looks like a third hit.
// This is an idle pose: it never runs the strike or collision window.
function liftBat(p, remaining) {
  const left = carry(p, true, 1, 1)
  const t = 1 - remaining / batReturn
  if (t <= 0) return left
  const right = carry(p, true, -1, 0)
  const pose = blend(left, right, smooth(t))
  pose.yaw = mix(left.yaw, right.yaw, smooth(t, 0.21, 0.91))
  pose.elevation = mix(left.elevation, 1.49, smooth(t, 0, 0.55))
  pose.elevation = mix(pose.elevation, right.elevation, smooth(t, 0.59, 1))
  pose.z -= 0.047 * (1 - (p.tuck ?? 0)) * Math.sin(Math.PI * t) ** 2
  return pose
}

// Smooth angular travel from -1 to 1 with zero speed and acceleration
// at both ends. Both widths cross the aim line at the same instant.
function barrelTurn(t, width) {
  const u = clamp(0.5 + (t - 0.36) / width, 0, 1)
  return 2 * u ** 3 * (10 - 15 * u + 6 * u * u) - 1
}

// Swing, catch the weight on the outside leg, then regain balance.
// The strike still crosses centre at 266 ms. The extra time belongs
// to the body after contact and is never skipped by a buffered click.
function batPose(p, t, direction) {
  const { from, hits } = p.swing
  const down = direction > 0
  // On the downswing the hips uncoil first. The shoulders accelerate
  // second and the hands lead the barrel through the last part of the arc.
  const hips = 2 * (down ? smooth(t, 0.17, 0.392) : smooth(t, 0.12, 0.44)) - 1
  const chest = 2 * (down ? smooth(t, 0.207, 0.427) : smooth(t, 0.155, 0.49)) - 1
  const hands = 2 * (down ? smooth(t, 0.223, 0.463) : smooth(t, 0.165, 0.535)) - 1
  const sweep = barrelTurn(t, 0.315)
  const barrel = down ? mix(sweep, barrelTurn(t, 0.187), 0.69) : sweep
  const drive = down ? smooth(t, 0.177, 0.36) : smooth(t, 0.125, 0.36)
  const load = down ? 1 - drive : 0
  const follow = smooth(t, 0.345, 0.56)
  const sink = smooth(t, 0.395, 0.59)
  // Draw the handle toward the rear shoulder, then drive both hands
  // forward. Let the arms stay extended as the outside knee takes over.
  const extension = smooth(t, down ? 0.218 : 0.16, 0.365) * (1 - smooth(t, 0.365, 0.565))
  const push = 0.162 * drive - 0.069 * follow
  const reach = 0.26 - 0.042 * Math.abs(p.pose.side) - 0.025 * Math.max(0, -p.pose.front)
  const windup = 0.32 * (1 - (down ? smooth(t, 0.145, 0.27) : smooth(t, 0.09, 0.23)))
  // Set the bat on the strike plane, keeping the head up until release.
  const high = down
    ? 0.31 * (1 - smooth(t, 0.08, 0.22)) + 0.22 * (1 - smooth(t, 0.24, 0.368))
    : 0.058 * follow
  const pose = {
    x: direction * (0.261 * hands + 0.27 * follow) - 0.018 * load,
    y: 1.245 - 0.025 * p.pose.weight - 0.061 * direction * hands - 0.086 * sink + 0.032 * load,
    z: 0.344 + reach * extension + push + 0.084 * follow - 0.033 * load,
    yaw: direction * (tools.Bat.arc * barrel - windup + 0.213 * follow),
    elevation: 0.038 - 0.238 * direction * barrel + high,
    roll: 1.53,
    gap: 0.107,
    twist: direction * (0.56 * chest + 0.215 * follow) - 0.097 * load,
    lean: 0.04 + 0.127 * drive + 0.021 * sink - 0.045 * load + (down ? 0.051 * extension : 0),
    bank: direction * (0.083 * (1 - drive) - 0.224 * smooth(t, down ? 0.29 : 0.325, 0.57)) + 0.048 * load,
    hip: direction * (0.298 * hips + 0.085 * follow) - 0.051 * load,
    shift: direction * (-0.069 + 0.11 * drive + 0.077 * follow) - 0.026 * load,
    push,
    compress: 0.061 - 0.034 * drive + 0.078 * sink + 0.029 * load,
    plant: 1,
    heel: drive * (0.94 - 0.17 * sink),
    grip: 0.63 + 0.37 * drive - 0.14 * sink,
  }
  // Once the last contact has been resolved, let the elbows absorb a hit.
  // A miss carries the barrel farther around the outside of the body.
  if (hits.size) {
    const absorb = smooth(t, timing.Bat.end, 0.61)
    pose.x -= direction * 0.069 * absorb
    pose.yaw -= direction * 0.163 * absorb
    pose.twist -= direction * 0.074 * absorb
    pose.z -= 0.04 * absorb
  }
  if (t <= 0.18) return blend(from, pose, smooth(t, 0, 0.18))
  if (t <= 0.57) return pose

  // Return the hips first, then the chest, then fold the arms. Both
  // feet are flat before the next backswing, even during rapid clicks.
  const ready = carry(p, true, direction, 1)
  const result = blend(pose, ready, smooth(t, 0.61, 0.91))
  const centre = smooth(t, 0.57, 0.84)
  result.hip = pose.hip * (1 - centre)
  result.shift = pose.shift * (1 - centre)
  result.push = pose.push * (1 - centre)
  result.heel = pose.heel * (1 - smooth(t, 0.57, 0.79))
  result.plant = 1 - smooth(t, 0.71, 0.925)
  const fold = smooth(t, 0.64, 0.935)
  result.x = mix(pose.x, ready.x, fold)
  result.elevation = mix(pose.elevation, ready.elevation, fold)
  return result
}

// One level arc mirrored in the aim frame. Keep the same wrist roll
// through the return stroke, so the axe leads with its pick on the way back.
function poseAt(p, t) {
  const bat = p.weapon === 'Bat'
  const s = p.swing
  const direction = p.reverse ? -1 : 1
  if (!s) {
    if (bat && p.reverse) return liftBat(p, p.chain ?? 0)
    return carry(p, bat, -direction)
  }
  if (bat) return batPose(p, t, direction)
  const across = 2 * smooth(t, 0.245, 0.705) - 1
  const side = direction * across
  const extension = 1 - across * across
  const push = 0.166 * extension
  const pose = {
    x: side * 0.225,
    y: 1.195 - 0.025 * p.pose.weight,
    z: 0.324 + 0.275 * extension + push,
    yaw: side * tools[p.weapon].arc,
    elevation: 0.025,
    roll: 1.53,
    gap: 0.284 - 0.165 * extension,
    twist: side * 0.43,
    lean: 0.02 + 0.25 * extension,
    bank: 0,
    hip: direction * 0.17 * (2 * smooth(t, 0.19, 0.63) - 1),
    shift: side * 0.036,
    push,
    compress: 0.022 + 0.012 * extension,
    plant: smooth(t, 0.05, 0.335),
    heel: 0.55 * extension,
    grip: 0.5 + 0.5 * extension,
  }
  const loaded = blend(s.from, pose, smooth(t, 0, 0.245))
  const result = blend(loaded, carry(p, bat, direction), smooth(t, 0.705, 1))
  result.plant = mix(s.from.plant, 1, pose.plant) * (1 - smooth(t, 0.765, 1))
  return result
}

const rotation = new Euler(),
  rollQ = new Quaternion(),
  alongShaft = new Vector3(0, 1, 0)
export function meleeFrame(p) {
  const s = p.swing
  let pose = poseAt(p, s ? s.time / s.duration : 0)
  if (s?.wall) {
    const bounce = smooth(s.wall.age, 0, 0.082)
    const recoil = poseAt(p, Math.max(0.17, s.wall.t - 0.062))
    recoil.z -= 0.092
    recoil.elevation += 0.096
    pose = blend(s.wall.pose, recoil, bounce)
    const bat = p.weapon === 'Bat'
    const rest = carry(p, bat, p.reverse ? 1 : -1, bat && p.reverse ? 1 : 0)
    pose = blend(pose, rest, smooth(s.wall.age, 0.065, 0.264))
  }
  const heading = s?.heading ?? p.pose.aim
  const { x, y, z, yaw, elevation, roll, gap } = pose
  const sn = Math.sin(heading),
    c = Math.cos(heading)
  const q = new Quaternion()
    .setFromEuler(rotation.set(Math.PI / 2 - elevation, heading + yaw, 0, 'YXZ'))
    .multiply(rollQ.setFromAxisAngle(alongShaft, roll))
  const axis = new Vector3(0, 1, 0).applyQuaternion(q)
  const centre = new Vector3(p.x + x * c + z * sn, y, p.z + z * c - x * sn)
  // Centre the two grips on either side of the hand path. The lower
  // hand sits 47 mm below the origin of the weapon mesh.
  const base = centre.addScaledVector(axis, 0.047 - gap / 2)
  const tool = tools[p.weapon]
  const tip = base.clone().addScaledVector(axis, 0.91 * tool.scale)
  const edge =
    p.weapon === 'Bat'
      ? null
      : new Vector3(0, (p.reverse ? 0.811 : 0.84) * tool.scale, p.reverse ? -0.18 : 0.181)
          .applyQuaternion(q)
          .add(base)
  return { ...pose, base, tip, edge, q, heading }
}

export function startSwing(p, w, from = poseAt(p, 0), heading = p.pose.moving ? p.pose.aim : p.angle) {
  // Once the bat is lifting across the chest, keep that momentum.
  // Accept the click now and finish lifting before the next forehand.
  const lifting = p.weapon === 'Bat' && p.reverse && p.chain > 0 && p.chain <= batCross
  if (lifting) p.reverse = false
  const kind = p.reverse ? 'backhand' : 'sweep'
  p.swing = { kind, time: 0, duration: w.delay, heading, hits: new Set(), pause: 0, from }
  if (lifting && p.chain > batUpright) p.swing.lift = p.chain - batUpright
  p.cool = w.delay
  p.chain = 0
}

function strike(game, p, w, frame, previous) {
  const s = p.swing,
    tool = tools[p.weapon]
  const t = s.time / s.duration
  if (
    game.obstructed(p, frame.base) ||
    game.obstructed(frame.base, frame.tip) ||
    (frame.edge && game.obstructed(frame.tip, frame.edge))
  ) {
    s.wall = { t, age: 0, pose: poseAt(p, t) }
    p.tuck = 1
    s.pause = tool.stop
    s.queued = false
    game.events.push({ type: 'clash', weapon: p.weapon, kind: 'wall' })
    return
  }
  const dir = s.heading,
    sn = Math.sin(dir),
    c = Math.cos(dir)
  for (const a of game.enemies) {
    if (a.hp <= 0 || s.hits.has(a)) continue
    const x = a.x - p.x,
      z = a.z - p.z,
      depth = Math.hypot(x, z)
    if (depth > w.melee || x * sn + z * c < 0.04 || game.obstructed(p, a)) continue
    const contact = toolContact(a, frame, tool.radius)
    if (!contact || game.obstructed(p, contact.point)) continue
    const now = frame.edge ?? frame.tip,
      last = previous.edge ?? previous.tip
    // Resolve the sweep tangent and forward weight transfer together.
    // The forward component keeps the target clear of the wielder.
    const along = Math.min(1, contact.point.distanceTo(frame.base) / now.distanceTo(frame.base))
    const velocity = frame.base
      .clone()
      .lerp(now, along)
      .sub(previous.base.clone().lerp(last, along))
      .normalize()
    const side = velocity.x * c - velocity.z * sn
    const forward = 0.52 + Math.max(0, velocity.x * sn + velocity.z * c)
    const angle = dir + Math.atan2(side, forward)
    contact.slope = clamp(velocity.y / Math.hypot(side, forward), -0.83, 0.45)
    const offset = (contact.point.x - a.x) * Math.cos(angle) - (contact.point.z - a.z) * Math.sin(angle)
    game.damage(a, w.damage, p, angle, offset, depth, contact)
    if (!s.hits.size) {
      s.pause = tool.stop
      game.events.push({ type: 'clash', weapon: p.weapon, kind: 'body' })
    }
    s.hits.add(a)
  }
}

export function advanceMelee(game, p, w, pressed, dt) {
  const bat = p.weapon === 'Bat'
  p.equip = Math.max(0, (p.equip ?? 0) - dt)
  p.chain = Math.max(0, (p.chain ?? 0) - dt)
  if (bat && !p.swing && !p.chain) p.reverse = false
  if (p.tuck && !p.swing?.wall) {
    const forward = { x: p.x + Math.sin(p.angle) * 1.22, z: p.z + Math.cos(p.angle) * 1.22 }
    if (!game.obstructed(p, forward)) p.tuck = Math.max(0, p.tuck - dt * 4)
  }
  const threat = game.enemies.some(
    (a) => a.hp > 0 && Math.hypot(a.x - p.x, a.z - p.z) < 3.36 && !game.obstructed(p, a),
  )
  const guard = threat || p.chain > 0 ? 1 : 0
  p.guard = mix(p.guard ?? 0, guard, 1 - Math.exp(-dt * (guard ? 13 : 5)))
  let s = p.swing
  if (s?.lift) {
    const elapsed = Math.min(dt, s.lift)
    s.lift -= elapsed
    dt -= elapsed
    s.from = liftBat(p, batUpright + s.lift)
  }
  if (pressed) {
    if (!p.swing && !p.cool) startSwing(p, w)
    else if (p.swing && !p.swing.wall && (bat || p.swing.time >= 0.32 * p.swing.duration))
      p.swing.queued = true
  }
  s = p.swing
  if (!s || s.lift) return
  const { lock, start, end, unlock, release } = timing[p.weapon]
  // Keep the tip samples about 6 cm apart at peak speed, even if
  // the renderer shows only a few frames of the fast downswing.
  let previous
  while (dt > 1e-8) {
    if (s.pause > 0) {
      const hold = Math.min(dt, s.pause)
      dt -= hold
      s.pause -= hold
      continue
    }
    if (s.wall) {
      s.wall.age += dt
      if (s.wall.age >= 0.264) {
        if (bat && p.reverse) p.chain = batReturn
        p.swing = null
        p.cool = 0
      }
      return
    }
    const step = Math.min(dt, bat && !p.reverse ? 1 / 720 : 1 / 480)
    const progress = (s.time + step) / s.duration
    const active = progress >= start && progress <= end
    if (active && !previous) previous = meleeFrame(p)
    s.time += step
    dt -= step
    if (progress < lock || progress > unlock) {
      const turn = wrap(p.angle - s.heading)
      // Let a mouse turn build up as the weight comes off the planted
      // leg. Snapping to full turn speed here sweeps the bat a second time.
      const recovering = bat && progress > unlock
      const rate = recovering ? 18 * smooth(progress, unlock, 0.8) : progress < lock ? 15 : 23
      const limit = step * rate
      s.heading += clamp(turn, -limit, limit)
    }
    if (active) {
      if (!s.started) {
        s.started = true
        game.events.push({ type: 'shot', weapon: p.weapon, x: p.x, z: p.z, angle: s.heading })
        for (const a of game.enemies) if (Math.hypot(a.x - p.x, a.z - p.z) < 10) a.alert = true
      }
      const frame = meleeFrame(p)
      strike(game, p, w, frame, previous)
      previous = frame
    }
    if ((s.queued && progress >= release) || progress >= 1) {
      // A buffered return starts at the exact finishing pose, without
      // going through the idle shoulder reset.
      const from = s.queued && poseAt(p, progress)
      p.reverse = !p.reverse
      p.swing = null
      p.chain = bat ? batHold + batReturn : 0.39
      p.cool = 0
      if (!s.queued) return
      startSwing(p, w, from, s.heading)
      if (!bat) return
      s = p.swing
      previous = null
    }
  }
}
