// Parametric XZ slab test. A unit ray returns metres, a segment returns
// a fraction in [0, 1]. Keep the original handling of parallel edge hits.
export function entry(box, x, z, ix, iz, limit, radius) {
  const a = (box[0] - x - radius) * ix,
    b = (box[2] - x + radius) * ix
  if (Math.min(a, b) > limit || Math.max(a, b) < 0) return limit
  const c = (box[1] - z - radius) * iz,
    d = (box[3] - z + radius) * iz
  const near = Math.max(0, Math.min(a, b), Math.min(c, d))
  return near <= Math.min(Math.max(a, b), Math.max(c, d)) ? Math.min(limit, near) : limit
}

export function overlap(x, z, r, box) {
  return x > box[0] - r && x < box[2] + r && z > box[1] - r && z < box[3] + r
}
