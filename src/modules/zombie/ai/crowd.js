import { distance } from '../../../spatial.js'
const cell = (x) => Math.floor(x / 1.5)
const key = (x, z) => x * 65536 + z
export class CrowdGrid {
  buckets = new Map()
  rebuild(actors) {
    for (const list of this.buckets.values()) list.length = 0
    for (const a of actors) {
      if (a.hp <= 0 || a.dormant) continue
      const id = key(cell(a.x), cell(a.z))
      if (!this.buckets.has(id)) this.buckets.set(id, [])
      this.buckets.get(id).push(a)
    }
    for (const [id, b] of this.buckets) if (!b.length) this.buckets.delete(id)
  }
  steer(a, dx, dz, d) {
    const x = cell(a.x),
      z = cell(a.z),
      sin = Math.sin(a.angle),
      cos = Math.cos(a.angle)
    let sx = 0,
      sz = 0
    for (let i = x - 1; i <= x + 1; i++)
      for (let j = z - 1; j <= z + 1; j++) {
        const list = this.buckets.get(key(i, j))
        if (!list) continue
        for (const b of list) {
          if (b === a || b.hp <= 0) continue
          const gap = distance(a, b)
          if (gap >= 1.45) continue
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
      }
    const k = Math.max(1, Math.hypot(sx, sz) / 1.65)
    return { dx: dx + sx / k, dz: dz + sz / k }
  }
}

export function simulate(game, alive, dt) {
  game.grid.rebuild(game.enemies)
  for (const a of game.enemies) {
    if (a.hp <= 0) {
      if (a.ragdoll?.settled) a.dead += dt
      else game.pursue(a, alive, dt)
      continue
    }
    if (!alive.length) continue
    let d = Infinity
    for (const p of alive) d = Math.min(d, distance(a, p))
    const urgent = a.action || a.impact || a.recovery || a.stumble || a.roar || a.miss
    a.dormant = !urgent && d > 80
    if (a.dormant) {
      a.pending = 0
      a.clock += dt
      if (a.memory && a.clock >= a.expires) {
        a.memory = null
        a.alert = false
      }
      continue
    }
    const interval = urgent || d < 10 ? 0 : d < 25 ? 1 / 30 : d < 50 ? 1 / 12 : 1 / 4
    a.pending += dt
    if (a.pending + 1e-8 < interval) continue
    // An old slice must never get applied to a new impact or attack.
    const step = urgent ? dt : a.pending
    a.pending = 0
    game.pursue(a, alive, step)
  }
}
