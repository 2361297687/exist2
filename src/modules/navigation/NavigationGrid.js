import { ChunkNavigation } from './ChunkNavigation.js'

export class NavigationGrid {
  #chunks = new Map()
  #links = new WeakMap()
  ready = false
  builds = 0
  constructor(config, query) {
    const { columns, rows, cellSize = 0.5, originX = 0, originZ = 0, bounds, clearance = 0.31 } = config
    this.chunkCells = config.chunkCells
    this.query = query
    if (
      ![columns, rows].every(Number.isSafeInteger) ||
      columns < 1 ||
      rows < 1 ||
      columns * rows > 0x7fffffff ||
      ![cellSize, originX, originZ, clearance].every(Number.isFinite) ||
      cellSize <= 0 ||
      clearance < 0
    )
      throw new RangeError('无效的寻路网格')
    if (
      bounds &&
      (!Array.isArray(bounds) ||
        bounds.length !== 4 ||
        !bounds.every(Number.isFinite) ||
        bounds[0] > bounds[2] ||
        bounds[1] > bounds[3])
    )
      throw new RangeError('无效的寻路边界')
    this.columns = columns
    this.rows = rows
    this.size = columns * rows
    this.step = cellSize
    this.x = originX
    this.z = originZ
    this.bounds = bounds && [...bounds]
    this.clearance = clearance
  }

  get chunkCount() {
    return this.#chunks.size
  }

  invalidate(staticChanged, bounds) {
    this.ready = false
    this.#links = new WeakMap()
    if (staticChanged) this.#chunks.clear()
    else if (!bounds) {
      for (const chunk of this.#chunks.values()) chunk.labels = null
    } else {
      const [l, t, r, b] = bounds
      const size = this.chunkCells * this.step,
        pad = this.clearance
      const minX = Math.max(0, Math.floor((l - pad - this.x) / size)),
        maxX = Math.min(
          Math.floor((this.columns - 1) / this.chunkCells),
          Math.floor((r + pad - this.x) / size),
        )
      const minZ = Math.max(0, Math.floor((t - pad - this.z) / size)),
        maxZ = Math.min(Math.floor((this.rows - 1) / this.chunkCells), Math.floor((b + pad - this.z) / size))
      for (let j = minZ; j <= maxZ; j++)
        for (let i = minX; i <= maxX; i++) {
          const chunk = this.#chunks.get((i + j * this.columns) * this.chunkCells)
          if (chunk) chunk.labels = null
        }
    }
  }

  cell({ x, z }) {
    const col = Math.round((x - this.x) / this.step),
      row = Math.round((z - this.z) / this.step)
    return col >= 0 && col < this.columns && row >= 0 && row < this.rows ? col + row * this.columns : -1
  }

  center(index) {
    return {
      x: this.x + (index % this.columns) * this.step,
      z: this.z + Math.floor(index / this.columns) * this.step,
    }
  }

  region(id) {
    const x = id % this.columns,
      z = Math.floor(id / this.columns)
    const col = x - (x % this.chunkCells),
      row = z - (z % this.chunkCells)
    const key = row * this.columns + col
    let chunk = this.#chunks.get(key)
    if (!chunk) {
      chunk = new ChunkNavigation(this, col, row, this.query)
      this.#chunks.set(key, chunk)
    }
    if (!chunk.labels) {
      chunk.prepare(this.query)
      this.builds++
    }
    this.ready = true
    return chunk.labels[(z - row) * chunk.width + x - col]
  }

  adjacent(region) {
    // Reuse the list of boundary pairs. Look up the current component
    // objects after door changes, never keep links into a stale tile.
    if (this.#links.has(region)) return this.#links.get(region)
    const links = new Map()
    for (const pair of region.exits) {
      const neighbor = this.region(pair[1])
      if (!neighbor) continue
      if (!links.has(neighbor)) links.set(neighbor, [])
      links.get(neighbor).push(pair)
    }
    this.#links.set(region, links)
    return links
  }

  neighbors(id) {
    const width = this.columns
    const out = []
    if ((id % width) + 1 < width) out.push(id + 1)
    if (id % width) out.push(id - 1)
    if (id + width < this.size) out.push(id + width)
    if (id >= width) out.push(id - width)
    return out
  }

  *#ring(x, z, r) {
    const left = Math.max(0, x - r),
      right = Math.min(this.columns - 1, x + r)
    for (const row of [z - r, z + r]) {
      if (row < 0 || row >= this.rows) continue
      for (let i = left; i <= right; i++) yield row * this.columns + i
    }
    const top = Math.max(0, z - r + 1),
      bottom = Math.min(this.rows - 1, z + r - 1)
    for (const col of [x - r, x + r]) {
      if (col < 0 || col >= this.columns) continue
      for (let j = top; j <= bottom; j++) yield j * this.columns + col
    }
  }

  // Search outward only when the rounded destination is obstructed.
  // Keep row-major tie breaking and bound work on a completely blocked map.
  *nearest(id, goal) {
    if (this.region(id)) return id
    let best = -1,
      distance = Infinity,
      count = 0
    const x = id % this.columns,
      z = Math.floor(id / this.columns)
    for (let r = 1; r < Math.max(this.columns, this.rows); r++) {
      for (const cell of this.#ring(x, z, r)) {
        if (this.region(cell)) {
          const p = this.center(cell)
          const d = Math.hypot(p.x - goal.x, p.z - goal.z)
          if (d < distance || (d === distance && cell < best)) {
            best = cell
            distance = d
          }
        }
        if (++count === this.chunkCells ** 2) {
          count = 0
          yield
        }
      }
      if (distance < (r + 0.5) * this.step) break
    }
    return best
  }
}
