export function steer(neighbors, a, dx, dz, d) {
  const sin = Math.sin(a.angle),
    cos = Math.cos(a.angle)
  let sx = 0,
    sz = 0
  for (const b of neighbors) {
    if (b === a) continue
    const gap = Math.hypot(a.x - b.x, a.z - b.z)
    if (gap > 1.45) continue
    const rx = a.x - b.x,
      rz = a.z - b.z
    if (gap < 0.79) {
      const push = (0.79 - gap) * 5
      sx += gap ? (rx * push) / gap : a.index < b.index ? -push : push
      sz += gap ? (rz * push) / gap : 0
    }
    // Walk around a body blocking the direct approach. Keep a fixed
    // side for near ties so two followers cannot oscillate in lockstep.
    const lateral = rx * cos - rz * sin
    if (d > 1 && rx * sin + rz * cos < -0.18 && Math.abs(lateral) < 0.63) {
      const side = (Math.abs(lateral) < 0.08 ? a.flank : Math.sign(lateral)) * (1.45 - gap) * 0.83
      sx += side * cos
      sz -= side * sin
    }
  }
  const k = Math.max(1, Math.hypot(sx, sz) / 1.65)
  return { dx: dx + sx / k, dz: dz + sz / k }
}
