import { DynamicCollider } from '../collision/DynamicCollider.js'
import { slide } from '../collision/Movement.js'
import { EntitySystem } from '../entity/EntitySystem.js'
import { ZombieManager } from './ZombieManager.js'
import { createZombie } from './ZombieFactory.js'
import { ZombieSampler } from './animation/sampler.js'
import { settings, configure } from './settings/settings.js'
import { spawnTests, clearTests } from './settings/testing.js'
import { simulate } from './ai/crowd.js'
import { noise } from './ai/perception.js'
import { behaviours } from './registry.js'
import { liveObstacles } from '../collision/CollisionSystem.js'

// Host supplies world queries and optional services, never the Game object.
// With no host the system simulates on an empty plane without a renderer.
export class ZombieSystem {
  manager = new ZombieManager()
  elapsed = 0
  holdTargets = false
  constructor({
    entities = new EntitySystem(),
    enemyQueries = new DynamicCollider(entities, 'zombie'),
    combatRange,
    collision,
    players = [],
    events = [],
    random = Math.random,
    library,
    solid,
    obstructed,
    blocks,
    navigation,
    config,
    health,
  } = {}) {
    this.entities = entities
    this.enemyQueries = enemyQueries
    this.combatRange = combatRange
    this.players = players
    this.events = events
    this.random = random
    this.library = library
    this.poses = library ? new ZombieSampler(library) : null
    this.collision = collision ?? liveObstacles(blocks)
    this.obstacles = blocks ?? (() => this.collision.blocks)
    this.solid = solid ?? ((x, z, r) => this.collision.solid(x, z, r))
    this.obstructed = obstructed ?? ((a, b, r) => this.collision.obstructed(a, b, r))
    this.navigation =
      navigation ?? ((a, target) => (this.obstructed(a, target) ? null : { target, clear: true }))
    this.zombieSettings = settings(config, health)
  }
  get blocks() {
    return this.obstacles()
  }
  get enemies() {
    return this.manager.actors
  }
  get spawnCount() {
    return this.manager.created
  }
  get hasTests() {
    return this.enemies.some((a) => a.test)
  }
  spawn(type = this.spawnCount % behaviours.length, position) {
    const { x, z } = position
    if (!Number.isFinite(x) || !Number.isFinite(z)) throw new TypeError('无效的生成位置')
    if (this.solid(x, z, 0.32)) return
    const a = createZombie(type, position, this.random, this.zombieSettings, this.spawnCount)
    return this.manager.add(this, a)
  }
  character(ref) {
    return this.manager.get(ref)
  }
  remove(ref) {
    return this.manager.remove(ref)
  }
  clear() {
    for (const a of [...this.enemies]) this.remove(a)
  }
  update(dt, alive = this.players.filter((p) => p.hp > 0)) {
    if (!(dt > 0 && Number.isFinite(dt))) return
    this.elapsed += dt
    simulate(this, alive, dt)
    this.manager.expire()
  }
  pursue(a, alive, dt) {
    this.character(a)?.updateInfected(alive, dt)
    // Ragdoll physics moves the pelvis independently of ordinary movement.
    if (a.ragdoll) this.entities.sync(a)
  }
  move(a, dx, dz, dt) {
    const { x, z } = a
    slide(a, dx, dz, this.solid)
    this.entities.sync(a)
    this.character(a).moved(a.x - x, a.z - z, dt)
  }
  emitNoise(source, radius) {
    noise(this, source, radius)
  }
  applyHit(ref, { amount, source, angle, offset, depth, contact, share, attack }) {
    const c = this.character(ref)
    if (!c) return false
    if (!source || ![source.x, source.z, amount].every(Number.isFinite) || amount < 0)
      throw new TypeError('无效的受击参数')
    this.entities.wake(c.entity)
    c.takeDamage(amount, source, angle, offset, depth, contact, share, attack)
    return true
  }
  async changeSkin(ref, id) {
    const controller = this.character(ref)
    if (!controller || !this.library) return false
    const version = (controller.skinVersion = (controller.skinVersion ?? 0) + 1)
    await this.library.load(id)
    if (this.character(ref) !== controller || controller.skinVersion !== version) return false
    if (controller.renderer && !(await controller.renderer.setSkin(id))) return false
    if (this.character(ref) !== controller || controller.skinVersion !== version) return false
    controller.entity.skin = id
    return true
  }
  configure(id, patch) {
    if (!Object.hasOwn(this.zombieSettings, id)) throw new RangeError('未知丧尸类型 ' + id)
    configure(this, id, patch)
  }
  spawnTests(type, count) {
    return spawnTests(this, type, count)
  }
  clearTests() {
    clearTests(this)
  }
}
