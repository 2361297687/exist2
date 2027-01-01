export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
export const angleTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)

// Slab intersection for walls, used for both bullets and monster visibility.
export function ray(x, z, dx, dz, limit, blocks, r = 0) {
  const ix = 1 / (dx || 1e-10),
    iz = 1 / (dz || 1e-10)
  for (const [x0, z0, x1, z1] of blocks) {
    const a = (x0 - x - r) * ix,
      b = (x1 - x + r) * ix,
      c = (z0 - z - r) * iz,
      d = (z1 - z + r) * iz
    const near = Math.max(0, Math.min(a, b), Math.min(c, d))
    if (near <= Math.min(Math.max(a, b), Math.max(c, d))) limit = Math.min(limit, near)
  }
  return limit
}
