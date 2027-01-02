// Connected components, not whole tiles, form the upper-level graph.
// A divider may require leaving and re-entering the same tile.
export class ChunkNavigation {
  constructor(grid, col, row, query) {
    this.grid = grid
    this.col = col
    this.row = row
    this.width = Math.min(grid.chunkCells, grid.columns - col)
    this.height = Math.min(grid.chunkCells, grid.rows - row)
    const { x, z, step, clearance: r } = grid
    this.bounds = [
      x + col * step - r,
      z + row * step - r,
      x + (col + this.width - 1) * step + r,
      z + (row + this.height - 1) * step + r,
    ]
    this.base = new Uint8Array(this.width * this.height)
    if (grid.bounds) {
      const [left, top, right, bottom] = grid.bounds
      for (let i = 0; i < this.base.length; i++) {
        const p = grid.center(this.global(i))
        if (p.x < left || p.x > right || p.z < top || p.z > bottom) this.base[i] = 1
      }
    }
    this.paint(this.base, query(this.bounds, false))
  }

  global(i) {
    return this.col + (i % this.width) + (this.row + Math.floor(i / this.width)) * this.grid.columns
  }

  paint(mask, boxes) {
    const { x, z, step, clearance: r } = this.grid
    for (const [left, top, right, bottom] of boxes) {
      const a = Math.max(0, Math.floor((left - r - x) / step) + 1 - this.col)
      const b = Math.min(this.width, Math.ceil((right + r - x) / step) - this.col)
      if (a >= b) continue
      const first = Math.max(0, Math.floor((top - r - z) / step) + 1 - this.row)
      const last = Math.min(this.height, Math.ceil((bottom + r - z) / step) - this.row)
      for (let j = first; j < last; j++) mask.fill(1, j * this.width + a, j * this.width + b)
    }
  }

  prepare(query) {
    const mask = this.base.slice()
    this.paint(mask, query(this.bounds, true))
    const labels = (this.labels = new Array(mask.length))
    const queue = new Int32Array(mask.length)
    const width = this.width
    const { columns, rows } = this.grid
    for (let start = 0; start < mask.length; start++) {
      if (mask[start] || labels[start]) continue
      const region = { exits: [], col: this.col, row: this.row }
      let tail = 0
      const add = (i) => {
        if (!mask[i] && !labels[i]) {
          labels[i] = region
          queue[tail++] = i
        }
      }
      add(start)
      for (let cursor = 0; cursor < tail; cursor++) {
        const i = queue[cursor],
          cell = this.global(i)
        if ((i % width) + 1 < width) add(i + 1)
        else if (this.col + width < columns) region.exits.push([cell, cell + 1])
        if (i % width) add(i - 1)
        else if (this.col) region.exits.push([cell, cell - 1])
        if (i + width < mask.length) add(i + width)
        else if (this.row + this.height < rows) region.exits.push([cell, cell + columns])
        if (i >= width) add(i - width)
        else if (this.row) region.exits.push([cell, cell - columns])
      }
    }
  }
}
