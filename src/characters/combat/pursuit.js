import { chase, startAttack, advanceAttack } from './infected.js'
import { distance, angleTo, ray } from '../../spatial.js'
import { advanceDeath, advanceHit } from './damage.js'
function attack(game, a, dt) {
  advanceAttack(
    a,
    dt,
    game,
    (from, to) => ray(from.x, from.z, to.x - from.x, to.z - from.z, 1, game.blocks, 0.08) >= 1,
  )
}

export function pursue(game, a, alive, dt) {
  if (a.hp <= 0) return advanceDeath(game.character(a), alive, dt)
  a.clock += dt
  a.stumble = Math.max(0, (a.stumble || 0) - dt)
  if (a.action) return attack(game, a, dt)
  const p = alive.reduce((u, v) => (distance(a, u) < distance(a, v) ? u : v))
  const d = distance(a, p)
  if (advanceHit(game, a, dt)) return
  if (game.holdTargets || d > 32) return
  a.cool = Math.max(0, a.cool - dt)
  a.hit = Math.max(0, a.hit - dt)
  a.kick = Math.max(0, a.kick - dt * 3)
  if (!a.alert && (d > 8 || ray(a.x, a.z, p.x - a.x, p.z - a.z, 1, game.blocks) < 1)) return
  a.alert = true
  const route = game.navigation(a, p)
  if (!route) return
  const { target, clear } = route
  a.angle = angleTo(a, target)
  startAttack(a, p, d, clear)
  if (a.action) return attack(game, a, dt)
  let { dx, dz } = chase(a, d, clear, dt, game.events)
  for (const b of game.enemies) {
    if (a === b || b.hp <= 0) continue
    const gap = distance(a, b)
    if (gap < 0.76) {
      const push = ((0.76 - gap) * 4) / (gap || 1)
      dx += (a.x - b.x) * push
      dz += (a.z - b.z) * push
    }
  }
  game.move(a, dt * dx, dt * dz, dt)
}
