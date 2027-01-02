import { EntityPool } from './EntityPool.js'

export class EntityRegistry {
  #next = 1
  #byActor = new WeakMap()
  records = new Map()
  constructor(limit) {
    this.pool = new EntityPool(limit)
  }
  find(ref) {
    return typeof ref === 'number' ? this.records.get(ref) : this.#byActor.get(ref)
  }
  add(kind, actor, cleanup) {
    if (typeof kind !== 'string' || !kind || !Number.isFinite(actor?.x) || !Number.isFinite(actor?.z))
      throw new TypeError('无效的实体类型或坐标')
    if (cleanup != null && typeof cleanup !== 'function') throw new TypeError('无效的实体清理回调')
    if (this.find(actor)) throw new Error('实体已注册')
    const record = Object.assign(this.pool.acquire(), {
      id: this.#next++,
      kind,
      actor,
      cleanup,
      bucket: null,
      sleeping: false,
      interval: 0,
      elapsed: 0,
      credit: 0,
    })
    this.records.set(record.id, record)
    this.#byActor.set(actor, record)
    return record
  }
  remove(record) {
    this.records.delete(record.id)
    this.#byActor.delete(record.actor)
    try {
      record.cleanup?.(record.actor)
    } finally {
      this.pool.release(record)
    }
  }
}
