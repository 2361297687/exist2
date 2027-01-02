import * as sockets from './sockets.js'
import { attackData } from '../core/attack.js'
import { weapons } from '../registry.js'
import { socketAt, swingPhase } from '../animation/trajectory.js'
import { Vector3 } from 'three'
import { wrap } from '../../character/pose.js'
import { toolContact } from '../../combat/targeting.js'

const clamp = (x, a, b) => Math.max(a, Math.min(x, b))

function smooth(t, lo = 0, hi = 1) {
  const u = clamp((t - lo) / (hi - lo), 0, 1)
  return u * u * (3 - 2 * u)
}

// +Y runs up the shaft and +Z points out through the axe blade. These
// dimensions are shared with the meshes, including the sharpened edge.
export const tools = Object.fromEntries(
  Object.entries(weapons)
    .filter(([, w]) => w.tool)
    .map(([name, w]) => [name, w.tool]),
)

// Keep the finishing side available briefly, then lift the bat back
// to the right shoulder. The axe retains its alternating grip.
const batHold = 0.14
const batReturn = 0.38
// Remaining return time when the bat starts crossing the body and
// when it is upright enough to load the next forehand.
const batCross = 0.26

// The hit test follows the GLB handle in substeps, even at low frame rates.
export function meleeFrame(p, state = p) {
  const heading = state.swing?.heading ?? p.pose?.hips ?? p.angle
  const { q, base } = socketAt(p, weapons[state.weapon].clip, swingPhase(state), heading)
  const axis = new Vector3(0, 1, 0).applyQuaternion(q)
  const tool = tools[state.weapon]
  const tip = base.clone().addScaledVector(axis, sockets.tip[1] * tool.scale)
  const edge = weapons[state.weapon].returnToGuard
    ? null
    : new Vector3()
        .fromArray(state.reverse ? sockets.pick : sockets.edge)
        .multiply({ x: 1, y: tool.scale, z: 1 })
        .applyQuaternion(q)
        .add(base)
  return { base, tip, edge, q, heading }
}

export function startSwing(p, w, state, heading = p.pose?.moving ? p.pose.aim : p.angle) {
  // Finish the return segment before loading another forehand.
  const lifting =
    weapons[state.weapon].returnToGuard && state.reverse && state.chain > 0 && state.chain <= batCross
  if (lifting) state.reverse = false
  const kind = state.reverse ? 'backhand' : 'sweep'
  state.swing = { kind, time: 0, duration: w.delay, heading, hits: new Set(), pause: 0 }
  if (lifting) state.swing.lift = state.chain
  state.cool = w.delay
  state.chain = 0
}

function strike(game, p, w, state, frame, previous) {
  const s = state.swing,
    tool = tools[state.weapon]
  const t = s.time / s.duration
  if (
    game.obstructed(p, frame.base) ||
    game.obstructed(frame.base, frame.tip) ||
    (frame.edge && game.obstructed(frame.tip, frame.edge))
  ) {
    s.wall = { t, age: 0 }
    s.pause = tool.stop
    s.queued = false
    game.events.push({ type: 'clash', weapon: state.weapon, kind: 'wall' })
    return
  }
  const dir = s.heading,
    sn = Math.sin(dir),
    c = Math.cos(dir)
  for (const a of game.targetQueries?.nearby(p, w.melee) ?? game.enemies) {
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
    game.damage(
      a,
      w.damage,
      p,
      angle,
      offset,
      depth,
      contact,
      1,
      attackData(p, w, state, frame.base, velocity),
    )
    if (!s.hits.size) {
      s.pause = tool.stop
      game.events.push({ type: 'clash', weapon: state.weapon, kind: 'body' })
    }
    s.hits.add(a)
  }
}

export function advanceMelee(game, p, w, state, pressed, dt) {
  const bat = weapons[state.weapon].returnToGuard
  state.chain = Math.max(0, (state.chain ?? 0) - dt)
  if (bat && !state.swing && !state.chain) state.reverse = false
  let s = state.swing
  if (s?.lift) {
    const elapsed = Math.min(dt, s.lift)
    s.lift -= elapsed
    dt -= elapsed
  }
  if (pressed) {
    if (!state.swing && !state.cool) startSwing(p, w, state)
    else if (state.swing && !state.swing.wall && (bat || state.swing.time >= 0.32 * state.swing.duration))
      state.swing.queued = true
  }
  s = state.swing
  if (!s || s.lift) return
  const { lock, start, end, unlock, release } = w.timing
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
        if (bat && state.reverse) state.chain = batReturn
        state.swing = null
        state.cool = 0
      }
      return
    }
    const step = Math.min(dt, bat && !state.reverse ? 1 / 720 : 1 / 480)
    const progress = (s.time + step) / s.duration
    const active = progress >= start && progress <= end
    if (active && !previous) previous = meleeFrame(p, state)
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
        game.events.push({ type: 'shot', weapon: state.weapon, x: p.x, z: p.z, angle: s.heading })
        game.emitNoise(p, 6)
      }
      const frame = meleeFrame(p, state)
      strike(game, p, w, state, frame, previous)
      previous = frame
    }
    if ((s.queued && progress >= release) || progress >= 1) {
      // A buffered return starts at the exact finishing pose, without
      // going through the idle shoulder reset.

      state.reverse = !state.reverse
      state.swing = null
      state.chain = bat ? batHold + batReturn : 0.39
      state.cool = 0
      if (!s.queued) return
      startSwing(p, w, state, s.heading)
      if (!bat) return
      s = state.swing
      previous = null
    }
  }
}
