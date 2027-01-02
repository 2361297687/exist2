import { slide } from '../collision/Movement.js'
import { EntitySystem } from '../entity/EntitySystem.js'
import { distance } from '../../spatial.js'
import { PoseSampler } from './animation/poseSampler.js'
import { movementSettings } from './configs/movement.js'
import { weapons } from '../weapon/registry.js'
import { PlayerController } from './PlayerController.js'
import { WeaponSystem } from '../weapon/WeaponSystem.js'
import { person, bindEquipment } from './playerState.js'

// The host owns level geometry, interactions and targets. An empty world
// still supports local movement, equipment, shooting and two-player input.
export class PlayerSystem {
  players = []
  controllers = new WeakMap()
  elapsed = 0

  constructor({
    entities = new EntitySystem(),
    collision,
    targetQueries,
    library,
    movement,
    weaponSettings,
    events = [],
    random = Math.random,
    solid = (x, z, r) => collision?.solid(x, z, r) ?? false,
    obstructed = (a, b, r) => collision?.obstructed(a, b, r) ?? false,
    use = () => {},
    blocks = () => collision?.blocks ?? [],
    cover = () => collision?.cover,
    brokenGlass = collision?.brokenGlass ?? new WeakMap(),
    targets = () => [],
    targetBody,
    damage,
    emitNoise = () => {},
  } = {}) {
    this.entities = entities
    this.collision = collision
    this.targetQueries = targetQueries
    this.weapons = new WeaponSystem(this, weaponSettings)
    this.movement = movementSettings(movement)
    this.library = library
    this.poses = library ? new PoseSampler(library) : null
    this.events = events
    this.random = random
    this.solid = solid
    this.obstructed = obstructed
    this.use = use
    this.obstacles = blocks
    this.getCover = cover
    this.brokenGlass = brokenGlass
    this.targets = targets
    this.targetBody = targetBody
    this.damage = damage
    this.emitNoise = emitNoise
  }

  get blocks() {
    return this.obstacles()
  }
  get cover() {
    return this.getCover()
  }
  get enemies() {
    return this.targets()
  }

  spawn({ x, z, angle, weapon = null }) {
    if (![x, z].every(Number.isFinite)) throw new TypeError('无效的玩家位置')
    if (weapon !== null && !Object.hasOwn(weapons, weapon)) throw new RangeError('未知武器 ' + weapon)
    if (this.players.length >= 2 || this.solid(x, z)) return
    const player = person(x, z, angle)
    bindEquipment(player, this.weapons, weapon)
    player.id = this.players[0]?.id === 1 ? 2 : 1
    this.players.push(player)
    this.controllers.set(player, new PlayerController(this, player))
    this.entities.register('player', player, (p) => {
      this.controllers.get(p).skinVersion++
      this.controllers.delete(p)
      this.weapons.remove(p)
      this.players.splice(this.players.indexOf(p), 1)
    })
    return player
  }

  character(entity) {
    return this.controllers.get(entity) ?? this.targetBody?.(entity)
  }

  async changeSkin(player, id) {
    const controller = this.controllers.get(player)
    if (!controller || !this.library) return false
    const version = ++controller.skinVersion
    await this.library.load(id)
    if (version !== controller.skinVersion) return false
    if (controller.renderer && !(await controller.renderer.setSkin(id))) return false
    if (version !== controller.skinVersion) return false
    player.skin = id
    return true
  }

  update(dt, inputs = []) {
    if (!Number.isFinite(dt) || dt <= 0) return
    this.elapsed += dt
    this.players.forEach((p, i) => this.character(p).updatePlayer(inputs[i] || {}, dt))
  }

  move(a, dx, dz, dt) {
    const { x, z } = a
    if (this.players.length === 2) {
      const partner = this.players.find((p) => p !== a)
      const gap = distance(a, partner)
      // Keep the shared camera close enough to aim, even when one partner is down.
      if (gap > 13 && distance({ x: x + dx, z: z + dz }, partner) > gap) {
        dx = 0
        dz = 0
      }
    }
    slide(a, dx, dz, this.solid)
    this.entities.sync(a)
    this.character(a).moved(a.x - x, a.z - z, dt)
  }
}
