import { CollisionSystem } from '../collision/CollisionSystem.js'
import { layers } from '../collision/CollisionLayers.js'
import { NavigationSystem } from '../navigation/NavigationSystem.js'

export class WorldSystem {
  events = []
  elapsed = 0

  constructor({ blocks, barriers, grid, navigation, cover, random = Math.random } = {}) {
    this.random = random
    this.collision = new CollisionSystem({
      blocks,
      barriers,
      cover,
      invalidate: (staticChanged, bounds) => this.navigator.invalidate(staticChanged, bounds),
    })
    this.navigator = new NavigationSystem({
      grid,
      options: navigation,
      query: (bounds, active) => this.collision.query(bounds, active ? layers.barrier : layers.static),
      obstructed: (a, b, r) => this.obstructed(a, b, r),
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

  // Compatibility for existing tools inspecting readiness and target counts.
  get grid() {
    return this.navigator.grid && this.navigator
  }
  navigation(a, p) {
    return this.navigator.route(a, p)
  }

  advance(dt, firstStep = true) {
    if (!Number.isFinite(dt) || dt <= 0) return false
    if (firstStep) this.navigator.beginFrame()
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
      navigation: (a, p) => this.navigator.route(a, p, true),
    }
  }
}
