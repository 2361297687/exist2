import { collisionSettings as settings } from './settings.js'
import { layers } from './CollisionLayers.js'
import { StaticCollider, rectangle } from './StaticCollider.js'
import { overlap } from './Raycast.js'

export class CollisionSystem {
  #walls
  #static
  #gates
  #barriers = new Map()
  #snapshot
  #invalidate
  revision = 0
  brokenGlass = new WeakMap()

  constructor({ blocks = [], barriers = [], cover, invalidate } = {}) {
    this.cover = cover
    this.#invalidate = invalidate
    this.#setStatic(blocks)
    for (const { id, bounds, active = true } of barriers) {
      if (typeof id !== 'string' || !id || this.#barriers.has(id))
        throw new Error('无效或重复的障碍编号 ' + id)
      this.#barriers.set(id, { bounds: rectangle(bounds), active: !!active, order: this.#barriers.size })
    }
    this.#gates = new StaticCollider([...this.#barriers.values()])
  }

  #setStatic(blocks) {
    const walls = blocks.map(rectangle)
    this.#static = new StaticCollider(walls.map((bounds, order) => ({ bounds, order, active: true })))
    this.#walls = walls
  }
  get staticCount() {
    return this.#walls.length
  }
  // Navigation needs a flat, stable snapshot. Point and ray queries never do.
  get blocks() {
    if (!this.#snapshot) {
      const blocks = this.#walls.slice()
      for (const item of this.#barriers.values()) if (item.active) blocks.push(item.bounds)
      this.#snapshot = Object.freeze(blocks)
    }
    return this.#snapshot
  }
  #changed(staticChanged, bounds) {
    this.#snapshot = null
    this.revision++
    this.#invalidate?.(staticChanged, bounds)
  }
  replaceBlocks(blocks) {
    this.#setStatic(blocks)
    this.#changed(true)
  }
  #barrier(id) {
    const item = this.#barriers.get(id)
    if (!item) throw new RangeError('未知的世界障碍 ' + id)
    return item
  }
  barrierBounds(id) {
    return this.#barrier(id).bounds
  }
  isActive(id) {
    return this.#barrier(id).active
  }
  setBarrier(id, active, occupants = [], radius = settings.doorway) {
    const item = this.#barrier(id)
    if (item.active === !!active) return false
    if (active && occupants.some((p) => overlap(p.x, p.z, radius, item.bounds))) return false
    item.active = !!active
    this.#changed(false, item.bounds)
    return true
  }
  solid(x, z, radius = settings.body, mask = layers.obstacles) {
    return !!(
      (mask & layers.static && this.#static.solid(x, z, radius)) ||
      (mask & layers.barrier && this.#gates.solid(x, z, radius))
    )
  }
  ray(x, z, dx, dz, limit, radius = 0, mask = layers.obstacles) {
    if (mask & layers.static) limit = this.#static.ray(x, z, dx, dz, limit, radius)
    if (limit && mask & layers.barrier) limit = this.#gates.ray(x, z, dx, dz, limit, radius)
    return limit
  }
  obstructed(a, b, radius = settings.sight, mask = layers.obstacles) {
    return this.ray(a.x, a.z, b.x - a.x, b.z - a.z, 1, radius, mask) < 1
  }
  query(bounds, mask = layers.obstacles) {
    const result = mask & layers.static ? this.#static.query(bounds) : []
    if (mask & layers.barrier) return result.concat(this.#gates.query(bounds))
    return result
  }
}

// Standalone actor simulations may supply a live, mutable list instead
// of a world. Only cache immutable snapshots, never stale script edits.
export function liveObstacles(read) {
  if (!read) return new CollisionSystem()
  let previous, index
  function current() {
    const blocks = read()
    if (blocks !== previous) {
      index = new CollisionSystem({ blocks })
      previous = Object.isFrozen(blocks) && blocks.every(Object.isFrozen) ? blocks : undefined
    }
    return index
  }
  return {
    solid: (...args) => current().solid(...args),
    obstructed: (...args) => current().obstructed(...args),
    ray: (...args) => current().ray(...args),
    query: (...args) => current().query(...args),
  }
}
