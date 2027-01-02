import { Vector3 } from 'three'
import { guardMuzzle, traceShot } from '../../combat/ballistics.js'
import { attackData } from '../core/attack.js'
import { kick, spreadAngle } from './recoil.js'

function barrel(game, p, w, state, sight) {
  const model = game.character?.(p)?.barrel?.()
  const yaw = p.angle + (sight ? 0 : state.drift * 0.68)
  const slope = sight?.slope ?? (sight ? 0 : state.climb * 0.92)
  const direction = model?.direction ?? new Vector3(Math.sin(yaw), slope, Math.cos(yaw)).normalize()
  const shoulder = new Vector3(p.x, 1.38, p.z)
  const origin =
    model?.origin ??
    shoulder.clone().addScaledVector(direction, w.muzzle / Math.hypot(direction.x, direction.z))
  const first = guardMuzzle(game, shoulder, origin)
  return { origin, direction, first }
}

export function fire(game, p, w, state, sight) {
  state.cool = w.delay
  state.ammo--
  const { origin, direction, first } = barrel(game, p, w, state, sight)
  const attack = attackData(p, w, state, origin, direction)
  const spread = spreadAngle(p, w, state)

  const yaw = Math.atan2(direction.x, direction.z)
  const pitch = Math.asin(direction.y)
  game.events.push({ type: 'shot', ...origin, angle: yaw, weapon: attack.weaponId, slope: Math.tan(pitch) })
  game.emitNoise(p, 26)

  traceShot(game, p, attack, first, spread)
  state.kick = Math.min(1.18, (0.43 + w.impulse * 0.69) * (w.recoil ?? 1))
  kick(state, w)
  return attack
}
