export function spreadAngle(p, w, state = p) {
  if (!w || w.melee) return 0
  const g = p.pose ?? { vx: 0, vz: 0, idle: 0 }
  const speed = Math.hypot(g.vx, g.vz)
  const moving =
    speed < 0.12 ? 1 - 0.35 * Math.min(1, g.idle / 0.48) : speed < 2.85 ? 1.3 : speed < 4.1 ? 1.6 : 2.5
  const motion = p.grabbedBy ? 3 : Math.max(moving, 2 * (p.turnBlur || 0))
  // The intrinsic choke of a shotgun stays even with a steady grip.
  return w.spread * (w.pellets ? 1 : 0.52) * motion * (1 + 12 * state.climb)
}

// Recoil is a fraction of viewport height, independent of display resolution.
// The first round leaves before kick. Subsequent rounds use the displaced sight.
export function reticle(p, pointer, height) {
  return { x: pointer.x + height * p.drift, y: pointer.y - height * p.climb }
}
export function kick(p, w) {
  const amount = (0.009 + 0.016 * w.impulse) * (w.recoil ?? 1)
  p.climb = Math.min(0.067, p.climb + amount)
  p.drift = Math.max(-0.024, Math.min(0.024, p.drift + amount * (0.31 * Math.sin(p.ammo * 1.81) + 0.13)))
}

export function recover(state, dt) {
  state.cool = Math.max(0, state.cool - dt)
  state.kick = Math.max(0, state.kick - dt * 6)
  const factor = Math.exp(-dt * 5.7)
  state.climb *= factor
  state.drift *= factor
}
