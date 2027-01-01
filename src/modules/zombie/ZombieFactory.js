import { startPose } from '../character/pose.js'
import { behaviours } from './registry.js'

export function createZombie(type, { x, z, facing, variant, alert = false }, random, settings, index) {
  const style = typeof type === 'number' ? behaviours[type] : behaviours.find((b) => b.id === type)
  if (!style) throw new RangeError('未知丧尸类型 ' + type)
  const tuning = settings[style.id]
  const a = {
    id: index + 1,
    x,
    z,
    angle: facing ?? random() * (2 * Math.PI),
    hp: tuning.health,
    hit: 0,
    kick: 0,
    cool: 0,
    dead: 0,
    style,
    tuning,
  }
  a.pose = startPose(a)
  a.monster = true
  a.variant = variant ?? Math.floor(random() * behaviours.length)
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
