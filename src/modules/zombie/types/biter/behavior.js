import { bitePhase } from './animation.js'
export default {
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
    act.resistPhase = bitePhase(act.time, spec)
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
