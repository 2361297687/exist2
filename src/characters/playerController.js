import { CharacterBody } from '../modules/character/characterBody.js'
import { equipWeapon, revive } from './characterState.js'
import { shoot, updatePlayer } from './combat/playerActions.js'
import { advanceMotion } from './movement/motion.js'

export class PlayerController extends CharacterBody {
  constructor(game, entity) {
    super(entity)
    this.game = game
    this.behavior = entity === game.players[1] ? 'partner' : 'survivor'
    const library = game.poses?.library
    if (library && !library.get(this.behavior)) library.load(this.behavior).catch(console.error)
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
  }
  shoot(w, sight) {
    shoot(this.game, this.entity, w, sight)
  }
  updatePlayer(input, dt) {
    updatePlayer(this.game, this.entity, input, dt)
  }
}
