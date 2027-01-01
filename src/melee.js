import { socketAt, swingPhase } from './toolMotion.js'
import { Vector3 } from 'three'
import { wrap } from './motion.js'
import { toolContact } from './targeting.js'

const clamp = (x, a, b) => Math.max(a, Math.min(x, b))

function smooth(t, lo = 0, hi = 1) {
  const u = clamp((t - lo) / (hi - lo), 0, 1)
  return u * u * (3 - 2 * u)
}

// +Y runs up the shaft and +Z points out through the axe blade. These
// dimensions are shared with the meshes, including the sharpened edge.
export const tools = {
  Bat: { scale: 1.3, radius: 0.064, stop: 0.05 },
  'Fire axe': { scale: 1.32, radius: 0.054, stop: 0.051 },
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

// The hit test follows the GLB handle in substeps, even at low frame rates.
export function meleeFrame(p) {
  const heading = p.swing?.heading ?? p.pose.hips
  const { q, base } = socketAt(p, p.weapon === 'Bat' ? 'BatSwing' : 'AxeSwing', swingPhase(p), heading)
  const axis = new Vector3(0, 1, 0).applyQuaternion(q)
  const tool = tools[p.weapon]
  const tip = base.clone().addScaledVector(axis, 0.91 * tool.scale)
  const edge =
    p.weapon === 'Bat'
      ? null
      : new Vector3(0, (p.reverse ? 0.811 : 0.84) * tool.scale, p.reverse ? -0.18 : 0.181)
          .applyQuaternion(q)
          .add(base)
  return { base, tip, edge, q, heading }
}

export function startSwing(p, w, heading = p.pose.moving ? p.pose.aim : p.angle) {
  // Finish the return segment before loading another forehand.
  const lifting = p.weapon === 'Bat' && p.reverse && p.chain > 0 && p.chain <= batCross
  if (lifting) p.reverse = false
  const kind = p.reverse ? 'backhand' : 'sweep'
  p.swing = { kind, time: 0, duration: w.delay, heading, hits: new Set(), pause: 0 }
  if (lifting) p.swing.lift = p.chain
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
    s.wall = { t, age: 0 }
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
  p.chain = Math.max(0, (p.chain ?? 0) - dt)
  if (bat && !p.swing && !p.chain) p.reverse = false
  let s = p.swing
  if (s?.lift) {
    const elapsed = Math.min(dt, s.lift)
    s.lift -= elapsed
    dt -= elapsed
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

      p.reverse = !p.reverse
      p.swing = null
      p.chain = bat ? batHold + batReturn : 0.39
      p.cool = 0
      if (!s.queued) return
      startSwing(p, w, s.heading)
      if (!bat) return
      s = p.swing
      previous = null
    }
  }
}
