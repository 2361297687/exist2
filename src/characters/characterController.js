import { CharacterBody } from './combat/characterBody.js'
import { equipWeapon, revive } from './characterState.js'
import { shoot, updatePlayer } from './combat/playerActions.js'
import { pursue } from './combat/pursuit.js'
import { advanceMotion } from './movement/motion.js'
import { motionId } from './configs/characterIds.js'
import { takeDamage } from './combat/damage.js'

export class CharacterController extends CharacterBody {
  constructor(game, entity) {
    super(entity)
    this.game = game
    this.behavior = motionId(entity, entity === game.players[1])
    const library = game.poses?.library
    if (library && !library.get(this.behavior)) library.load(this.behavior).catch(console.error)
  }
  syncPose() {
    if (this.entity.hp > 0 && this.entity.monster) this.game.poses?.capture(this)
  }
  barrel() {
    return this.game.poses?.barrel(this)
  }
  equip(name) {
    equipWeapon(this.entity, name)
    this.game.events.push({ type: 'equip' })
  }
  revive() {
    revive(this.entity)
  }
  moved(dx, dz, dt) {
    const a = this.entity
    if (a.hp <= 0) return
    advanceMotion(a, dx, dz, dt, this.game.movement)
    // Translate an existing snapshot between samples, including manual physics steps.
    if (a.rig && (dx || dz))
      for (const key in a.rig) {
        a.rig[key].x += dx
        a.rig[key].z += dz
      }
  }
  shoot(w, sight) {
    shoot(this.game, this.entity, w, sight)
  }
  takeDamage(...args) {
    takeDamage(this, ...args)
  }
  updatePlayer(input, dt) {
    updatePlayer(this.game, this.entity, input, dt)
  }
  updateInfected(alive, dt) {
    pursue(this.game, this.entity, alive, dt)
    this.syncPose()
  }
}
