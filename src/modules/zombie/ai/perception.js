import { fields } from '../settings/settings.js'
import { distance, angleTo } from '../../../spatial.js'

export function transition(a, state) {
  if (a.state !== state) {
    a.state = state
    a.stateTime = 0
  }
}
export function remember(a, source) {
  // Store only a position. Losing sight must not leak the player's new location.
  if (!a.memory) a.memory = {}
  a.memory.x = source.x
  a.memory.z = source.z
  a.expires = a.clock + a.tuning.memory
  a.alert = true
  a.dormant = false
}
export function noise(game, source, radius) {
  const maxHearing = fields.hearing[3]
  for (const a of game.enemyQueries.nearby(source, radius * maxHearing, false)) {
    if (a.hp <= 0 || !a.tuning.chase) continue
    const r = radius * a.tuning.hearing
    const d = distance(a, source)
    if (d < r && (d < r * 0.56 || !game.obstructed(a, source))) {
      game.entities.wake(a)
      remember(a, source)
    }
  }
}
export function perceive(game, a, alive) {
  const cfg = a.tuning
  let seen,
    heard,
    closest = Infinity,
    nearest = Infinity
  for (const p of alive) {
    const d = distance(a, p)
    const facing = Math.cos(angleTo(a, p) - a.pose.aim)
    const vision = d <= cfg.vision && (d < 1.6 || facing >= Math.cos((cfg.angle * Math.PI) / 360))
    const speed = Math.hypot(p.pose?.vx ?? 0, p.pose?.vz ?? 0)
    const radius = cfg.hearing * (speed > 2.45 ? 10 : speed > 0.3 ? 4 : 0)
    if (!a.initialAlert && !vision && d > radius) continue
    const clear = !game.obstructed(a, p)
    if ((vision || a.initialAlert) && clear && d < closest) {
      seen = p
      closest = d
    } else if ((a.initialAlert || d < radius * (clear ? 1 : 0.56)) && d < nearest) {
      heard = p
      nearest = d
    }
  }
  a.initialAlert = false
  const wasAlert = a.alert
  if (seen || heard) remember(a, seen ?? heard)
  if (!wasAlert && a.alert) a.notice = 0.38
  if (a.memory && a.clock >= a.expires) {
    a.memory = null
    a.alert = false
  }
  return seen
}
