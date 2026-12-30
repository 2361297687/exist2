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
  Bat: { scale: 1.2, radius: 0.064, stop: 0.034, arc: 1.37 },
  'Fire axe': { scale: 1.32, radius: 0.054, stop: 0.051, arc: 1.28 },
}

function carry(p, bat, side) {
  const g = p.pose
  const ready = p.guard ?? 0,
    run = g.sprint
  const rest = smooth(g.idle, 1.1, 3.6) * (1 - ready)
  const breath = Math.sin(2.65 * (p.clock ?? 0))
  const reach = smooth(p.equip ?? 0, 0, 0.22)
  const sway = 0.022 * g.armDrive - 0.037 * g.lag
  const stance = {
    x: (bat ? side * 0.151 : 0.012 + side * 0.024) + sway,
    y:
      (bat ? 1.22 : 1.126) +
      (bat ? 0.112 : 0.228) * ready -
      0.092 * rest -
      0.136 * run +
      0.009 * breath +
      0.026 * g.stepLift,
    z: (bat ? 0.329 : 0.276) + 0.043 * ready - 0.042 * g.struggle,
    yaw: side * (bat ? 1.5 - 0.32 * run : 0.86 + 0.19 * ready) - 0.17 * g.lag + 0.06 * g.armDrive,
    elevation:
      (bat
        ? 1.066 - 0.37 * run - 0.23 * rest
        : -0.37 + 1.12 * ready + (0.81 - 1.03 * ready) * run - 0.157 * rest) +
      0.024 * breath +
      0.065 * g.drive,
    roll: bat ? 1.46 : 0.46 + 0.52 * ready,
    gap: (bat ? 0.108 : 0.321 - 0.014 * ready) + 0.007 * breath + 0.046 * reach,
    twist: side * ((bat ? 0.24 : 0.126) + 0.1 * ready) - 0.096 * g.armDrive,
    lean: 0.21 * reach,
    hip: 0,
    shift: 0,
    push: 0,
    compress: 0,
    plant: 0,
    heel: 0,
    grip: ready * 0.36 - reach * 0.75,
  }
  // Take the long handle across both palms before lowering the head.
  // Picking up an already tilted axe would pull the lead hand out of reach.
  if (reach) {
    stance.x = mix(stance.x, bat ? -0.127 : 0.041, reach)
    stance.y = mix(stance.y, 0.982, reach)
    stance.z = mix(stance.z, 0.39, reach)
    stance.elevation = mix(stance.elevation, bat ? 0.51 : 0.072, reach)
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

// One level arc mirrored in the aim frame. Keep the same wrist roll
// through the return stroke, so the axe leads with its pick on the way back.
function poseAt(p, t) {
  const bat = p.weapon === 'Bat'
  const s = p.swing
  const direction = p.reverse ? -1 : 1
  if (!s) return carry(p, bat, -direction)
  const across = 2 * smooth(t, 0.245, 0.705) - 1
  const side = direction * across
  const extension = 1 - across * across
  const push = 0.166 * extension
  const pose = {
    x: side * 0.225,
    y: (bat ? 1.245 : 1.195) - 0.025 * p.pose.weight,
    z: 0.324 + 0.275 * extension + push,
    yaw: side * tools[p.weapon].arc,
    elevation: 0.025,
    roll: 1.53,
    gap: bat ? 0.107 : 0.284 - 0.165 * extension,
    twist: side * 0.43,
    lean: 0.02 + 0.25 * extension,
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
    pose = blend(pose, carry(p, p.weapon === 'Bat', p.reverse ? 1 : -1), smooth(s.wall.age, 0.065, 0.264))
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
  // The right hand is just above the pommel. The left can slide without
  // stretching the weapon, even as the wrists turn over on a backhand.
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
  const kind = p.reverse ? 'backhand' : 'sweep'
  p.swing = { kind, time: 0, duration: w.delay, heading, hits: new Set(), pause: 0, from }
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
  p.equip = Math.max(0, (p.equip ?? 0) - dt)
  p.chain = Math.max(0, (p.chain ?? 0) - dt)
  if (p.tuck && !p.swing?.wall) {
    const forward = { x: p.x + Math.sin(p.angle) * 1.22, z: p.z + Math.cos(p.angle) * 1.22 }
    if (!game.obstructed(p, forward)) p.tuck = Math.max(0, p.tuck - dt * 4)
  }
  const threat = game.enemies.some(
    (a) => a.hp > 0 && Math.hypot(a.x - p.x, a.z - p.z) < 3.36 && !game.obstructed(p, a),
  )
  const guard = threat || p.chain > 0 ? 1 : 0
  p.guard = mix(p.guard ?? 0, guard, 1 - Math.exp(-dt * (guard ? 13 : 5)))
  if (!p.swing && pressed && !p.cool) startSwing(p, w)
  const s = p.swing
  if (!s) return
  if (pressed && !s.wall && s.time >= 0.32 * s.duration) s.queued = true
  // Subdivide fast swings independently of the renderer. At peak speed
  // the tip moves less than the diameter of the thinnest target capsule.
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
        p.swing = null
        p.cool = 0
      }
      return
    }
    const step = Math.min(dt, 1 / 480)
    const progress = (s.time + step) / s.duration
    const active = progress >= 0.285 && progress <= 0.684
    if (active && !previous) previous = meleeFrame(p)
    s.time += step
    dt -= step
    if (progress < 0.28 || progress > 0.684) {
      const turn = wrap(p.angle - s.heading)
      const limit = step * (progress < 0.28 ? 15 : 23)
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
    if ((s.queued && progress >= 0.727) || progress >= 1) {
      // Store the exact end pose before changing sides. The next click
      // always comes back from that side, even after waiting or sprinting.
      const from = s.queued && poseAt(p, progress)
      p.reverse = !p.reverse
      p.swing = null
      p.chain = 0.39
      p.cool = 0
      if (s.queued) startSwing(p, w, from, s.heading)
      return
    }
  }
}
