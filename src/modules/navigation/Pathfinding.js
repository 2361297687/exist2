import { RegionSearch } from './RegionSearch.js'

// One shared route tree per goal cell. Fill local directions only in
// connected areas where pursuers actually need a waypoint.
export class PathField {
  #search
  #failed = new Set()
  #next = new Map()
  #pending = new Set()
  #work
  constructor(grid, id, goal) {
    this.grid = grid
    this.id = id
    this.goal = { x: goal.x, z: goal.z }
  }
  get pending() {
    return this.#pending.size > 0
  }
  get expanded() {
    return this.#search?.expanded ?? 0
  }
  get cells() {
    return this.#next.size
  }

  resolved(cell) {
    return this.#next.has(cell) || this.#failed.has(cell)
  }

  request(cell) {
    if (this.resolved(cell)) return false
    this.#pending.add(cell)
    return true
  }

  step() {
    const cell = this.#pending.values().next().value
    this.#work ??= this.#resolve(cell)
    if (this.#work.next().done) {
      this.#pending.delete(cell)
      this.#work = null
    }
  }

  *#resolve(cell) {
    if (this.#next.has(cell)) return
    const grid = this.grid
    if (this.destination === undefined) {
      this.destination = yield* grid.nearest(this.id, this.goal)
      if (this.destination >= 0) {
        const root = grid.region(this.destination)
        this.#search = new RegionSearch(grid, root)
      }
    }
    if (this.destination >= 0) {
      const start = grid.region(cell)
      // Bodies may be slightly inside the grid's extra clearance margin.
      for (const id of start ? [cell] : grid.neighbors(cell)) {
        const region = grid.region(id)
        if (!region) continue
        yield* this.#search.connect(region)
        if (!this.#search.links.has(region)) continue
        if (!this.#next.has(id)) this.#local(region)
        if (id !== cell) this.#next.set(cell, id)
        return
      }
    }
    this.#failed.add(cell)
  }

  #local(region) {
    const { grid, destination } = this
    const nextRegion = this.#search.links.get(region)
    const queue = []
    const add = (id, next) => {
      if (this.#next.has(id)) return
      this.#next.set(id, next)
      this.#pending.delete(id)
      queue.push(id)
    }
    if (!nextRegion) add(destination, destination)
    else {
      for (const [id, to] of grid.adjacent(region).get(nextRegion)) add(id, to)
    }
    for (let i = 0; i < queue.length; i++) {
      const id = queue[i]
      for (const n of grid.neighbors(id)) if (grid.region(n) === region) add(n, id)
    }
  }

  waypoint(cell, from, blocked, lookAhead, radius) {
    let first = this.#next.get(cell)
    if (first === undefined) return
    let target = this.grid.center(first)
    // Rounding an off-centre body to the next cell can cut the inside
    // of a corner. Recenter first if that short segment isn't clear.
    if (blocked(from, target, radius)) {
      const center = this.grid.center(cell)
      if (!blocked(from, center, radius)) return center
    }
    for (let k = 0; k < lookAhead; k++) {
      const next = this.#next.get(first)
      if (next === undefined || next === first) break
      const p = this.grid.center(next)
      if (blocked(from, p, radius)) break
      target = p
      first = next
    }
    return target
  }
}
