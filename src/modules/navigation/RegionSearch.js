// Each edge crosses one tile boundary. The Manhattan heuristic therefore
// changes by exactly one, and f = g + h either stays put or increases by
// two. Two stacks suffice instead of sorting a whole open list.
export class RegionSearch {
  links = new Map()
  unreachable = new Set()
  expanded = 0

  constructor(grid, root) {
    this.grid = grid
    this.root = root
    this.links.set(root, null)
  }

  *connect(start) {
    if (this.links.has(start) || this.unreachable.has(start)) return
    const parent = new Map([[start, null]])
    const cost = new Map([[start, 0]])
    const closed = new Set()
    let current = [start],
      later = []
    const distance = (r) =>
      (Math.abs(this.root.col - r.col) + Math.abs(this.root.row - r.row)) / this.grid.chunkCells
    while (current.length || later.length) {
      if (!current.length) {
        current = later
        later = []
      }
      const region = current.pop()
      if (closed.has(region)) continue
      if (this.links.has(region)) {
        // Join a known suffix, never rewrite a route already being followed.
        for (let child = region, p = parent.get(child); p; child = p, p = parent.get(child))
          this.links.set(p, child)
        return
      }
      closed.add(region)
      this.expanded++
      const nextCost = cost.get(region) + 1
      const h = distance(region)
      for (const neighbor of this.grid.adjacent(region).keys()) {
        if (closed.has(neighbor) || this.unreachable.has(neighbor) || cost.get(neighbor) <= nextCost) continue
        parent.set(neighbor, region)
        cost.set(neighbor, nextCost)
        if (distance(neighbor) < h) current.push(neighbor)
        else later.push(neighbor)
      }
      yield
    }
    for (const region of closed) this.unreachable.add(region)
  }
}
