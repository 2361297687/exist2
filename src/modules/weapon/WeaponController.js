import { weapons } from './registry.js'
import { fire } from './firearm/fire.js'
import { recover } from './firearm/recoil.js'
import { beginReload, advanceReload } from './firearm/reload.js'
import { advanceSaw } from './melee/chainsaw.js'
import { advanceMelee, startSwing } from './melee/swing.js'

export class WeaponController {
  constructor(world, owner, instance) {
    this.world = world
    this.owner = owner
    this.instance = instance
  }

  cancelAttack() {
    this.instance.swing = this.instance.saw = null
  }

  // Low-level trigger used by the simulation and scripted test shots.
  shoot(spec, sight) {
    const { instance: s, world, owner } = this
    if (!spec || s.loading || (!spec.melee && s.ammo <= 0)) return
    if (spec.action === 'saw') return advanceSaw(world, owner, spec, s, true, 0)
    if (spec.melee) return startSwing(owner, spec, s)
    return fire(world, owner, spec, s, sight)
  }

  // Movement samples the recovering pose, then firing samples the new
  // muzzle position. Keep those two operations on opposite sides of movement.
  beginStep(dt) {
    if (this.owner.hp <= 0) return this.cancelAttack()
    recover(this.instance, dt)
  }

  act(input, dt) {
    const { instance: s, world, owner } = this
    if (owner.hp <= 0) return
    const w = weapons[s.weapon]
    if (!w) return
    if (w.action === 'saw') return advanceSaw(world, owner, w, s, !!(input.pressed || input.fire), dt)
    if (w.melee) return advanceMelee(world, owner, w, s, input.pressed, dt)
    if (s.loading > 0) advanceReload(s, w, dt, world.events)
    else if ((input.reload || (!s.ammo && !s.cool)) && s.ammo < w.capacity) beginReload(s, w, world.events)
    else if (!s.cool && s.ammo > 0 && (input.pressed || (input.fire && w.auto)))
      return this.shoot(w, input.sight)
  }
}
