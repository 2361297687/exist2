import { catalog, overrides } from './settings/tuning.js'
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

  constructor(world = emptyWorld(), settings) {
    this.world = world
    this.configure(settings)
  }

  configure(settings) {
    this.specs = catalog(settings)
    this.shotRange = Math.max(...Object.values(this.specs).map((w) => w.range ?? 0))
    for (const state of this.manager.instances.values()) {
      const next = this.specs[state.weapon]
      if (next?.capacity !== state.spec?.capacity) {
        // Never give free ammunition or let a previous refill exceed the new limit.
        state.ammo = Math.min(state.ammo, next.capacity)
        state.loading = 0
        state.refill = null
      }
      state.spec = next
    }
  }

  settings() {
    const settings = {}
    for (const spec of Object.values(this.specs)) {
      const diff = overrides(spec)
      if (Object.keys(diff).length) settings[spec.id] = diff
    }
    return settings
  }

  equip(owner, name, { initial = false } = {}) {
    const instance = this.manager.equip(owner, name, initial ? 0 : 0.17, this.specs[name])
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
    return this.controllers.get(owner)?.shoot(this.specs[spec?.id] ?? spec, sight)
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
