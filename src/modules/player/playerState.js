import { startPose } from './movement/motion.js'
import { playerGait } from './animation/playerGait.js'
export function person(x, z, angle = 1.83) {
  const a = {
    x,
    z,
    hp: 100,
    angle,
    hit: 0,
    aimPitch: 0,
    kills: 0,
    dead: 0,
    invincible: 0,
    grabbedBy: null,
  }
  Object.defineProperty(a, 'sampleGait', { value: playerGait })
  a.pose = startPose(a)
  return a
}

// Existing HUD, animation and simulation clients read the equipped instance
// through these accessors. Equipping always replaces the underlying state.
export function bindEquipment(player, system, name) {
  system.equip(player, name, { initial: true })
  const current = () => system.current(player)
  Object.defineProperty(player, 'weaponInstanceId', { get: () => current()?.instanceId })
  Object.defineProperty(player, 'weapon', {
    enumerable: true,
    get: () => current()?.weapon ?? null,
    set(value) {
      if (value !== current()?.weapon) system.equip(player, value, { initial: true })
    },
  })
  for (const key of [
    'ammo',
    'cool',
    'loading',
    'refill',
    'swing',
    'saw',
    'reverse',
    'chain',
    'kick',
    'climb',
    'drift',
  ]) {
    Object.defineProperty(player, key, {
      enumerable: true,
      get: () => current()?.[key],
      set(value) {
        current()[key] = value
      },
    })
  }
}

export function revive(p) {
  p.hp = 55
  p.invincible = 2
  p.dead = 0
}
