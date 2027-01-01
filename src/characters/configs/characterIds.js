import { behaviours } from '../../modules/zombie/registry.js'
import { playerModel, playerSkins } from '../../modules/player/configs/models.js'
export const infectedSkins = behaviours.map((b) => b.id)
export const skinNames = {
  ...playerSkins,
  ...Object.fromEntries(behaviours.map((b) => [b.id, b.label])),
}
export { attackClip } from '../../modules/zombie/registry.js'
export function motionId(a, second = false) {
  return a.monster ? a.style.id : playerModel(second)
}
