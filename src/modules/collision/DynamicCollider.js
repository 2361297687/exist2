import { collisionSettings as settings } from './settings.js'
// The host owns moving objects and their spatial index. Never duplicate
// registration here. Keep deterministic hit priority across cell changes.
export class DynamicCollider {
  constructor(entities, kind) {
    this.entities = entities
    this.kind = kind
  }
  #ordered(list) {
    return list.sort((a, b) => this.entities.idOf(a) - this.entities.idOf(b))
  }
  nearby(center, radius, ordered = true) {
    const result = this.entities.query(center, radius, this.kind)
    return ordered ? this.#ordered(result) : result
  }
  aroundBox([x, z, X, Z], radius = settings.doorway) {
    const center = { x: (x + X) / 2, z: (z + Z) / 2 }
    const extent = Math.hypot((X - x) / 2 + radius, (Z - z) / 2 + radius)
    return this.entities.query(center, extent, this.kind)
  }
  along({ origin, direction }, length, padding = settings.targetPadding) {
    const dx = direction.x * length,
      dz = direction.z * length
    const center = { x: origin.x + dx / 2, z: origin.z + dz / 2 }
    const squared = dx * dx + dz * dz
    const candidates = this.entities.query(center, Math.sqrt(squared) / 2 + padding, this.kind)
    return this.#ordered(
      candidates.filter((a) => {
        const x = a.x - origin.x,
          z = a.z - origin.z
        const t = squared ? Math.max(0, Math.min(1, (x * dx + z * dz) / squared)) : 0
        return (x - t * dx) ** 2 + (z - t * dz) ** 2 <= padding ** 2
      }),
    )
  }
}
