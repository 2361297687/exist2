import { collisionSettings as settings } from './settings.js'
import { Box3, Vector3 } from 'three'

const up = new Vector3(0, 1, 0)

export function surfaceContacts(world, ray, limit) {
  const { cover, brokenGlass, collision } = world
  const { origin, direction } = ray
  const hits =
    cover
      ?.contacts(ray, limit)
      .filter(
        (h) =>
          h.material !== 'glass' ||
          !brokenGlass.get(h.surface)?.some((p) => p.distanceToSquared(h.point) < 0.15 ** 2),
      ) ?? []
  if (!cover) {
    // Headless simulation before the first scene draw.
    const x1 = origin.x + direction.x * limit,
      z1 = origin.z + direction.z * limit
    const bounds = [
      Math.min(origin.x, x1),
      Math.min(origin.z, z1),
      Math.max(origin.x, x1),
      Math.max(origin.z, z1),
    ]
    for (const [x, z, X, Z] of collision?.query(bounds) ?? world.blocks) {
      const point = ray.intersectBox(
        new Box3(new Vector3(x, 0, z), new Vector3(X, settings.fallbackHeight, Z)),
        new Vector3(),
      )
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
  return hits
}

export function breakGlass(brokenGlass, glass) {
  // Simultaneous pellets see the same intact pane. Later rounds can
  // pass through the broken patch without losing energy a second time.
  for (const h of glass) {
    let holes = brokenGlass.get(h.surface)
    if (!holes) brokenGlass.set(h.surface, (holes = []))
    if (!holes.some((p) => p.distanceToSquared(h.point) < 0.1 ** 2)) holes.push(h.point)
  }
}
