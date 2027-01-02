import { distance, ray } from '../../spatial.js'

// A reverse breadth-first search supplies all pursuers of the same target cell.
// -1 marks unreachable cells, so cell zero also works on maps with open borders.
export class NavigationGrid {
  #base
  #blocked
  #queue
  #fields = new Map()

  constructor({ columns, rows, cellSize = 0.5, originX = 0, originZ = 0, bounds, clearance = 0.31 }) {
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

  get cachedTargets() {
    return this.#fields.size
  }

  get ready() {
    return !!this.#blocked
  }

  #cell({ x, z }) {
    const col = Math.round((x - this.x) / this.step),
      row = Math.round((z - this.z) / this.step)
    return col >= 0 && col < this.columns && row >= 0 && row < this.rows ? col + row * this.columns : -1
  }

  #center(index) {
    return {
      x: this.x + (index % this.columns) * this.step,
      z: this.z + Math.floor(index / this.columns) * this.step,
    }
  }

  // Rasterize only the rows and columns covered by a rectangle. Exact
  // contact with an expanded edge is passable, just like the movement test.
  #paint(mask, [left, top, right, bottom]) {
    const r = this.clearance
    const x0 = Math.max(0, Math.floor((left - r - this.x) / this.step) + 1)
    const x1 = Math.min(this.columns, Math.ceil((right + r - this.x) / this.step))
    if (x0 >= x1) return
    const start = Math.max(0, Math.floor((top - r - this.z) / this.step) + 1)
    const end = Math.min(this.rows, Math.ceil((bottom + r - this.z) / this.step))
    for (let row = start; row < end; row++) {
      const offset = row * this.columns
      mask.fill(1, offset + x0, offset + x1)
    }
  }

  invalidate(staticChanged = false) {
    if (staticChanged) this.#base = undefined
    this.#blocked = undefined
    this.#fields.clear()
  }

  prepare(blocks, staticCount) {
    if (this.#blocked) return
    if (!this.#base) {
      this.#base = new Uint8Array(this.size)
      if (this.bounds) {
        const [left, top, right, bottom] = this.bounds
        for (let i = 0; i < this.size; i++) {
          const { x, z } = this.#center(i)
          if (x < left || x > right || z < top || z > bottom) this.#base[i] = 1
        }
      }
      for (let i = 0; i < staticCount; i++) this.#paint(this.#base, blocks[i])
    }
    this.#blocked = this.#base.slice()
    for (let i = staticCount; i < blocks.length; i++) this.#paint(this.#blocked, blocks[i])
  }

  #flood(start, goal) {
    if (this.#blocked[start]) {
      let best = Infinity
      start = -1
      for (let i = 0; i < this.size; i++) {
        if (this.#blocked[i]) continue
        const d = distance(this.#center(i), goal)
        if (d < best) {
          best = d
          start = i
        }
      }
    }
    const next = new Int32Array(this.size).fill(-1)
    if (start < 0) return next
    const queue = (this.#queue ??= new Int32Array(this.size))
    let count = 1
    queue[0] = next[start] = start
    const visit = (i, n) => {
      if (!this.#blocked[n] && next[n] === -1) {
        next[n] = i
        queue[count++] = n
      }
    }
    const width = this.columns
    for (let j = 0; j < count; j++) {
      const i = queue[j],
        col = i % width
      if (col + 1 < width) visit(i, i + 1)
      if (col > 0) visit(i, i - 1)
      if (i + width < this.size) visit(i, i + width)
      if (i >= width) visit(i, i - width)
    }
    return next
  }

  waypoint(from, goal, blocks) {
    const id = this.#cell(goal)
    let idx = this.#cell(from)
    if (id < 0 || idx < 0) return
    let path = this.#fields.get(id)
    if (!path) {
      if (this.#fields.size >= 16) this.#fields.delete(this.#fields.keys().next().value)
      path = this.#flood(id, goal)
      this.#fields.set(id, path)
    }
    if (path[idx] < 0) {
      const width = this.columns,
        col = idx % width
      idx = [col + 1 < width ? idx + 1 : -1, col > 0 ? idx - 1 : -1, idx - width, idx + width].find(
        (i) => path[i] >= 0,
      )
      if (idx === undefined) return
    }
    const first = path[idx]
    let target = this.#center(first)
    for (let i = first, k = 0; k < 5 && path[i] !== i; k++) {
      i = path[i]
      const n = this.#center(i)
      if (ray(from.x, from.z, n.x - from.x, n.z - from.z, 1, blocks, 0.29) < 1) break
      target = n
    }
    return target
  }
}
