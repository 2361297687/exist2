import { surfaceContacts, breakGlass } from '../collision/SurfaceContacts.js'
import { Ray, Vector3 } from 'three'
import { multipliers, targets } from './targeting.js'

export function damageScale(w, distance) {
  const u = Math.min(1, Math.max(0, (distance - w.effective) / (w.range - w.effective)))
  return 1 - (1 - w.remaining) * u * u * (3 - 2 * u)
}

// Each penetration spends a finite budget and reduces both damage and
// impulse. A pellet can cut through glass, but not a door or a torso.
const resistance = { glass: 0.07, wood: 0.32, door: 0.58, car: 0.79, arm: 0.36, leg: 0.5, trunk: 0.82 }
function contacts(game, ray, limit) {
  const { origin, direction } = ray
  const hits = surfaceContacts(game, ray, limit)
  // The broad phase includes leaning limbs and bodies still in flight.
  for (const a of game.targetQueries?.along(ray, limit) ?? game.enemies) {
    const rig = targets(a)
    if (rig) {
      if (ray.distanceSqToPoint(rig.waist) <= 3) hits.push(...game.character(a).contacts(ray, limit))
    } else if (a.hp > 0) {
      const d = Math.hypot(direction.x, direction.z)
      const dx = a.x - origin.x,
        dz = a.z - origin.z
      const depth = (dx * direction.x + dz * direction.z) / (d * d)
      if (depth < 0 || depth > limit || Math.abs(dx * direction.z - dz * direction.x) > 0.43 * d) continue
      const point = ray.at(depth, new Vector3())
      if (point.y >= 0 && point.y <= 1.8)
        hits.push({ a, point, depth, part: 'chest', region: 'chest', side: 0 })
    }
  }
  return hits.sort((a, b) => a.depth - b.depth)
}

// Clamp the muzzle to the first contact if a long barrel would poke
// through a wall or a grappling enemy. No backwards rays at point blank.
export function guardMuzzle(game, shoulder, origin) {
  const toTip = origin.clone().sub(shoulder)
  const length = toTip.length()
  const guard = new Ray(shoulder, toTip.normalize())
  const first = contacts(game, guard, length)[0]
  if (first) guard.at(Math.max(0, first.depth), origin)
  return first
}

function resolve(game, p, w, a, hits) {
  const total = hits.reduce((n, h) => n + h.weight, 0)
  const direction = new Vector3()
  const byPart = new Map()
  let damage = 0,
    range = 0,
    share = 0
  for (const h of hits) {
    h.weight /= total
    direction.addScaledVector(h.direction, h.weight)
    range += h.weight * h.depth
    share += h.transfer / (w.pellets || 1)
    const key = h.part + h.side
    byPart.set(key, (byPart.get(key) || 0) + h.weight)
    damage += h.damage
  }
  // Only the loss of support happens once. All individual levers, sides
  // and directions survive into the joint solver.
  const main = hits.reduce((b, h) => (byPart.get(h.part + h.side) > byPart.get(b.part + b.side) ? h : b))
  const angle = Math.atan2(direction.x, direction.z)
  const slope = direction.y / Math.hypot(direction.x, direction.z)
  const offset = (a.x - main.point.x) * Math.cos(angle) - (a.z - main.point.z) * Math.sin(angle)
  game.damage(a, damage, p, angle, offset, range, { ...main, slope, range, hits }, share, w)
  for (const h of hits)
    if (h !== main) game.events.push({ type: 'spray', point: h.point, angle: h.angle, slope: h.slope })
}

export function traceShot(game, p, attack, first, spread) {
  const w = attack
  const origin = new Vector3().copy(attack.origin)
  const { direction } = attack
  const yaw = Math.atan2(direction.x, direction.z)
  const pitch = Math.asin(direction.y)
  const groups = new Map()
  const glass = []
  for (let i = 0; i < (w.pellets || 1); i++) {
    const angle = yaw + spread * (2 * game.random() - 1)
    const vertical = pitch + spread * (w.pellets ? 0.69 : 0.76) * (2 * game.random() - 1)
    const slope = Math.tan(Math.max(-1.49, Math.min(1.49, vertical)))
    const dx = Math.sin(angle),
      dz = Math.cos(angle)
    const ray = new Ray(origin, new Vector3(dx, slope, dz).normalize())
    const list = contacts(game, ray, w.range)
    if (first) {
      const index = list.findIndex((h) =>
        first.a
          ? first.a === h.a && first.region === h.region && first.side === h.side
          : first.surface
            ? first.surface === h.surface
            : first.material === h.material,
      )
      if (index >= 0) list.splice(index, 1)
      list.unshift({ ...first, depth: 0 })
    }
    const seen = new Map()
    let energy = 1,
      reach = w.range
    for (const h of list) {
      let kind = h.material
      if (h.a) {
        const limb = h.part === 'arm' || h.part === 'leg'
        kind = limb ? h.part : 'trunk'
        // Overlapping capsules of the same limb or trunk are a single wound.
        if (!seen.has(h.a)) seen.set(h.a, new Set())
        const key = limb ? kind + h.side : kind
        if (seen.get(h.a).has(key)) continue
        seen.get(h.a).add(key)
      }
      const cost = resistance[kind] ?? Infinity
      const remaining = Math.max(0, energy - cost / w.penetration)
      if (h.a) {
        const transfer = energy - remaining
        if (!groups.has(h.a)) groups.set(h.a, [])
        const { a, ...contact } = h
        groups.get(a).push({
          ...contact,
          angle,
          slope,
          direction: ray.direction,
          damage: w.damage * energy * multipliers[h.region] * damageScale(w, h.depth),
          transfer,
          weight: transfer * Math.exp(-h.depth / 9.5),
        })
      } else {
        if (h.material === 'glass') glass.push(h)
        game.events.push({ type: 'surface', ...h, direction: ray.direction })
      }
      energy = remaining
      if (energy <= 0) {
        reach = h.depth
        break
      }
    }
    game.events.push({
      type: 'trail',
      ...origin,
      dx,
      dz,
      slope,
      reach: reach / Math.hypot(1, slope),
      weapon: attack.weaponId,
    })
  }
  breakGlass(game.brokenGlass, glass)
  for (const [a, hits] of groups) resolve(game, p, w, a, hits)
}
