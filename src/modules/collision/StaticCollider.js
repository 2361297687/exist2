import { collisionSettings as settings } from './settings.js'
import { entry, overlap } from './Raycast.js'

export function rectangle(box) {
  if (
    !Array.isArray(box) ||
    box.length !== 4 ||
    !box.every(Number.isFinite) ||
    box[0] >= box[2] ||
    box[1] >= box[3]
  )
    throw new RangeError('无效的世界障碍矩形')
  return Object.freeze([...box])
}

// Build once per layout. Long walls occupy a single leaf, even when they
// cross many blocks. Barriers have fixed bounds and a live active flag.
function build(items) {
  const bounds = [Infinity, Infinity, -Infinity, -Infinity]
  for (const { bounds: b } of items) {
    bounds[0] = Math.min(bounds[0], b[0])
    bounds[1] = Math.min(bounds[1], b[1])
    bounds[2] = Math.max(bounds[2], b[2])
    bounds[3] = Math.max(bounds[3], b[3])
  }
  if (items.length <= settings.leafSize) return { bounds, items }
  const axis = bounds[2] - bounds[0] >= bounds[3] - bounds[1] ? 0 : 1
  items.sort(({ bounds: a }, { bounds: b }) => a[axis] + a[axis + 2] - b[axis] - b[axis + 2])
  const mid = items.length >> 1
  return { bounds, left: build(items.slice(0, mid)), right: build(items.slice(mid)) }
}

function solid(node, x, z, r) {
  if (!overlap(x, z, r, node.bounds)) return false
  if (!node.items) return solid(node.left, x, z, r) || solid(node.right, x, z, r)
  for (const item of node.items) if (item.active && overlap(x, z, r, item.bounds)) return true
  return false
}

function cast(node, x, z, ix, iz, limit, r) {
  if (entry(node.bounds, x, z, ix, iz, limit, r) >= limit) return limit
  if (!node.items) {
    limit = cast(node.left, x, z, ix, iz, limit, r)
    return limit === 0 ? 0 : cast(node.right, x, z, ix, iz, limit, r)
  }
  for (const item of node.items) {
    if (item.active) limit = entry(item.bounds, x, z, ix, iz, limit, r)
    if (limit === 0) break
  }
  return limit
}

function intersects(a, b) {
  return a[0] <= b[2] && a[2] >= b[0] && a[1] <= b[3] && a[3] >= b[1]
}

function collect(node, bounds, out) {
  if (!intersects(node.bounds, bounds)) return
  if (node.items) {
    for (const item of node.items) if (item.active && intersects(item.bounds, bounds)) out.push(item)
  } else {
    collect(node.left, bounds, out)
    collect(node.right, bounds, out)
  }
}

export class StaticCollider {
  #root
  constructor(items) {
    this.#root = items.length ? build(items.slice()) : null
  }
  solid(x, z, r) {
    return this.#root !== null && solid(this.#root, x, z, r)
  }
  ray(x, z, dx, dz, limit, r) {
    return this.#root ? cast(this.#root, x, z, 1 / (dx || 1e-10), 1 / (dz || 1e-10), limit, r) : limit
  }
  query(bounds) {
    const out = []
    if (this.#root) collect(this.#root, bounds, out)
    // Preserve level order for ragdoll corner resolution and equal-depth hits.
    return out.sort((a, b) => a.order - b.order).map((item) => item.bounds)
  }
}
