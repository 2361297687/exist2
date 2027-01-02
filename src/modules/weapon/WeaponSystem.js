import { WeaponManager } from './WeaponManager.js'
import { WeaponController } from './WeaponController.js'

// A host supplies live scene queries and event sinks. No renderer is needed.
function emptyWorld() {
  return {
    events: [],
    enemies: [],
    blocks: [],
    random: Math.random,
    brokenGlass: new WeakMap(),
    obstructed: () => false,
    emitNoise() {},
  }
}
export class WeaponSystem {
  manager = new WeaponManager()
  controllers = new WeakMap()

  constructor(world = emptyWorld()) {
    this.world = world
  }

  equip(owner, name, { initial = false } = {}) {
    const instance = this.manager.equip(owner, name, initial ? 0 : 0.17)
    const controller = new WeaponController(this.world, owner, instance)
    this.controllers.set(owner, controller)
    if (!initial && name) this.world.events.push({ type: 'equip', weapon: name })
    return instance
  }

  current(owner) {
    return this.manager.current(owner)
  }

  // Scripted shots keep the original direct-fire entry point.
  shoot(owner, spec, sight) {
    return this.controllers.get(owner)?.shoot(spec, sight)
  }

  beginStep(owner, dt) {
    this.controllers.get(owner)?.beginStep(dt)
  }

  act(owner, input, dt) {
    return this.controllers.get(owner)?.act(input, dt)
  }

  update(owner, input, dt) {
    if (!Number.isFinite(dt) || dt <= 0) return
    this.beginStep(owner, dt)
    return this.act(owner, input, dt)
  }

  remove(owner) {
    this.controllers.delete(owner)
    return this.manager.remove(owner)
  }
}
