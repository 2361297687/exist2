import { createWeapon } from './WeaponFactory.js'

export class WeaponManager {
  nextId = 1
  instances = new Map()
  owners = new WeakMap()

  equip(owner, name, delay, spec) {
    const instance = createWeapon(this.nextId++, name, delay, spec)
    this.remove(owner)
    this.owners.set(owner, instance.instanceId)
    this.instances.set(instance.instanceId, instance)
    return instance
  }

  current(owner) {
    return this.instances.get(this.owners.get(owner))
  }

  remove(owner) {
    const id = this.owners.get(owner)
    this.owners.delete(owner)
    return this.instances.delete(id)
  }
}
