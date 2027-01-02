import { DynamicCollider } from './modules/collision/DynamicCollider.js'
import { EntitySystem } from './modules/entity/EntitySystem.js'
import { ZombieSystem } from './modules/zombie/ZombieSystem.js'
import { Encounters } from './encounters.js'
import { PlayerSystem } from './modules/player/PlayerSystem.js'
import { weapons, shotRange } from './modules/weapon/registry.js'
import { attackData } from './modules/weapon/core/attack.js'
import { distance } from './spatial.js'
import { WorldSystem } from './modules/world/WorldSystem.js'
import { MapSystem } from './modules/map/MapSystem.js'
import { level, layout } from './levels/nightService.js'

export { weapons, distance, shotRange }
export {
  door,
  stop,
  sawBench,
  racks,
  streetRacks,
  cars,
  kiosk,
  tram,
  closed,
  walls,
} from './levels/nightService.js'

export class Game {
  constructor(random = Math.random, options = {}) {
    const { rangeTest = false, rangeWeapon, fullGame = options.biteOnly === false } = options
    this.map = new MapSystem(layout)
    const { entry, rangeEntry, door } = this.map.layout
    this.world = new WorldSystem({ ...level, navigation: options.navigation, cover: options.cover, random })
    this.navigator = this.world.navigator
    this.collision = this.world.collision
    this.entities = new EntitySystem(options.entities)
    this.enemyQueries = new DynamicCollider(this.entities, 'zombie')
    const services = { ...this.world.services(), entities: this.entities }
    // Map scripts may override the collision probe for both actor systems.
    services.solid = (x, z, radius) => this.solid(x, z, radius)
    this.fullGame = fullGame && !rangeTest
    this.rangeTest = rangeTest
    const weapon = Object.hasOwn(weapons, rangeWeapon) ? rangeWeapon : 'Revolver'
    if (rangeTest) this.setDoor(true)
    this.playerSystem = new PlayerSystem({
      ...services,
      movement: options.movement,
      weaponSettings: options.weaponSettings,
      library: options.library,
      use: (p) => this.use(p),
      targets: () => this.enemies,
      targetQueries: this.enemyQueries,
      targetBody: (a) => this.zombies.character(a),
      damage: (...args) => this.damage(...args),
      emitNoise: (p, r) => this.emitNoise(p, r),
    })
    this.playerSystem.spawn(rangeTest ? { ...rangeEntry, weapon } : entry)
    this.time = 900
    this.zombies = new ZombieSystem({
      ...services,
      players: this.players,
      enemyQueries: this.enemyQueries,
      combatRange: (p) => {
        const spec = this.playerSystem.weapons.specs[p.weapon]
        // Account for muzzle offset and a limb extending toward the shooter.
        return spec?.range ? spec.range + (spec.muzzle ?? 0) + 1 : 0
      },
      library: options.library,
      config: options.zombies,
      health: options.enemyHealth,
    })
    this.zombies.holdTargets = rangeTest
    this.encounters = new Encounters(this.zombies, door)
    this.started = rangeTest
    this.end = ''
    if (rangeTest) this.encounters.range(weapon)
  }

  dispose() {
    this.navigator.invalidate(true)
    this.entities.clear()
  }
  get players() {
    return this.playerSystem.players
  }
  get movement() {
    return this.playerSystem.movement
  }
  set movement(settings) {
    this.playerSystem.movement = settings
  }
  // Legacy level scripts use these accessors. The world owns the data.
  get elapsed() {
    return this.world.elapsed
  }
  get events() {
    return this.world.events
  }
  set events(queue) {
    this.world.events = this.playerSystem.events = this.zombies.events = queue
  }
  get cover() {
    return this.world.cover
  }
  set cover(value) {
    this.world.cover = value
  }
  get brokenGlass() {
    return this.world.brokenGlass
  }
  get random() {
    return this.world.random
  }
  set random(value) {
    this.world.random = value
  }
  get blocks() {
    return this.world.blocks
  }
  set blocks(value) {
    this.world.replaceBlocks(value)
  }
  get open() {
    return !this.world.isActive(this.map.layout.barrier)
  }
  setDoor(open, occupants) {
    return this.world.setBarrier(this.map.layout.barrier, !open, occupants)
  }
  solid(x, z, r) {
    return this.world.solid(x, z, r)
  }

  join() {
    if (this.players.length !== 1 || this.end) return
    const p = this.players[0]
    for (let k = 0; k < 16; k++) {
      const x = p.x + Math.sin(k) * 1.2,
        z = p.z + Math.cos(k) * 1.2
      if (!this.open && !this.map.layout.sameSide(x, p.x)) continue
      if (this.playerSystem.spawn({ x, z, weapon: this.started ? 'Pistol' : null })) break
    }
  }

  interaction(p) {
    if (p.hp <= 0 || p.grabbedBy) return
    const down = this.players.find((a) => a.hp <= 0 && distance(a, p) < 1.55)
    if (down) return { ...down, name: '救起同伴', target: down, y: 1 }
    const { door, stop } = this.map.layout
    if (!this.rangeTest && distance(p, door) < 2.05)
      return { ...door, name: this.open ? '关门' : '开门', y: 2.65 }
    if (this.started && distance(p, stop) < 2.5)
      return { ...stop, name: '登上 310 路电车', board: true, y: 2 }
    return this.map.nearestPickup(p, 2.12, (r) => !this.players.some((a) => a.weapon === r.name))
  }

  use(p) {
    const item = this.interaction(p)
    if (!item) return
    if (item.target) {
      this.character(item.target).revive()
    } else if (item.board) {
      this.end = 'escaped'
    } else if (weapons[item.name]) {
      this.character(p).equip(item.name)
    } else {
      const occupants = this.open
        ? [
            ...this.players,
            ...this.enemyQueries.aroundBox(this.collision.barrierBounds(this.map.layout.barrier)),
          ].filter((a) => a.hp > 0)
        : []
      if (!this.setDoor(!this.open, occupants)) return
      this.events.push({ type: 'door' })
      if (!this.started) {
        this.started = true
        this.encounters.start(this.fullGame)
      }
    }
  }

  // Compatibility surface for existing map scripts and simulation tools.
  get enemies() {
    return this.zombies.enemies
  }
  set enemies(list) {
    if (list.length) throw new Error('请通过 spawn 创建丧尸')
    this.zombies.clear()
  }
  get spawnCount() {
    return this.zombies.spawnCount
  }
  get zombieSettings() {
    return this.zombies.zombieSettings
  }
  get holdTargets() {
    return this.zombies.holdTargets
  }
  set holdTargets(v) {
    this.zombies.holdTargets = v
  }
  get nextWave() {
    return this.encounters.nextWave
  }
  set nextWave(v) {
    this.encounters.nextWave = v
  }
  emitNoise(p, r) {
    this.zombies.emitNoise(p, r)
  }
  spawn(x, z, alert = false, style, variant, facing) {
    return this.zombies.spawn(style, { x, z, alert, variant, facing })
  }

  move(a, dx, dz, dt) {
    if (a.monster) return this.zombies.move(a, dx, dz, dt)
    this.playerSystem.move(a, dx, dz, dt)
  }

  obstructed(origin, target) {
    return this.world.obstructed(origin, target)
  }

  navigation(a, p) {
    return this.world.navigation(a, p)
  }

  character(a) {
    if (a.monster) return this.zombies.character(a)
    return this.playerSystem.character(a)
  }

  player(p, input, dt) {
    this.character(p).updatePlayer(input, dt)
  }
  shoot(p, w, sight) {
    return this.character(p).shoot(w, sight)
  }
  damage(a, amount, source, angle, offset, depth, contact, share, attack) {
    // Direct scripted damage has no projectile. Capture its parameters here.
    attack ??= attackData(source, this.playerSystem.weapons.specs[source.weapon])
    return this.zombies.applyHit(a, { amount, source, angle, offset, depth, contact, share, attack })
  }
  pursue(a, alive, dt) {
    this.zombies.pursue(a, alive, dt)
  }

  tick(dt, inputs = [], firstStep = true) {
    if (this.end || !this.world.advance(dt, firstStep)) return
    this.playerSystem.update(dt, inputs)
    if (this.end || (!this.started && !this.zombies.hasTests)) return
    if (this.started && !this.rangeTest) this.time = Math.max(0, this.time - dt)
    if (!this.time) {
      this.end = 'missed'
      return
    }
    const alive = this.players.filter((p) => p.hp > 0)
    this.zombies.update(dt, alive)
    if (this.players.every((p) => p.hp <= 0)) this.end = 'fallen'
    if (!this.started || !this.fullGame) return
    this.encounters.waves(dt, alive, this.elapsed)
  }
}
