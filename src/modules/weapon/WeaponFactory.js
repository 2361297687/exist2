import { weapons } from './registry.js'

// Only the definition is shared. No ammunition or motion clock lives on it.
export function createWeapon(instanceId, weapon, cool = 0, spec = weapons[weapon]) {
  if (weapon !== null && !Object.hasOwn(weapons, weapon)) throw new RangeError('未知武器 ' + weapon)
  return {
    instanceId,
    weapon,
    spec,
    ammo: spec?.capacity ?? 0,
    cool,
    loading: 0,
    refill: null,
    kick: 0,
    climb: 0,
    drift: 0,
    swing: null,
    saw: null,
    chain: 0,
    reverse: false,
  }
}
