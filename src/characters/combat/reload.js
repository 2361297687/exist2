import { weapons } from '../configs/weapons.js'
// One clock for the trigger lock, HUD, left-hand IK and mechanical sounds.
// The setup includes shouldering the gun again after the last round seats.
const smooth = (x) => {
  const u = Math.max(0, Math.min(1, x))
  return u * u * (3 - 2 * u)
}
const windowed = (t, a, b, c, d) => smooth((t - a) / (b - a)) * (1 - smooth((t - c) / (d - c)))

export function beginReload(p, w, events) {
  if (p.loading || w.melee || p.ammo >= w.capacity) return
  const missing = w.capacity - p.ammo
  const setup = w.setup ?? 0.62
  const interval = (w.reload - setup) / w.capacity
  const total = setup + missing * interval
  const individual = !!w.feed
  p.loading = total
  p.refill = { total, missing, initial: p.ammo, interval, individual, open: setup * 0.5 }
  events.push({ type: 'reload', kind: 'open', weapon: p.weapon })
}

export function advanceReload(p, w, dt, events) {
  const { total, initial, missing, individual, open, interval } = p.refill
  const before = p.loading
  p.loading = Math.max(0, p.loading - dt)
  if (p.loading < 1e-8) p.loading = 0
  const elapsed = total - p.loading
  const inserted = individual
    ? Math.floor((elapsed - open) / interval + 0.16)
    : elapsed >= 0.73 * total
      ? missing
      : 0
  const ammo = initial + Math.min(missing, Math.max(0, inserted))
  if (ammo > p.ammo) events.push({ type: 'reload', kind: individual ? 'round' : 'seat', weapon: p.weapon })
  p.ammo = ammo
  const latch = individual ? 0.18 : 0.15 * total
  if (before > latch && p.loading <= latch) events.push({ type: 'reload', kind: 'latch', weapon: p.weapon })
  if (!p.loading) {
    p.ammo = w.capacity
    p.refill = null
  }
}

export function reloadFrame(a) {
  if (!a.loading || !a.refill) return null
  const { total, open, interval, missing, individual } = a.refill
  const elapsed = total - a.loading,
    t = elapsed / total
  if (individual) {
    const rounds = Math.min(missing, Math.max(0, (elapsed - open) / interval))
    const u = rounds % 1
    const shotgun = weapons[a.weapon].feed === 'shell'
    // Reach for each shell, seat it at the port, then release it.
    const pickup = windowed(u, 0, 0.32, 0.42, 0.84)
    return {
      raise: windowed(elapsed, 0, 0.27, total - 0.23, total),
      assist: windowed(elapsed, 0.07, 0.31, total - 0.28, total - 0.054),
      belt: shotgun ? pickup : 0,
      slide: shotgun ? 0 : pickup * 0.07,
      shell: shotgun && u > 0.31 && u < 0.84,
      cylinder: shotgun ? 0 : windowed(elapsed, 0.11, 0.29, total - 0.27, total - 0.125),
      rotation: (rounds * Math.PI) / 3,
      rack: windowed(a.loading, 0.08, 0.153, 0.159, 0.26),
    }
  }
  return {
    raise: windowed(t, 0, 0.23, 0.8, 1),
    assist: windowed(t, 0.08, 0.25, 0.747, 0.96),
    belt: windowed(t, 0.345, 0.478, 0.526, 0.687),
    slide: windowed(t, 0.25, 0.397, 0.605, 0.734) * 0.16,
    rack: windowed(t, 0.742, 0.816, 0.849, 0.916),
  }
}
