// Only private scheduling records are recycled. Public actors can still be
// referenced by renderers, old shots or asynchronous skin loads after removal.
export class EntityPool {
  #free = []
  constructor(limit) {
    this.limit = limit
  }
  get size() {
    return this.#free.length
  }
  acquire() {
    return this.#free.pop() ?? {}
  }
  release(record) {
    record.actor = record.cleanup = record.bucket = null
    if (this.size < this.limit) this.#free.push(record)
  }
}
