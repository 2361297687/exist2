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
  Bat: { scale: 1.2, radius: 0.064, stop: 0.034, moves: ['sweep', 'backhand', 'diagonal'] },
  'Fire axe': { scale: 1.32, radius: 0.054, stop: 0.051, moves: ['chop', 'overhead', 'hook', 'reverse'] },
}
// Arcs begin at the loaded shoulder and continue past the centre line.
// Blade roll turns the cutting edge into the direction of the stroke.
const arcs = {
  sweep: { yaw: 1.79, lift: 0.21, drop: 0.08, high: 1.36, low: 1.14, roll: 1.46 },
  backhand: { yaw: 1.6, lift: -0.16, drop: -0.39, high: 1.08, low: 1.35, roll: -1.74, reverse: true },
  diagonal: { yaw: 1.06, lift: 1.19, drop: 0.78, high: 1.57, low: 0.94, roll: 0.74 },
  lunge: { yaw: 1.88, lift: 0.48, drop: 0.31, high: 1.42, low: 1.04, roll: 1.28 },
  chop: { yaw: 1.17, lift: 1.06, drop: 0.81, high: 1.52, low: 0.98, roll: 0.84 },
  overhead: { yaw: 0.15, lift: 1.68, drop: 0.79, high: 1.63, low: 0.99, roll: 0.06 },
  hook: { yaw: 1.68, lift: 0.13, drop: 0.16, high: 1.32, low: 1.09, roll: 1.46 },
  reverse: { yaw: 1.43, lift: -0.22, drop: -0.49, high: 1.04, low: 1.34, roll: -1.85, reverse: true },
}

function carry(p, bat) {
  const g = p.pose
  const ready = p.guard ?? 0,
    run = g.sprint
  const rest = smooth(g.idle, 1.1, 3.6) * (1 - ready)
  const breath = Math.sin(2.65 * (p.clock ?? 0))
  const reach = smooth(p.equip ?? 0, 0, 0.22)
  const sway = 0.022 * g.armDrive - 0.037 * g.lag
  const stance = {
    x: (bat ? -0.151 : -0.028) + sway,
    y:
      (bat ? 1.22 : 1.045) +
      (bat ? 0.112 : 0.228) * ready -
      0.092 * rest -
      0.136 * run +
      0.009 * breath +
      0.026 * g.stepLift,
    z: 0.329 + 0.043 * ready - 0.042 * g.struggle,
    yaw: (bat ? -1.86 + 0.62 * run : 0.93 - 0.36 * ready) - 0.17 * g.lag + 0.06 * g.armDrive,
    elevation:
      (bat
        ? 1.066 - 0.37 * run - 0.23 * rest
        : -0.37 + 1.12 * ready + (0.81 - 1.03 * ready) * run - 0.157 * rest) +
      0.024 * breath +
      0.065 * g.drive,
    roll: bat ? 1.43 : 0.13 + 0.51 * ready,
    gap: (bat ? 0.108 : 0.346 - 0.038 * ready) + 0.007 * breath + 0.046 * reach,
    twist: (bat ? -0.27 : -0.155) - 0.119 * g.armDrive - 0.13 * ready,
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
    stance.x = mix(stance.x, bat ? -0.127 : -0.042, reach)
    stance.y = mix(stance.y, 0.982, reach)
    stance.z = mix(stance.z, 0.39, reach)
    stance.elevation = mix(stance.elevation, bat ? 0.51 : 0.072, reach)
    if (!bat) stance.yaw = mix(stance.yaw, 1.216, reach)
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

function poseAt(p, t) {
  const bat = p.weapon === 'Bat'
  const rest = carry(p, bat)
  const s = p.swing
  if (!s) return rest
  const arc = arcs[s.kind],
    dir = arc.reverse ? -1 : 1
  const swing = smooth(t, 0.255, 0.695)
  const follow = swing * 2 - 1
  const extension = 1 - follow * follow
  const drive = smooth(t, 0.17, 0.58)
  const high = mix(arc.high - 0.058 * p.pose.weight, arc.low, swing)
  const lift = mix(arc.lift, -arc.drop, swing)
  const lunge = s.kind === 'lunge'
  const push = (lunge ? 0.207 : 0.175) * smooth(t, 0.23, 0.462)
  const pose = {
    x: dir * follow * (s.kind === 'overhead' ? 0.035 : 0.206),
    y: mix(high, 1.245, extension),
    z: 0.283 + 0.322 * extension + push,
    yaw: dir * follow * arc.yaw,
    elevation: mix(lift, 0.035, (s.kind === 'overhead' ? 0.43 : 0.66) * extension),
    roll: arc.roll,
    gap: bat ? 0.101 : 0.318 - 0.204 * smooth(t, 0.275, 0.455),
    twist: dir * (-0.62 + 1.26 * smooth(t, 0.265, 0.702)) * (s.kind === 'overhead' ? 0.42 : 1),
    lean: -0.062 + drive * (lunge ? 0.312 : 0.249) + 0.131 * extension,
    hip: dir * (-0.23 + 0.54 * drive),
    shift: dir * (-0.066 + 0.114 * drive),
    push,
    compress: 0.058 - 0.046 * extension + 0.041 * smooth(t, 0.48, 0.63),
    plant: smooth(t, 0.055, 0.356),
    heel: smooth(t, 0.228, 0.487),
    grip: 0.46 + 0.54 * extension,
  }
  const loaded = blend(s.from, pose, smooth(t, 0, 0.263))
  // Keep the front foot down until the weight has come off it.
  const release = smooth(t, 0.69, 1)
  const result = blend(loaded, rest, release)
  // Draw the bat back upright, clear of the target. A buffered return
  // stroke can pivot on the same plant without taking another step.
  if (bat && !arc.reverse) result.elevation += 0.79 * 4 * release * (1 - release)
  result.plant = mix(s.from.plant, 1, pose.plant) * (1 - smooth(t, 0.752, 1))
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
    pose = blend(pose, carry(p, p.weapon === 'Bat'), smooth(s.wall.age, 0.065, 0.264))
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
    p.weapon === 'Bat' ? null : new Vector3(0, 0.84 * tool.scale, 0.181).applyQuaternion(q).add(base)
  return { ...pose, base, tip, edge, q, heading }
}

export function startSwing(p, w) {
  const tool = tools[p.weapon]
  const combo = p.chain > 0 ? (p.combo + 1) % tool.moves.length : 0
  const sprint = p.weapon === 'Bat' && p.pose.sprint > 0.44 && p.pose.front > 0.55 && !combo
  const kind = sprint ? 'lunge' : tool.moves[combo]
  const from = poseAt(p, p.swing ? p.swing.time / p.swing.duration : 0)
  const heading = p.swing?.heading ?? (p.pose.moving ? p.pose.aim : p.angle)
  p.swing = { kind, time: 0, duration: w.delay, heading, hits: new Set(), pause: 0, from }
  p.combo = combo
  p.cool = w.delay
  p.chain = 0
}

function strike(game, p, w, frame, previous, blocked) {
  const s = p.swing,
    tool = tools[p.weapon]
  const t = s.time / s.duration
  if (
    blocked(p, frame.base) ||
    blocked(frame.base, frame.tip) ||
    (frame.edge && blocked(frame.tip, frame.edge))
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
    if (depth > w.melee || x * sn + z * c < 0.04 || blocked(p, a)) continue
    const contact = toolContact(a, frame, tool.radius)
    if (!contact || blocked(p, contact.point)) continue
    const now = frame.edge ?? frame.tip,
      last = previous.edge ?? previous.tip
    // Resolve the sweep tangent and forward weight transfer together.
    // A vertical chop drives down and forward, never back at the wielder.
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

export function advanceMelee(game, p, w, pressed, dt, blocked) {
  p.equip = Math.max(0, (p.equip ?? 0) - dt)
  p.chain = Math.max(0, (p.chain ?? 0) - dt)
  if (p.tuck && !p.swing?.wall) {
    const forward = { x: p.x + Math.sin(p.angle) * 1.22, z: p.z + Math.cos(p.angle) * 1.22 }
    if (!blocked(p, forward)) p.tuck = Math.max(0, p.tuck - dt * 4)
  }
  const threat = game.enemies.some(
    (a) => a.hp > 0 && Math.hypot(a.x - p.x, a.z - p.z) < 3.36 && !blocked(p, a),
  )
  const guard = threat || p.chain > 0 ? 1 : 0
  p.guard = mix(p.guard ?? 0, guard, 1 - Math.exp(-dt * (guard ? 13 : 5)))
  if (!p.swing && pressed && !p.cool) startSwing(p, w)
  const s = p.swing
  if (!s) return
  if (pressed && !s.wall && s.time >= 0.47 * s.duration) s.queued = true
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
      strike(game, p, w, frame, previous, blocked)
      previous = frame
    }
    if (s.queued && progress >= 0.74) {
      p.chain = 0.39
      startSwing(p, w)
      return
    }
    if (progress >= 1) {
      p.swing = null
      p.chain = 0.39
      p.cool = 0
      return
    }
  }
}
