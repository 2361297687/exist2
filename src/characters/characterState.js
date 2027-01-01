import { startPose } from './movement/motion.js'
import { behaviours } from './combat/infected.js'
import { weapons } from './configs/weapons.js'
export function person(x, z, angle = 1.83, weapon = null) {
  const a = {
    x,
    z,
    hp: 100,
    angle,
    hit: 0,
    kick: 0,
    climb: 0,
    drift: 0,
    aimPitch: 0,
    cool: 0,
    weapon,
    ammo: weapons[weapon]?.capacity ?? 0,
    loading: 0,
    refill: null,
    kills: 0,
    dead: 0,
    invincible: 0,
    grabbedBy: null,
  }
  a.pose = startPose(a)
  return a
}

export function infected(x, z, alert, style, variant, facing, random, hp, index) {
  const a = person(x, z, facing ?? random() * (2 * Math.PI))
  a.monster = true
  a.hp = hp
  a.variant = variant ?? Math.floor(random() * 6)
  a.style = behaviours[style]
  a.pace = a.style.speed * (0.91 + random() * 0.18)
  a.hand = a.variant % 2 ? -1 : 1
  a.clock = index * 1.37
  a.roar = 0
  a.rush = 0
  a.runBlend = 0
  a.alert = a.initialAlert = alert
  a.index = index
  // Independent of the cosmetic variant and the weapon spread RNG.
  a.build = index === 0 ? 1 : 0.965 + ((index * 17) % 11) * 0.007
  a.home = { x, z }
  a.restUntil = a.clock + 3 + (index % 6)
  a.flank = index % 2 ? 1 : -1
  a.attackCount = a.pending = a.stateTime = 0
  a.state = alert ? 'chase' : 'idle'
  a.idleClip = ['Idle', 'IdleSway', 'IdleHang', 'IdleTwitch'][index % 4]
  a.walkClip = ['Walk', 'WalkDrag', 'WalkReach', 'WalkSlack'][(index * 3) % 4]
  return a
}
export function equipWeapon(p, name) {
  p.swing = p.saw = null
  p.reverse = false
  p.chain = 0
  p.weapon = name
  p.climb = p.drift = 0
  p.ammo = weapons[p.weapon].capacity
  p.loading = 0
  p.refill = null
  p.cool = 0.17
}
export function revive(p) {
  p.hp = 55
  p.invincible = 2
  p.dead = 0
}
