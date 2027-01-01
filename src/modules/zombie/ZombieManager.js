import { ZombieController } from './ZombieController.js'
import { interrupt } from './combat/infected.js'

// IDs are scoped to one system and never reused during a session.
export class ZombieManager {
  actors = []
  controllers = new Map()
  created = 0

  add(system, a) {
    const controller = new ZombieController(system, a)
    controller.syncPose()
    this.controllers.set(a.id, controller)
    this.actors.push(a)
    this.created++
    return a
  }
  get(ref) {
    const c = this.controllers.get(ref?.id ?? ref)
    return typeof ref === 'number' || c?.entity === ref ? c : undefined
  }
  remove(ref) {
    const c = this.get(ref)
    if (!c) return false
    interrupt(c.entity)
    c.renderer = null
    this.controllers.delete(c.entity.id)
    this.actors.splice(this.actors.indexOf(c.entity), 1)
    return true
  }
  expire() {
    for (let i = this.actors.length - 1; i >= 0; i--) {
      const a = this.actors[i]
      if (a.dead >= 30) this.remove(a)
    }
  }
}
