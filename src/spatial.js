export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const angleTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)

// Slab intersection for walls, used for both bullets and monster visibility.
export function ray(x, z, dx, dz, limit, blocks, r = 0) {
  const ix = 1 / (dx || 1e-10),
    iz = 1 / (dz || 1e-10)
  // Both sight tests and path smoothing run this loop many times per step.
  // Skip the Z interval when X already misses the remaining segment.
  for (let i = 0; i < blocks.length; i++) {
    const box = blocks[i]
    const a = (box[0] - x - r) * ix,
      b = (box[2] - x + r) * ix
    if (Math.min(a, b) > limit || Math.max(a, b) < 0) continue
    const c = (box[1] - z - r) * iz,
      d = (box[3] - z + r) * iz
    const near = Math.max(0, Math.min(a, b), Math.min(c, d))
    if (near <= Math.min(Math.max(a, b), Math.max(c, d))) {
      limit = Math.min(limit, near)
      if (limit === 0) break
    }
  }
  return limit
}
