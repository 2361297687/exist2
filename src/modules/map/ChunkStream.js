import { ChunkIndex } from './ChunkIndex.js'

// A view owns its mounted resources. No scene or global cache is shared by streams.
export class ChunkStream {
  #live = new Map()
  #wanted = new Set()
  #candidates = new Set()
  loaded = 0
  unloaded = 0

  constructor({ size, load, unload, margin = 4 }) {
    if (!Number.isFinite(margin) || margin < 0) throw new RangeError('无效的卸载缓冲距离')
    this.index = new ChunkIndex(size)
    this.load = load
    this.unload = unload
    this.margin = margin
  }

  get stats() {
    return { total: this.index.count, active: this.#live.size, loaded: this.loaded, unloaded: this.unloaded }
  }

  // Union all players and the camera before changing residency. Keep an
  // extra margin only for already mounted chunks, avoiding churn at a seam.
  sync(regions) {
    const wanted = this.#wanted
    wanted.clear()
    for (const {
      bounds: [x, z, X, Z],
      intersects,
    } of regions) {
      const m = this.margin
      this.#candidates.clear()
      this.index.query([x - m, z - m, X + m, Z + m], this.#candidates)
      for (const chunk of this.#candidates) {
        if (wanted.has(chunk)) continue
        const d = this.#live.has(chunk) ? m : 0
        const b = chunk.bounds
        if (b[0] > X + d || b[2] < x - d || b[1] > Z + d || b[3] < z - d) continue
        if (!intersects || intersects(chunk, d)) wanted.add(chunk)
      }
    }
    let changed = false
    for (const chunk of wanted) {
      if (this.#live.has(chunk)) continue
      this.#live.set(chunk, this.load(chunk))
      this.loaded++
      changed = true
    }
    for (const [chunk, resource] of this.#live) {
      if (wanted.has(chunk)) continue
      this.unload(resource, chunk)
      this.#live.delete(chunk)
      this.unloaded++
      changed = true
    }
    return changed
  }

  values() {
    return this.#live.values()
  }

  clear() {
    this.sync([])
  }
}
