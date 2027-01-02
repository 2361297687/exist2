import { CollisionSystem } from '../collision/CollisionSystem.js'
import { NavigationGrid } from './NavigationGrid.js'

export class WorldSystem {
  events = []
  elapsed = 0

  constructor({ blocks, barriers, grid, cover, random = Math.random } = {}) {
    this.random = random
    this.grid = grid && new NavigationGrid(grid)
    this.collision = new CollisionSystem({
      blocks,
      barriers,
      cover,
      invalidate: (staticChanged) => this.grid?.invalidate(staticChanged),
    })
  }

  get blocks() {
    return this.collision.blocks
  }
  get brokenGlass() {
    return this.collision.brokenGlass
  }
  get cover() {
    return this.collision.cover
  }
  set cover(value) {
    this.collision.cover = value
  }
  get revision() {
    return this.collision.revision
  }
  replaceBlocks(blocks) {
    this.collision.replaceBlocks(blocks)
  }
  isActive(id) {
    return this.collision.isActive(id)
  }
  setBarrier(id, active, occupants, radius) {
    return this.collision.setBarrier(id, active, occupants, radius)
  }
  solid(x, z, r) {
    return this.collision.solid(x, z, r)
  }
  obstructed(a, b, r) {
    return this.collision.obstructed(a, b, r)
  }

  navigation(a, p) {
    if (!this.obstructed(a, p, 0.28)) return { target: p, clear: true }
    if (!this.grid) return
    this.grid.prepare(this.blocks, this.collision.staticCount)
    const target = this.grid.waypoint(a, p, this.collision)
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
      collision: this.collision,
      events: this.events,
      brokenGlass: this.brokenGlass,
      random: () => this.random(),
      cover: () => this.cover,
      blocks: () => this.blocks,
      solid: (x, z, r) => this.solid(x, z, r),
      obstructed: (a, b, r) => this.obstructed(a, b, r),
      navigation: (a, p) => this.navigation(a, p),
    }
  }
}
