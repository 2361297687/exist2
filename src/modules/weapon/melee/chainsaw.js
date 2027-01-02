import { attackData } from '../core/attack.js'
import { weapons } from '../registry.js'
import { socketAt, toolDuration } from '../animation/trajectory.js'
import { Vector3 } from 'three'
import { toolContact } from '../../combat/targeting.js'

import { bar, handles } from '../types/chainsaw/geometry.js'
export function sawFrame(p, state = p) {
  const active = state.saw?.active
  const clip = active ? weapons[state.weapon].activeClip : weapons[state.weapon].clip
  const duration = toolDuration(clip)
  const { base, q, heading } = socketAt(
    p,
    clip,
    ((p.clock ?? 0) % duration) / duration,
    p.pose?.hips ?? p.angle,
  )
  const tip = new Vector3(0, bar.y, bar.end).applyQuaternion(q).add(base)
  const root = new Vector3(0, bar.y, bar.start).applyQuaternion(q).add(base)
  return { heading, base, q, root, tip, handles }
}

export function advanceSaw(game, p, w, state, active, dt) {
  const saw = (state.saw ??= { rev: 0, phase: 0, active: false, contact: 0 })
  if (active && !saw.active) {
    game.emitNoise(p, 14)
  }
  saw.active = active
  saw.rev += (Number(active) - saw.rev) * (1 - Math.exp(-dt * (active ? 27 : 15)))
  if (!active && saw.rev < 0.004) saw.rev = 0
  saw.phase = (saw.phase + dt * saw.rev * 7.3) % 1
  saw.contact = active ? Math.max(0, saw.contact - dt) : 0
  if (!active || state.cool > 0) return

  // Limit damage to the moving chain. Stop at the first body in the
  // kerf, allowing a close target in front of a wall to still be cut.
  const { root, tip, heading } = sawFrame(p, state)
  const sn = Math.sin(heading),
    c = Math.cos(heading)
  let victim,
    hit,
    depth = Infinity
  for (const a of game.targetQueries?.nearby(p, w.melee) ?? game.enemies) {
    const dx = a.x - p.x,
      dz = a.z - p.z
    if (a.hp <= 0 || Math.hypot(dx, dz) > w.melee || dx * sn + dz * c <= 0 || game.obstructed(p, a)) continue
    const contact = toolContact(a, { base: root, tip }, bar.radius + 0.012)
    if (!contact || game.obstructed(p, contact.point) || game.obstructed(root, contact.point)) continue
    const d = (contact.point.x - p.x) * sn + (contact.point.z - p.z) * c
    if (d >= depth) continue
    victim = a
    depth = d
    hit = contact
  }
  if (!victim) return
  const offset = (hit.point.x - victim.x) * c - (hit.point.z - victim.z) * sn
  hit.slope = -0.17
  game.damage(
    victim,
    w.damage,
    p,
    heading,
    offset,
    depth,
    hit,
    1,
    attackData(p, w, state, root, tip.clone().sub(root).normalize()),
  )
  state.cool = w.delay
  saw.contact = w.delay
  game.events.push({ type: 'clash', weapon: state.weapon, kind: 'body' })
}
