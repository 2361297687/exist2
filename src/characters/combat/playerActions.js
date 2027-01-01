import { beginReload, advanceReload } from './reload.js'
import { advanceSaw } from './chainsaw.js'
import { advanceMelee, startSwing } from './melee.js'
import { fire } from '../../modules/combat/ballistics.js'
import { kick } from '../../modules/combat/targeting.js'
import { playerStep } from '../movement/motion.js'
import { weapons } from '../configs/weapons.js'
export function shoot(game, p, w, sight) {
  if (p.loading || (!w.melee && p.ammo <= 0)) return
  if (w.action === 'saw') return advanceSaw(game, p, w, true, 0)
  if (w.melee) return startSwing(p, w)
  p.cool = w.delay
  p.ammo--
  fire(game, p, w, sight)
  p.kick = Math.min(1.18, 0.43 + w.impulse * 0.69)
  kick(p, w)
}

export function updatePlayer(game, p, input, dt) {
  if (p.tackleHit) {
    p.tackleHit.time += dt
    if (p.hit <= dt || p.hp <= 0) p.tackleHit = null
  }
  if (p.hp <= 0) {
    p.swing = p.saw = p.drive = null
    p.dead += dt
    return
  }
  p.clock = game.elapsed
  if (input.use) game.use(p)
  p.cool = Math.max(0, p.cool - dt)
  p.hit = Math.max(0, p.hit - dt)
  p.invincible = Math.max(0, p.invincible - dt)
  p.kick = Math.max(0, p.kick - dt * 6)
  const recovery = Math.exp(-dt * 5.7)
  p.climb *= recovery
  p.drift *= recovery
  const dx = input.dx || 0,
    dz = input.dz || 0
  const oldAngle = p.angle
  if (input.angle != null) p.angle = input.angle
  else if (dx || dz) p.angle = Math.atan2(dx, dz)
  const turn = Math.abs(Math.atan2(Math.sin(p.angle - oldAngle), Math.cos(p.angle - oldAngle)))
  p.turnBlur = Math.max((p.turnBlur || 0) * Math.exp(-dt * 10), Math.min(1, turn / (dt * 8)))
  p.aimPoint = input.sight?.focus?.point
  p.aimPitch += (Math.atan(input.sight?.slope ?? 0) - p.aimPitch) * (1 - Math.exp(-dt * 23))
  const drive = playerStep(p, dx, dz, dt, input.run, game.movement)
  const x = p.x,
    z = p.z
  game.move(p, drive.x * dt, drive.z * dt, dt)
  if (p.x === x) drive.x = 0
  if (p.z === z) drive.z = 0
  const w = weapons[p.weapon]
  if (!w) return
  if (w.action === 'saw') return advanceSaw(game, p, w, !!(input.pressed || input.fire), dt)
  if (w.melee) return advanceMelee(game, p, w, input.pressed, dt)
  if (p.loading > 0) {
    advanceReload(p, w, dt, game.events)
  } else if ((input.reload || (!p.ammo && !p.cool)) && p.ammo < w.capacity) {
    beginReload(p, w, game.events)
  } else if (!p.cool && p.ammo > 0 && (input.pressed || (input.fire && w.auto)))
    shoot(game, p, w, input.sight)
}
