import { steer } from '../../navigation/LocalAvoidance.js'
import { attacks, chase, startAttack, advanceAttack, interrupt } from '../combat/infected.js'
import { distance, angleTo } from '../../../spatial.js'
import { advanceDeath, advanceHit } from '../combat/damage.js'
import { perceive, transition } from './perception.js'
import { recover } from '../combat/injury.js'

function attack(game, a, dt) {
  const act = a.action
  advanceAttack(a, dt, game, (from, to) => !game.collision.obstructed(from, to, 0.08))
  if (act.cancelled || act.resolved) transition(a, 'recover')
  else if (act.target.grabbedBy === a) transition(a, 'bite')
  else transition(a, act.time < attacks[act.kind].wind ? 'windup' : 'attack')
}
function idle(game, a, dt) {
  if (a.crawling || a.clock < a.restUntil) {
    transition(a, a.crawling ? 'crawl' : 'idle')
    return game.move(a, 0, 0, dt)
  }
  if (!a.wander) {
    const dir = a.clock * 1.73 + a.index
    a.wander = { x: a.home.x + 1.6 * Math.sin(dir), z: a.home.z + 1.6 * Math.cos(dir) }
    a.wanderUntil = a.clock + 4
  }
  if (distance(a, a.wander) < 0.25 || a.clock >= a.wanderUntil || game.obstructed(a, a.wander)) {
    a.wander = null
    a.restUntil = a.clock + 3 + (a.index % 5)
    return game.move(a, 0, 0, dt)
  }
  transition(a, 'wander')
  a.angle = angleTo(a, a.wander)
  const v = 0.43 * a.pace * a.tuning.speed * dt
  game.move(a, v * Math.sin(a.angle), v * Math.cos(a.angle), dt)
}

export function pursue(game, a, alive, dt) {
  if (a.hp <= 0) {
    transition(a, 'dead')
    return advanceDeath(game.character(a), alive, dt)
  }
  a.clock += dt
  a.stateTime += dt
  a.stumble = Math.max(0, (a.stumble || 0) - dt)
  a.cool = Math.max(0, a.cool - dt)
  a.kick = Math.max(0, a.kick - dt * 3)
  if (a.action) {
    if (
      a.tuning.attack &&
      !game.holdTargets &&
      (alive.includes(a.action.target) || game.players.includes(a.action.target))
    )
      return attack(game, a, dt)
    interrupt(a)
    a.interrupted = null
  }
  const knocked = recover(a, dt)
  if (advanceHit(game, a, dt)) {
    if (!knocked) transition(a, a.impact.level)
    return
  }
  a.hit = Math.max(0, a.hit - dt)
  if (knocked) return game.move(a, 0, 0, dt)
  if (a.stumble || a.miss) {
    transition(a, a.stumble ? 'stagger' : 'miss')
    a.miss = Math.max(0, (a.miss || 0) - dt)
    return game.move(a, 0, 0, dt)
  }
  if (game.holdTargets || (!a.tuning.chase && !a.tuning.attack)) {
    a.roar = a.rush = a.runBlend = 0
    transition(a, 'idle')
    return game.move(a, 0, 0, dt)
  }
  // Keep the six street test groups isolated until the player enters
  // their encounter. Loud weapons and damage bypass this boundary.
  if (a.encounter && !a.alert && !alive.some((p) => distance(a, p) <= 8 || distance(a.encounter, p) <= 4.5))
    return
  a.encounter = false
  const seen = perceive(game, a, alive)
  const goal = seen ?? a.memory
  if (!goal) {
    a.rush = a.roar = a.runBlend = 0
    if (a.tuning.chase) return idle(game, a, dt)
    transition(a, 'idle')
    return game.move(a, 0, 0, dt)
  }
  const d = distance(a, goal)
  if (!seen && d < 0.75) {
    transition(a, 'search')
    a.angle += Math.sin(a.stateTime * 2.4) * dt * 1.8
    return game.move(a, 0, 0, dt)
  }
  const route = game.navigation(a, goal)
  if (!route) {
    transition(a, 'search')
    return game.move(a, 0, 0, dt)
  }
  const { target, clear } = route
  a.angle = angleTo(a, target)
  if (a.notice > 0) {
    transition(a, 'alert')
    a.notice -= dt
    return game.move(a, 0, 0, dt)
  }
  if (seen) startAttack(a, seen, d, clear)
  if (a.action) return attack(game, a, dt)
  if (!a.tuning.chase) {
    transition(a, 'idle')
    return game.move(a, 0, 0, dt)
  }
  const turning = Math.cos(a.angle - a.pose.aim) < -0.1
  if (turning) {
    transition(a, 'turn')
    return game.move(a, 0, 0, dt)
  }
  let { dx, dz } = chase(a, d, !!seen && clear, dt, game.events)
  transition(
    a,
    a.crawling ? 'crawl' : a.roar ? 'roar' : a.runBlend > 0.55 ? 'charge' : seen ? 'chase' : 'investigate',
  )
  if (!a.roar) {
    const neighbors = game.enemyQueries.nearby(a, 1.45, false).filter((b) => b.hp > 0 && !b.dormant)
    const adjusted = steer(neighbors, a, dx, dz, d)
    dx = adjusted.dx
    dz = adjusted.dz
  }
  game.move(a, dt * dx, dt * dz, dt)
}
