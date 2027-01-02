// One membership per moving point. Empty cells disappear immediately.
export class EntitySpatialIndex {
  cells = new Map()
  constructor(size) {
    this.size = size
  }
  remove(record) {
    const bucket = record.bucket
    bucket.delete(record)
    if (!bucket.size) this.cells.delete(record.key)
    record.bucket = null
  }
  sync(record) {
    const { x, z } = record.actor
    if (!Number.isFinite(x) || !Number.isFinite(z)) throw new TypeError('无效的实体位置')
    const i = Math.floor(x / this.size),
      j = Math.floor(z / this.size)
    if (record.bucket) {
      if (record.i === i && record.j === j) return
      this.remove(record)
    }
    record.i = i
    record.j = j
    record.key = i + ',' + j
    let bucket = this.cells.get(record.key)
    if (!bucket) this.cells.set(record.key, (bucket = new Set()))
    bucket.add(record)
    record.bucket = bucket
  }
  query({ x, z }, radius, kind, out) {
    if (!Number.isFinite(x) || !Number.isFinite(z) || !Number.isFinite(radius) || radius < 0)
      throw new RangeError('无效的实体查询范围')
    const left = Math.floor((x - radius) / this.size),
      right = Math.floor((x + radius) / this.size)
    const top = Math.floor((z - radius) / this.size),
      bottom = Math.floor((z + radius) / this.size)
    const limit = radius * radius
    out.length = 0
    const visit = (bucket) => {
      if (!bucket) return
      for (const record of bucket) {
        if (kind && record.kind !== kind) continue
        const a = record.actor
        if ((a.x - x) ** 2 + (a.z - z) ** 2 <= limit) out.push(a)
      }
    }
    // Sparse maps and very large sound radii can cover mostly empty cells.
    if (
      (right - left + 1) * (bottom - top + 1) > this.cells.size * 2 ||
      !Number.isSafeInteger(left) ||
      !Number.isSafeInteger(top) ||
      !Number.isSafeInteger(right) ||
      !Number.isSafeInteger(bottom)
    ) {
      for (const bucket of this.cells.values()) visit(bucket)
    } else {
      for (let i = left; i <= right; i++)
        for (let j = top; j <= bottom; j++) visit(this.cells.get(i + ',' + j))
    }
    return out
  }
}
