import { Euler, Quaternion, Vector3 } from 'three'
import { toolContact } from './targeting.js'

// Local +Z runs down the guide bar. Its two sprockets define both the
// path of the teeth and the limits of the cutting area.
export const bar = { start: 0.31, end: 1.087, y: -0.046, radius: 0.073 }
export const handles = [
  [0, 0, 0],
  [0.105, 0.161, 0.224],
]

export function sawFrame(p) {
  const saw = p.saw
  const rev = saw?.rev ?? 0
  const g = p.pose
  const heading = g.aim
  const sn = Math.sin(heading),
    c = Math.cos(heading)
  const reach = Math.min(1, (p.equip ?? 0) / 0.23)
  const rumble = Math.sin((p.clock ?? 0) * 113) * rev
  const x = -0.102 + rev * 0.054 + 0.015 * g.armDrive
  const y = 1.035 + 0.106 * rev + 0.006 * rumble + 0.022 * g.stepLift - 0.047 * g.sprint - 0.059 * reach
  const z = 0.239 + 0.082 * rev + 0.1 * reach - 0.048 * g.struggle
  const base = new Vector3(p.x + x * c + z * sn, y, p.z + z * c - x * sn)
  const q = new Quaternion().setFromEuler(
    new Euler(
      (1 - rev) * (0.254 - 0.22 * reach) + 0.009 * rumble,
      heading + (0.42 + g.sprint * 0.29) * (1 - rev) + 0.034 * rev,
      -0.075 - 0.16 * (1 - rev) + 0.015 * rumble,
      'YXZ',
    ),
  )
  const tip = new Vector3(0, bar.y, bar.end).applyQuaternion(q).add(base)
  const root = new Vector3(0, bar.y, bar.start).applyQuaternion(q).add(base)
  return {
    heading,
    base,
    tip,
    root,
    q,
    handles,
    twist: -0.127 - 0.089 * g.armDrive,
    lean: 0.081 * rev + 0.18 * reach,
    compress: 0.019 * rev,
    grip: 0.43 + rev * 0.5,
    push: 0.032 * rev,
  }
}

export function advanceSaw(game, p, w, active, dt) {
  p.equip = Math.max(0, (p.equip ?? 0) - dt)
  const saw = (p.saw ??= { rev: 0, phase: 0, active: false, contact: 0 })
  if (active && !saw.active) {
    for (const a of game.enemies) if (Math.hypot(a.x - p.x, a.z - p.z) < 11) a.alert = true
  }
  saw.active = active
  saw.rev += (Number(active) - saw.rev) * (1 - Math.exp(-dt * (active ? 27 : 15)))
  if (!active && saw.rev < 0.004) saw.rev = 0
  saw.phase = (saw.phase + dt * saw.rev * 7.3) % 1
  saw.contact = active ? Math.max(0, saw.contact - dt) : 0
  if (!active || p.cool > 0) return

  // Limit damage to the moving chain. Stop at the first body in the
  // kerf, allowing a close target in front of a wall to still be cut.
  const { root, tip, heading } = sawFrame(p)
  const sn = Math.sin(heading),
    c = Math.cos(heading)
  let victim,
    hit,
    depth = Infinity
  for (const a of game.enemies) {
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
  game.damage(victim, w.damage, p, heading, offset, depth, hit)
  p.cool = w.delay
  saw.contact = w.delay
  game.events.push({ type: 'clash', weapon: p.weapon, kind: 'body' })
}
