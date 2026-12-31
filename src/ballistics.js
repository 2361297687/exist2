import { Box3, Ray, Vector3 } from 'three'
import { CharacterBody } from './characterBody.js'
import { multipliers, spreadAngle, targets } from './targeting.js'

export function damageScale(w, distance) {
  const u = Math.min(1, Math.max(0, (distance - w.effective) / (w.range - w.effective)))
  return 1 - (1 - w.remaining) * u * u * (3 - 2 * u)
}

// Each penetration spends a finite budget and reduces both damage and
// impulse. A pellet can cut through glass, but not a door or a torso.
const resistance = { glass: 0.07, wood: 0.32, door: 0.58, car: 0.79, arm: 0.36, leg: 0.5, trunk: 0.82 }
const up = new Vector3(0, 1, 0)

function contacts(game, ray, limit) {
  const { origin, direction } = ray
  const hits =
    game.cover
      ?.contacts(ray, limit)
      .filter(
        (h) =>
          h.material !== 'glass' ||
          !game.brokenGlass.get(h.surface)?.some((p) => p.distanceToSquared(h.point) < 0.15 ** 2),
      ) ?? []
  if (!game.cover) {
    // Headless simulation before the first scene draw.
    for (const [x, z, X, Z] of game.blocks) {
      const point = ray.intersectBox(new Box3(new Vector3(x, 0, z), new Vector3(X, 3.6, Z)), new Vector3())
      if (point && point.distanceTo(origin) <= limit)
        hits.push({
          point,
          depth: point.distanceTo(origin),
          material: 'concrete',
          normal: direction.clone().negate(),
        })
    }
  }
  if (direction.y < 0) {
    const depth = -origin.y / direction.y
    if (depth >= 0 && depth <= limit)
      hits.push({ depth, point: ray.at(depth, new Vector3()), material: 'ground', normal: up })
  }
  for (const a of game.enemies) {
    const rig = targets(a)
    if (rig) {
      if (ray.distanceSqToPoint(rig.waist) <= 3) hits.push(...CharacterBody.for(game, a).contacts(ray, limit))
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
function barrel(game, p, w, sight) {
  const model = game.barrel?.(p)
  const yaw = p.angle + (sight ? 0 : p.drift * 0.68)
  const slope = sight?.slope ?? (sight ? 0 : p.climb * 0.92)
  const direction = model?.direction ?? new Vector3(Math.sin(yaw), slope, Math.cos(yaw)).normalize()
  const shoulder = new Vector3(p.x, 1.38, p.z)
  const origin =
    model?.origin ??
    shoulder.clone().addScaledVector(direction, w.muzzle / Math.hypot(direction.x, direction.z))
  const toTip = origin.clone().sub(shoulder)
  const length = toTip.length()
  const guard = new Ray(shoulder, toTip.normalize())
  const first = contacts(game, guard, length)[0]
  if (first) guard.at(Math.max(0, first.depth), origin)
  return { origin, direction, first }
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
  game.damage(a, damage, p, angle, offset, range, { ...main, slope, range, hits }, share)
  for (const h of hits)
    if (h !== main) game.events.push({ type: 'spray', point: h.point, angle: h.angle, slope: h.slope })
}

export function fire(game, p, w, sight) {
  const { origin, direction, first } = barrel(game, p, w, sight)
  const yaw = Math.atan2(direction.x, direction.z)
  const pitch = Math.asin(direction.y)
  game.events.push({ type: 'shot', ...origin, angle: yaw, weapon: p.weapon, slope: Math.tan(pitch) })
  for (const a of game.enemies) if (Math.hypot(a.x - p.x, a.z - p.z) < 10) a.alert = true
  const spread = spreadAngle(p, w)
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
      weapon: p.weapon,
    })
  }
  // Simultaneous pellets see the same intact pane. Later rounds can
  // pass through the broken patch without losing energy a second time.
  for (const h of glass) {
    let holes = game.brokenGlass.get(h.surface)
    if (!holes) game.brokenGlass.set(h.surface, (holes = []))
    if (!holes.some((p) => p.distanceToSquared(h.point) < 0.1 ** 2)) holes.push(h.point)
  }
  for (const [a, hits] of groups) resolve(game, p, w, a, hits)
}
