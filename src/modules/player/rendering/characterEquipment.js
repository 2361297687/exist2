import { Vector3 } from 'three'
import { firearm } from './gear.js'
import { tools } from '../combat/melee.js'
import { moveChain } from './sawModel.js'
import { reloadFrame } from '../combat/reload.js'
import { aimWeapon } from '../animation/aim.js'
import { weapons } from '../configs/weapons.js'

export function equip(actor, a) {
  const { grip } = actor
  const config = weapons[a.weapon]
  const saw = config?.action === 'saw',
    melee = !!tools[a.weapon],
    armed = !!a.weapon
  if (a.weapon !== actor.weapon) {
    actor.chain?.dispose()
    grip.clear()
    const item = armed ? firearm(grip, a.weapon) : null
    if (melee && !saw) item.scale.y = tools[a.weapon].scale
    actor.chain = saw ? item.getObjectByName('chain') : null
    actor.feed = item?.getObjectByName('feed')
    actor.muzzle = item?.getObjectByName('muzzle')
    actor.weapon = a.weapon
  }
  if (actor.chain) moveChain(actor.chain, a.saw?.phase ?? 0)

  if (actor.feed) {
    const cycle = reloadFrame(a)
    const f = actor.feed
    f.position.set(0, 0, 0)
    f.rotation.z = 0
    f.visible = config.feed !== 'shell' || !!cycle?.shell
    if (cycle) {
      if (config.feed === 'cylinder') {
        f.rotation.z = cycle.rotation
        f.position.x = 0.11 * cycle.cylinder
      } else {
        const shell = config.feed === 'shell'
        const socket = shell
          ? new Vector3(0, -0.031, 0.119)
          : new Vector3(0, -0.132, config.grip === 'pistol' ? -0.02 : 0.139)
        const pouch = new Vector3(0.245, 0.96, 0.13)
          .sub(grip.position)
          .applyQuaternion(grip.quaternion.clone().invert())
        f.position.copy(socket)
        f.position.y -= cycle.slide
        f.position.lerp(pouch, cycle.belt)
        if (!shell) f.position.sub(socket)
      }
    }
  }
  aimWeapon(actor, a)
}
