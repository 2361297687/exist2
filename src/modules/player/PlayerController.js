import { playerModel } from './configs/models.js'
import { CharacterBody } from '../character/characterBody.js'
import { equipWeapon, revive } from './playerState.js'
import { shoot, updatePlayer } from './combat/playerActions.js'
import { advanceMotion } from './movement/motion.js'

export class PlayerController extends CharacterBody {
  constructor(system, entity) {
    super(entity)
    this.system = system
    this.skinVersion = 0
    this.behavior = playerModel(entity === system.players[1])
    const library = system.library
    if (library && !library.get(this.behavior)) library.load(this.behavior).catch(console.error)
  }
  barrel() {
    return this.system.poses?.barrel(this)
  }
  equip(name) {
    equipWeapon(this.entity, name)
    this.system.events.push({ type: 'equip' })
  }
  revive() {
    revive(this.entity)
  }
  moved(dx, dz, dt) {
    const a = this.entity
    if (a.hp <= 0) return
    advanceMotion(a, dx, dz, dt, this.system.movement)
  }
  shoot(w, sight) {
    shoot(this.system, this.entity, w, sight)
  }
  updatePlayer(input, dt) {
    updatePlayer(this.system, this.entity, input, dt)
  }
}
