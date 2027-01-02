import { ray } from '../../spatial.js'
import { NavigationGrid } from './NavigationGrid.js'

function rectangle(box) {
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

function overlap(x, z, r, box) {
  return x > box[0] - r && x < box[2] + r && z > box[1] - r && z < box[3] + r
}

// One instance per session. Rules and actor lifetimes stay with their systems.
// The renderer may share its immutable cover geometry across several sessions.
export class WorldSystem {
  #static
  #blocks
  #barriers = new Map()
  events = []
  elapsed = 0
  brokenGlass = new WeakMap()
  revision = 0

  constructor({ blocks = [], barriers = [], grid, cover, random = Math.random } = {}) {
    this.cover = cover
    this.random = random
    this.grid = grid && new NavigationGrid(grid)
    this.#static = blocks.map(rectangle)
    for (const { id, bounds, active = true } of barriers) {
      if (typeof id !== 'string' || !id || this.#barriers.has(id))
        throw new Error('无效或重复的障碍编号 ' + id)
      this.#barriers.set(id, { bounds: rectangle(bounds), active: !!active })
    }
    this.#refresh()
  }

  get blocks() {
    return this.#blocks
  }

  #refresh() {
    const blocks = this.#static.slice()
    for (const item of this.#barriers.values()) if (item.active) blocks.push(item.bounds)
    this.#blocks = Object.freeze(blocks)
  }

  replaceBlocks(blocks) {
    this.#static = blocks.map(rectangle)
    this.#refresh()
    this.grid?.invalidate(true)
    this.revision++
  }

  #barrier(id) {
    const item = this.#barriers.get(id)
    if (!item) throw new RangeError('未知的世界障碍 ' + id)
    return item
  }

  isActive(id) {
    return this.#barrier(id).active
  }

  setBarrier(id, active, occupants = [], radius = 0.3) {
    const item = this.#barrier(id)
    if (item.active === !!active) return false
    if (active && occupants.some((p) => overlap(p.x, p.z, radius, item.bounds))) return false
    item.active = !!active
    this.#refresh()
    this.grid?.invalidate()
    this.revision++
    return true
  }

  solid(x, z, r = 0.29) {
    for (const box of this.#blocks) if (overlap(x, z, r, box)) return true
    return false
  }

  obstructed(a, b, r = 0.044) {
    return ray(a.x, a.z, b.x - a.x, b.z - a.z, 1, this.#blocks, r) < 1
  }

  navigation(a, p) {
    if (!this.obstructed(a, p, 0.28)) return { target: p, clear: true }
    if (!this.grid) return
    this.grid.prepare(this.#blocks, this.#static.length)
    const target = this.grid.waypoint(a, p, this.#blocks)
    if (target) return { target, clear: false }
  }

  advance(dt) {
    if (!Number.isFinite(dt) || dt <= 0) return false
    this.elapsed += dt
    return true
  }

  drainEvents() {
    return this.events.splice(0)
  }

  // Live queries follow door changes without rebinding the consumers.
  services() {
    return {
      events: this.events,
      brokenGlass: this.brokenGlass,
      random: () => this.random(),
      cover: () => this.cover,
      blocks: () => this.blocks,
      solid: (x, z, r) => this.solid(x, z, r),
      obstructed: (a, b) => this.obstructed(a, b),
      navigation: (a, p) => this.navigation(a, p),
    }
  }
}
