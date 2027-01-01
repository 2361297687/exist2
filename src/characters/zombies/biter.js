export default {
  id: 'biter',
  label: '撕咬型',
  name: 'shambler',
  speed: 0.92,
  attack: 'bite',
  clip: 'Bite',
  spec: {
    start: 0.86,
    reach: 0.94,
    arc: 0.67,
    grip: 0.3,
    wind: 0.68,
    drive: 0.18,
    rest: 0.46,
    travel: 0.11,
    damage: 22,
    cool: 0.48,
  },
  variants: [
    { clip: 'SideBite', label: '侧头撕咬', rate: 1, damage: 0.9 },
    { clip: 'DeepBite', label: '俯身撕扯', rate: 1, damage: 1.14 },
  ],
  choose(a, d) {
    return d > this.spec.start ? 'hook' : this.attack
  },
  begin(a) {
    a.action.nextBite = this.spec.wind + this.spec.drive
  },
  hold(a, game, unobstructed, dx, dz) {
    const act = a.action,
      p = act.target,
      spec = this.spec
    const x = p.x - a.x,
      z = p.z - a.z
    const across = x * dz - z * dx,
      forward = x * dx + z * dz
    if (act.time >= spec.grip) {
      if (
        p.hp <= 0 ||
        // Hit immunity after a bite blocks damage, never an existing hold.
        (p.grabbedBy !== a && (p.grabbedBy || p.invincible)) ||
        forward < 0 ||
        Math.abs(across) > 0.27 ||
        Math.hypot(x, z) >= spec.reach ||
        !unobstructed(a, p)
      )
        return false
      if (!p.grabbedBy) {
        p.grabbedBy = a
        game.events.push({ type: 'grab' })
      }
    }

    return true
  },
  stride(a, phase, d, clear) {
    let v = a.pace,
      side = 0
    v *= 1 - 0.31 * Math.sin(2 * phase + 0.53)
    return { v, side }
  },
}
