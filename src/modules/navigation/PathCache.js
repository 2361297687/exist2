import { PathField } from './Pathfinding.js'

export class PathCache {
  fields = new Map()
  hits = 0
  misses = 0
  constructor(limit) {
    this.limit = limit
  }
  acquire(grid, id, goal, scheduled) {
    let field = this.fields.get(id)
    if (field) {
      this.fields.delete(id)
      this.hits++
    } else {
      if (this.fields.size >= this.limit) {
        // Never evict unfinished work. A saturated caller retries next frame.
        const idle = Array.from(this.fields.values()).find((f) => !f.pending)
        if (!idle) return scheduled ? undefined : new PathField(grid, id, goal)
        this.fields.delete(idle.id)
      }
      field = new PathField(grid, id, goal)
      this.misses++
    }
    this.fields.set(id, field)
    return field
  }
}
