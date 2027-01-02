// Sparse XZ grid. An item may overlap many cells but a query visits it once.
export class ChunkIndex {
  #cells = new Map()
  #entries = new Map()
  #large = []

  constructor(size) {
    if (!Number.isFinite(size) || size <= 0) throw new RangeError('无效的区块边长')
    this.size = size
  }

  key(x, z) {
    return Math.floor(x / this.size) + ',' + Math.floor(z / this.size)
  }

  get count() {
    return this.#entries.size
  }

  #span(bounds) {
    if (
      bounds.length !== 4 ||
      !bounds.every(Number.isFinite) ||
      bounds[0] > bounds[2] ||
      bounds[1] > bounds[3]
    )
      throw new RangeError('无效的区块范围')
    const cells = bounds.map((v) => Math.floor(v / this.size))
    if (!cells.every(Number.isSafeInteger)) throw new RangeError('区块坐标越界')
    return cells
  }

  add(item, bounds) {
    if (this.#entries.has(item)) throw new Error('重复的区块条目')
    const [left, top, right, bottom] = this.#span(bounds)
    const entry = { item, bounds: [...bounds] }
    this.#entries.set(item, entry)
    // Index a city-wide backdrop or rail line once instead of filling
    // thousands of otherwise empty buckets.
    if ((right - left + 1) * (bottom - top + 1) > 256) {
      this.#large.push(entry)
      return
    }
    for (let x = left; x <= right; x++)
      for (let z = top; z <= bottom; z++) {
        const key = x + ',' + z
        if (!this.#cells.has(key)) this.#cells.set(key, [])
        this.#cells.get(key).push(entry)
      }
  }

  query(bounds, result = new Set()) {
    const [left, top, right, bottom] = this.#span(bounds)
    const visit = ({ item, bounds: b }) => {
      if (b[0] <= bounds[2] && b[2] >= bounds[0] && b[1] <= bounds[3] && b[3] >= bounds[1]) result.add(item)
    }
    // A whole-map view should not walk millions of empty cells.
    if ((right - left + 1) * (bottom - top + 1) > this.#cells.size) {
      for (const entry of this.#entries.values()) visit(entry)
    } else {
      for (const entry of this.#large) visit(entry)
      for (let x = left; x <= right; x++)
        for (let z = top; z <= bottom; z++) {
          const bucket = this.#cells.get(x + ',' + z)
          if (bucket) for (const entry of bucket) visit(entry)
        }
    }
    return result
  }
}
