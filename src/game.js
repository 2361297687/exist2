import { ZombieSystem } from './modules/zombie/ZombieSystem.js'
import { Encounters } from './encounters.js'
import { PlayerSystem } from './modules/player/PlayerSystem.js'
import { weapons, shotRange } from './modules/weapon/registry.js'
import { attackData } from './modules/weapon/core/attack.js'
import { distance, ray } from './spatial.js'
export { weapons, distance }
// World coordinates are metres. The camera looks toward +X and -Z.
export { shotRange }
export const door = { x: 13.65, z: 4.25 }
export const stop = { x: 66.2, z: -20 }
export const sawBench = { x: 11.11, z: 0.934, width: 2.02, depth: 1.17 }
export const racks = [
  ['SMG', 9.32, 1.06, 0.95],
  ['Shotgun', 7.14, 1.02, 0.95],
  ['Revolver', 4.86, 5.82, 0.96],
  ['Bat', 4.16, 1, 0.95],
  ['Chainsaw', sawBench.x, sawBench.z, 1.06],
  ['Pistol', 14.8, 7.6, 0.78],
  ['Rifle', 32, 18.8, 0.78],
  ['Fire axe', 47.1, 15.25, 0.78],
  ['Carbine', 58.8, 19.6, 0.78],
  ['LMG', 68.8, 0.1, 0.78],
].map(([name, x, z, y]) => ({ name, x, z, y }))
export const streetRacks = racks.filter((r) => r.x > door.x)
export const cars = [
  [56, 21.86],
  [58.8, 27.6],
  [63.6, 6],
  [68.7, -8],
  [63.6, -14],
]
export const kiosk = { x: 55.63, z: 17.41 }
export const tram = { x: 28, z: 24.6, length: 23.6 }
export const closed = [13.53, 3.29, 13.89, 5.21]
export const walls = [
  [-1, -1, 0.3, 8.5],
  [0, -1, 14, 0.3],
  [0, 8.02, 14, 9],
  [13.5, -8, 14, 3.3],
  [13.5, 5.2, 14, 13.8],
  [0.4, 0, 5.28, 1.57],
  [6.06, 0, sawBench.x + sawBench.width / 2, 1.52],
  [3.69, 5.56, 5.55, 6.69],
  [0, 5, 1.7, 8.1],
  [12.6, 0, 13.8, 2.5],
  [7.6, 7.15, 10.45, 8.3],
  [11.6, 7, 13.8, 8.32],
  // The alley, restaurant patio and two intersecting streets
  [-1, 8.3, 14, 20.4],
  [-1, -9, 25, -7.4],
  [25, -24, 60, 13.8],
  [25.8, 13.7, 42.8, 17.25],
  [45.1, 19.84, 50.69, 20.37],
  [kiosk.x - 0.54, kiosk.z - 0.21, kiosk.x + 0.54, kiosk.z + 0.21],
  [14.1, -4, 16.9, -2.6],
  [22.9, -2, 25, -0.65],
  [23.5, 4.6, 25, 5.9],
  [tram.x, tram.z - 1.3, tram.x + tram.length, tram.z + 1.3],
  [13.3, 30.7, 75, 33],
  [12, 13, 13.3, 31],
  [71.6, -27, 75, 31],
  [60, -26, 72, -24],
  [67.1, -24, 69.7, -16],
  ...cars.map(([x, z], i) =>
    i < 2 ? [x - 2, z - 0.94, x + 2, z + 0.94] : [x - 0.94, z - 2, x + 0.94, z + 2],
  ),
  ...streetRacks.map(({ x, z }) => [x - 0.54, z - 0.36, x + 0.54, z + 0.36]),
]

function overlap(x, z, r, [x0, z0, x1, z1]) {
  return x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r
}

// Waypoints for a breadth-first search are shared by all pursuers of a player.
const stride = 154,
  size = stride * 124
const cell = (x, z) => Math.round(x * 2) + (Math.round(z * 2) + 56) * stride
const center = (i) => ({ x: (i % stride) / 2, z: (Math.floor(i / stride) - 56) / 2 })
function field(player, blocked) {
  const next = new Int32Array(size),
    q = new Int32Array(size)
  let start = cell(player.x, player.z)
  if (blocked[start]) {
    let best = Infinity
    for (let i = 0; i < size; i++)
      if (!blocked[i]) {
        const d = distance(center(i), player)
        if (d < best) {
          best = d
          start = i
        }
      }
  }
  next[start] = start
  let count = 1
  q[0] = start
  for (let j = 0; j < count; j++) {
    const i = q[j]
    for (const n of [i + 1, i - 1, i + stride, i - stride]) {
      if (!blocked[n] && !next[n]) {
        next[n] = i
        q[count++] = n
      }
    }
  }
  return next
}

export class Game {
  constructor(random = Math.random, options = {}) {
    const { rangeTest = false, rangeWeapon, fullGame = options.biteOnly === false } = options
    this.cover = options.cover
    this.random = random
    this.fullGame = fullGame && !rangeTest
    this.rangeTest = rangeTest
    this.brokenGlass = new WeakMap()
    const weapon = Object.hasOwn(weapons, rangeWeapon) ? rangeWeapon : 'Revolver'
    this.setDoor(rangeTest)
    this.playerSystem = new PlayerSystem({
      movement: options.movement,
      weaponSettings: options.weaponSettings,
      library: options.library,
      random: () => this.random(),
      solid: (x, z) => this.solid(x, z),
      obstructed: (a, b) => this.obstructed(a, b),
      use: (p) => this.use(p),
      blocks: () => this.blocks,
      cover: () => this.cover,
      brokenGlass: this.brokenGlass,
      targets: () => this.enemies,
      targetBody: (a) => this.zombies.character(a),
      damage: (...args) => this.damage(...args),
      emitNoise: (p, r) => this.emitNoise(p, r),
    })
    this.playerSystem.spawn(
      rangeTest ? { x: door.x + 1, z: door.z, angle: Math.PI / 4, weapon } : { x: 8.76, z: 2.56 },
    )
    this.time = 900
    this.elapsed = 0
    this.zombies = new ZombieSystem({
      players: this.players,
      events: this.events,
      random,
      library: options.library,
      config: options.zombies,
      health: options.enemyHealth,
      solid: (...args) => this.solid(...args),
      blocks: () => this.blocks,
      navigation: (a, p) => this.navigation(a, p),
    })
    this.zombies.holdTargets = rangeTest
    this.encounters = new Encounters(this.zombies, door)
    this.started = rangeTest
    this.end = ''
    if (rangeTest) this.encounters.range(weapon)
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
  get events() {
    return this.playerSystem.events
  }
  set events(queue) {
    this.playerSystem.events = this.zombies.events = queue
  }

  setDoor(open) {
    this.open = open
    this.blocks = open ? walls : [...walls, closed]
    this.blocked = new Uint8Array(size)
    for (let i = 0; i < size; i++) {
      const { x, z } = center(i)
      this.blocked[i] = x < 0.5 || x > 71.5 || z < -24 || z > 31 || this.solid(x, z, 0.31)
    }
    this.fields = new Map()
  }

  solid(x, z, r = 0.29) {
    return this.blocks.some((b) => overlap(x, z, r, b))
  }

  join() {
    if (this.players.length !== 1 || this.end) return
    const p = this.players[0]
    for (let k = 0; k < 16; k++) {
      const x = p.x + Math.sin(k) * 1.2,
        z = p.z + Math.cos(k) * 1.2
      if (!this.open && x > 14 !== p.x > 14) continue
      if (this.playerSystem.spawn({ x, z, weapon: this.started ? 'Pistol' : null })) break
    }
  }

  interaction(p) {
    if (p.hp <= 0 || p.grabbedBy) return
    const down = this.players.find((a) => a.hp <= 0 && distance(a, p) < 1.55)
    if (down) return { ...down, name: '救起同伴', target: down, y: 1 }
    if (!this.rangeTest && distance(p, door) < 2.05)
      return { ...door, name: this.open ? '关门' : '开门', y: 2.65 }
    if (this.started && distance(p, stop) < 2.5)
      return { ...stop, name: '登上 310 路电车', board: true, y: 2 }
    return racks
      .filter((r) => distance(r, p) < 2.12 && !this.players.some((a) => a.weapon === r.name))
      .sort((a, b) => distance(p, a) - distance(p, b))[0]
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
      if (
        this.open &&
        [...this.players, ...this.enemies].some((a) => a.hp > 0 && overlap(a.x, a.z, 0.3, closed))
      )
        return
      this.setDoor(!this.open)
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
    return ray(origin.x, origin.z, target.x - origin.x, target.z - origin.z, 1, this.blocks, 0.044) < 1
  }

  navigation(a, p) {
    let target = p
    const clear = ray(a.x, a.z, p.x - a.x, p.z - a.z, 1, this.blocks, 0.28) >= 1
    if (!clear) {
      // A gunshot can send a whole group to the same remembered cell.
      // Share the flood fill until geometry changes and bound its storage.
      const id = cell(p.x, p.z)
      let path = this.fields.get(id)
      if (!path) {
        if (this.fields.size >= 16) this.fields.delete(this.fields.keys().next().value)
        path = field(p, this.blocked)
        this.fields.set(id, path)
      }
      let idx = cell(a.x, a.z)
      if (!path[idx]) {
        idx = [idx + 1, idx - 1, idx - stride, idx + stride].find((i) => path[i])
      }
      if (!idx) return
      const first = path[idx]
      target = center(first)
      for (let i = first, k = 0; k < 5 && path[i] !== i; k++) {
        i = path[i]
        const n = center(i)
        if (ray(a.x, a.z, n.x - a.x, n.z - a.z, 1, this.blocks, 0.29) < 1) break
        target = n
      }
    }
    return { target, clear }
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

  tick(dt, inputs = []) {
    if (this.end || dt <= 0) return
    this.elapsed += dt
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
