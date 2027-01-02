import { remember, transition } from '../ai/perception.js'
import { classify } from './injury.js'
import { distance, angleTo } from '../../../spatial.js'
import { interrupt, wound } from './infected.js'
import { reaction, transfer, displace, landingTime } from '../../physics/impact.js'
export function takeDamage(body, amount, p, angle, offset = 0, depth, contact = null, share = 1, attack) {
  const { entity: a, game } = body
  angle ??= angleTo(p, a)
  depth ??= distance(p, a)
  const followup = a.hp <= 0
  if (followup && (!a.ragdoll?.falling || attack?.melee)) return
  if (!followup) a.hp -= amount
  // Ballistic contacts already measure 3D travel from the actual muzzle.
  const slope = contact?.slope ?? 0
  const range =
    contact?.range ??
    (attack?.muzzle == null
      ? null
      : Math.max(0, depth - attack.muzzle * Math.cos(angle - (attack.heading ?? angle))) * Math.hypot(1, slope))
  const hit = reaction(
    a,
    attack?.impulse ?? 0.74,
    range,
    angle,
    offset,
    (x, z, dir, limit) => game.collision.ray(x, z, Math.sin(dir), Math.cos(dir), limit, 0.29),
    slope,
    share,
    attack?.lethalScale,
    a.tuning,
  )
  hit.part = contact?.part ?? 'chest'
  hit.limb = contact?.side ?? 0
  hit.point = contact?.point ?? { x: a.x, y: 1.19, z: a.z }
  hit.slope = slope
  hit.region = contact?.region
  hit.hits = contact?.hits
  if (hit.hits && !hit.lethal) wound(a, hit)
  if (followup) {
    body.strike(hit)
    game.events.push({
      type: 'blood',
      slope,
      point: hit.point,
      x: hit.point.x,
      z: hit.point.z,
      angle,
      kill: false,
      followup: true,
    })
    return
  }
  hit.level = classify(a, hit)
  if (hit.level === 'flinch') hit.duration = 0.14
  hit.slide = a.tuning.slide
  transfer(a, hit)
  a.impact = hit
  a.hit = hit.level === 'flinch' ? 0.1 : 0.205
  remember(a, p)
  a.fall = angle
  if (hit.lethal) {
    hit.walls = game.collision.query([a.x - 9, a.z - 9, a.x + 9, a.z + 9]).filter(
      ([x0, z0, x1, z1]) => x0 < a.x + 9 && x1 > a.x - 9 && z0 < a.z + 9 && z1 > a.z - 9,
    )
    if (a.rig) body.knockDown(hit)
  }
  interrupt(a)
  transition(a, hit.lethal ? 'dead' : a.recovery ? 'fall' : hit.level)
  if (a.hp <= 0) {
    if (!a.test && Number.isFinite(p.kills)) p.kills++
  } else a.cool = Math.max(a.cool, hit.level === 'flinch' ? 0.14 : 0.31)
  game.events.push({
    type: 'blood',
    slope,
    point: hit.point,
    x: a.x,
    z: a.z,
    angle: a.fall,
    kill: a.hp <= 0,
    travel: a.impact.travel,
    skid: hit.lethal && !!a.ragdoll,
    deflect: a.impact.deflect,
  })
}

export function advanceDeath(body, alive, dt) {
  const { entity: a, game } = body
  a.dead += dt
  if (a.ragdoll) {
    const rag = a.ragdoll
    if (body.advanceFall()) {
      game.events.push({
        type: 'skid',
        x: a.x,
        z: a.z,
        angle: a.impact.angle,
        waist: rag.targets.waist,
      })
      if (alive.some((p) => distance(a, p) < 10))
        game.events.push({ type: 'land', strength: a.impact.strength })
    }
    return
  }
  const ground = a.impact?.duration * landingTime
  if (a.dead - dt < ground && a.dead >= ground && alive.some((p) => distance(a, p) < 10))
    game.events.push({ type: 'land', strength: a.impact.strength })
  displace(a, dt, (x, z) => game.move(a, x, z, dt))
  return
}
export function advanceHit(game, a, dt) {
  if (a.impact && a.impact.time < a.impact.duration) {
    if (a.interrupted) {
      a.interrupted.weight = Math.max(0, a.interrupted.weight - dt / a.impact.duration)
      if (!a.interrupted.weight) a.interrupted = null
    }
    a.hit = Math.max(0, a.hit - dt)
    displace(a, dt, (x, z) => game.move(a, x, z, dt))
    return true
  }
  a.impact = null
  a.interrupted = null
  return false
}
