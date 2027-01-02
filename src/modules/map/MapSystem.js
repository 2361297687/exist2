import { ChunkIndex } from './ChunkIndex.js'

// Level-specific routing, labels and positions come from the layout. Physical
// obstacles belong to WorldSystem and do not depend on drawing distance.
export class MapSystem {
  constructor(layout) {
    this.layout = layout
    this.pickups = new ChunkIndex(layout.chunkSize)
    for (const point of layout.pickups ?? []) {
      this.pickups.add(point, [point.x, point.z, point.x, point.z])
    }
  }

  district(point) {
    return this.layout.district(point)
  }

  waypoint(point) {
    return this.layout.waypoint(point)
  }

  nearestPickup({ x, z }, radius, available) {
    let best,
      distance = radius
    for (const point of this.pickups.query([x - radius, z - radius, x + radius, z + radius])) {
      const d = Math.hypot(point.x - x, point.z - z)
      if (d < distance && (!available || available(point))) {
        best = point
        distance = d
      }
    }
    return best
  }
}
