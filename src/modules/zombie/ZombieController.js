import { CharacterBody } from '../character/characterBody.js'
import { advanceMotion } from './animation/motion.js'
import { pursue } from './ai/pursuit.js'
import { takeDamage } from './combat/damage.js'

export class ZombieController extends CharacterBody {
  constructor(system, entity) {
    super(entity)
    this.game = system
    this.behavior = entity.style.id
    const library = system.library
    if (library && !library.get(this.behavior)) library.load(this.behavior).catch(console.error)
  }
  syncPose() {
    if (this.entity.hp > 0) this.game.poses?.capture(this)
  }
  moved(dx, dz, dt) {
    const a = this.entity
    if (a.hp <= 0) return
    advanceMotion(a, dx, dz, dt)
    // Translate an existing snapshot between samples, including manual physics steps.
    if (a.rig && (dx || dz))
      for (const key in a.rig) {
        a.rig[key].x += dx
        a.rig[key].z += dz
      }
  }
  takeDamage(...args) {
    takeDamage(this, ...args)
  }
  updateInfected(alive, dt) {
    pursue(this.game, this.entity, alive, dt)
    this.syncPose()
  }
}
