import { NavigationGrid } from './NavigationGrid.js'
import { NavigationScheduler } from './NavigationScheduler.js'
import { PathCache } from './PathCache.js'
import { settings } from './settings.js'

export class NavigationSystem {
  #last = new WeakMap()
  constructor({ grid, query, obstructed, options }) {
    if (typeof obstructed !== 'function' || (grid && typeof query !== 'function'))
      throw new TypeError('缺少寻路障碍查询')
    this.config = settings(options)
    this.obstructed = obstructed
    this.grid = grid && new NavigationGrid({ ...grid, chunkCells: this.config.chunkCells }, query)
    this.scheduler = new NavigationScheduler(this.config.workPerFrame)
    this.cache = new PathCache(this.config.cacheSize)
  }
  get ready() {
    return this.grid?.ready ?? false
  }
  get cachedTargets() {
    return this.cache.fields.size
  }
  get stats() {
    let expanded = 0,
      cells = 0
    for (const field of this.cache.fields.values()) {
      expanded += field.expanded
      cells += field.cells
    }
    return {
      chunks: this.grid?.chunkCount ?? 0,
      builds: this.grid?.builds ?? 0,
      targets: this.cachedTargets,
      hits: this.cache.hits,
      misses: this.cache.misses,
      pending: this.scheduler.jobs.size,
      work: this.scheduler.used,
      expanded,
      cells,
    }
  }
  invalidate(staticChanged = false, bounds) {
    this.grid?.invalidate(staticChanged, bounds)
    this.scheduler.jobs.clear()
    this.cache.fields.clear()
    this.#last = new WeakMap()
  }
  beginFrame() {
    this.scheduler.beginFrame()
  }

  // A previous corner is usable only while still ahead, close to the
  // same goal and unobstructed. A pending route never grants attack range.
  #previous(from, goal) {
    const prev = this.#last.get(from)
    if (!prev || Math.hypot(prev.x - goal.x, prev.z - goal.z) > 2) return
    const target = prev.target
    const dx = target.x - from.x,
      dz = target.z - from.z
    if (
      dx * prev.dx + dz * prev.dz <= 0 ||
      Math.hypot(dx, dz) < 0.25 ||
      this.obstructed(from, target, this.config.smoothingClearance)
    )
      return
    return { target, clear: false }
  }

  route(from, goal, scheduled = false) {
    const { grid, config, scheduler } = this
    if (!this.obstructed(from, goal, config.directClearance)) {
      this.#last.delete(from)
      return { target: goal, clear: true }
    }
    if (!grid) return
    const id = grid.cell(goal),
      cell = grid.cell(from)
    if (id < 0 || cell < 0) return
    const field = this.cache.acquire(grid, id, goal, scheduled)
    if (!field) return this.#previous(from, goal)
    if (field.request(cell)) {
      if (scheduled) {
        scheduler.jobs.add(field)
        scheduler.run()
        if (!field.resolved(cell)) return this.#previous(from, goal)
      } else scheduler.finish(field)
    }
    const target = field.waypoint(cell, from, this.obstructed, config.lookAhead, config.smoothingClearance)
    if (!target) {
      this.#last.delete(from)
      return
    }
    if (scheduled)
      this.#last.set(from, { x: goal.x, z: goal.z, target, dx: target.x - from.x, dz: target.z - from.z })
    return { target, clear: false }
  }
}
