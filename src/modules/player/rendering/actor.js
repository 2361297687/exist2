import { applyMotion } from '../animation/playerLayers.js'
import { applyImpact } from '../animation/characterImpact.js'
import { equip } from './characterEquipment.js'

export function drawPlayer(actor, player, time, castShadow) {
  applyMotion(actor, player, time)
  equip(actor, player)
  applyImpact(actor, player)
  castShadow(actor, player, Math.min(1, player.dead * 3.5))
}
