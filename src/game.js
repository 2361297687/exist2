import { settings } from './characters/zombies/settings.js'
import { CrowdGrid, simulate } from './characters/zombies/crowd.js'
import { movementSettings } from './characters/configs/movement.js'
import { CharacterController } from './characters/characterController.js'
import { PoseSampler } from './characters/animation/poseSampler.js'
import { person, infected } from './characters/characterState.js'
import { behaviours } from './characters/combat/infected.js'
import { weapons } from './characters/configs/weapons.js'
import { distance, angleTo, ray } from './spatial.js'
export { weapons, distance }
// World coordinates are metres. The camera looks toward +X and -Z.
export const shotRange = Math.max(...Object.values(weapons).map((w) => w.range || 0))
export const door = { x: 13.65, z: 4.25 }
// One group per stretch of the route. Face the approach and leave the
// doorway quiet until the player reaches the first bend or fires nearby.
const streetEncounters = {
  shambler: {
    approach: { x: 18.5, z: 9 },
    positions: [
      [20.45, 14.2],
      [16.7, 15.9],
      [23.3, 16.3],
      [19, 18.4],
      [22.1, 19.7],
    ],
  },
  limper: {
    approach: { x: 27, z: 21.5 },
    positions: [
      [29.8, 20.5],
      [32.2, 22.3],
      [33.6, 19.6],
      [36, 21.5],
      [37.6, 18.8],
    ],
  },
  runner: {
    approach: { x: 41.5, z: 21.5 },
    positions: [
      [44, 21.8],
      [45.4, 17.5],
      [47.2, 21.7],
      [48.7, 18.2],
      [50.9, 21.6],
    ],
  },
  brute: {
    approach: { x: 55, z: 19.2 },
    positions: [
      [58, 16],
      [60, 21.2],
      [61.7, 17],
      [64.5, 20.3],
      [65.8, 14.5],
    ],
  },
  stalker: {
    approach: { x: 65.8, z: 10 },
    positions: [
      [67.6, 6.6],
      [61.7, 5.2],
      [66.1, 3.5],
      [63.4, 0.8],
      [69.2, 2.4],
    ],
  },
  weaver: {
    approach: { x: 65.8, z: -5 },
    positions: [
      [65.6, -8.8],
      [62.4, -10.3],
      [69.2, -12.1],
      [66.3, -14.2],
      [62.5, -17.6],
    ],
  },
}

// Original crowd for the optional full game.
const entrance = {
  shambler: [15.48, 4.78, 0],
  runner: [18.38, 4.11, 1],
  limper: [16.05, 2.22, 2],
  stalker: [17.93, 6.36, 3],
  brute: [16.89, 3.23, 4],
  weaver: [16.08, 6.25, 5],
}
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
const TAU = 2 * Math.PI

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
    this.movement = movementSettings(options.movement)
    this.controllers = new WeakMap()
    this.poses = options.library ? new PoseSampler(options.library) : null
    this.cover = options.cover
    this.random = random
    this.enemyHealth = options.enemyHealth ?? 500
    this.zombieSettings = settings(options.zombies, options.enemyHealth)
    this.grid = new CrowdGrid()
    this.fullGame = fullGame && !rangeTest
    this.rangeTest = rangeTest
    this.holdTargets = rangeTest
    this.brokenGlass = new WeakMap()
    const weapon = Object.hasOwn(weapons, rangeWeapon) ? rangeWeapon : 'Revolver'
    this.players = [rangeTest ? person(door.x + 1, door.z, Math.PI / 4, weapon) : person(8.76, 2.56)]
    this.character(this.players[0])
    this.enemies = []
    this.events = []
    this.time = 900
    this.elapsed = 0
    this.nextWave = 6
    this.spawnCount = 0
    this.started = rangeTest
    this.end = ''
    this.setDoor(rangeTest)
    if (rangeTest) {
      const p = this.players[0]
      // Separate the four lines of fire and leave room to slide past
      // each target without hitting furniture or the far wall.
      const lanes = [
        [weapon === 'Chainsaw' ? 1.18 : 2, 8],
        [6, -14],
        [12, 48],
        [18, 60],
      ]
      for (const [variant, [meters, degrees]] of lanes.entries()) {
        const dir = (degrees * Math.PI) / 180
        const x = p.x + meters * Math.cos(dir),
          z = p.z + meters * Math.sin(dir)
        this.spawn(x, z, true, 0, variant, angleTo({ x, z }, p))
      }
    }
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
      if (this.solid(x, z) || (!this.open && x > 14 !== p.x > 14)) continue
      const ally = person(x, z, undefined, this.started ? 'Pistol' : null)
      this.players.push(ally)
      this.character(ally)
      break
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
        if (!this.fullGame) {
          for (const [style, { name }] of behaviours.entries()) {
            const { approach, positions } = streetEncounters[name]
            for (const [i, [x, z]] of positions.entries()) {
              const a = this.spawn(x, z, false, style, (style + i) % 6, angleTo({ x, z }, approach))
              if (a) a.encounter = approach
            }
          }
          return
        }
        for (const [index, style] of behaviours.entries()) {
          const [x, z, variant] = entrance[style.name]
          this.spawn(x, z, true, index, variant, angleTo({ x, z }, door))
        }
        for (const [x, z] of [
          [20.7, 8.7],
          [24.8, 15.5],
          [26, 18.9],
          [31, 19.3],
          [37, 20],
          [38, 18.4],
          [43, 19],
          [43.9, 15],
          [47, 18],
          [48, 22],
          [51.8, 17],
          [54, 19],
          [55.5, 21],
          [53, 26.5],
          [59, 17],
          [60, 20.5],
          [62, 14],
          [67, 14],
          [63, 9],
          [66, 8],
          [66, 2],
          [62, 1],
          [68, -4],
          [65, -7],
          [62, -9],
          [65, -15],
          [70, -19],
        ])
          this.spawn(x, z)
      }
    }
  }

  spawn(x, z, alert = false, style = this.spawnCount % behaviours.length, variant, facing) {
    if (this.solid(x, z, 0.32)) return
    const a = infected(x, z, alert, style, variant, facing, this.random, this.enemyHealth, this.spawnCount++)
    a.tuning = this.zombieSettings[a.style.id]
    a.hp = a.tuning.health
    this.character(a).syncPose()
    this.enemies.push(a)
    return a
  }

  move(a, dx, dz, dt) {
    const x = a.x,
      z = a.z
    if (!a.monster && this.players.length === 2) {
      const partner = this.players.find((p) => p !== a)
      const gap = distance(a, partner)
      // Keep the shared camera close enough to aim, even when one partner is down.
      if (gap > 13 && distance({ x: x + dx, z: z + dz }, partner) > gap) {
        dx = 0
        dz = 0
      }
    }
    if (!this.solid(x + dx, z)) a.x += dx
    if (!this.solid(a.x, z + dz)) a.z += dz
    this.character(a).moved(a.x - x, a.z - z, dt)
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
    if (!this.controllers.has(a)) this.controllers.set(a, new CharacterController(this, a))
    return this.controllers.get(a)
  }

  player(p, input, dt) {
    this.character(p).updatePlayer(input, dt)
  }
  shoot(p, w, sight) {
    this.character(p).shoot(w, sight)
  }
  damage(a, ...args) {
    this.character(a).takeDamage(...args)
  }
  pursue(a, alive, dt) {
    this.character(a).updateInfected(alive, dt)
  }

  tick(dt, inputs = []) {
    if (this.end || dt <= 0) return
    this.elapsed += dt
    this.players.forEach((p, i) => this.player(p, inputs[i] || {}, dt))
    if (this.end || (!this.started && !this.enemies.some((a) => a.test))) return
    if (this.started && !this.rangeTest) this.time = Math.max(0, this.time - dt)
    if (!this.time) {
      this.end = 'missed'
      return
    }
    const alive = this.players.filter((p) => p.hp > 0)
    simulate(this, alive, dt)
    if (this.players.every((p) => p.hp <= 0)) this.end = 'fallen'
    this.enemies = this.enemies.filter((a) => a.dead < 30)
    if (!this.started || !this.fullGame) return
    this.nextWave -= dt
    if (this.nextWave <= 0 && alive.length) {
      this.nextWave = Math.max(3.5, 7 - this.elapsed * 0.009)
      for (const p of alive) {
        if (p.x < 14 || this.enemies.length > 50) continue
        for (let i = 0; i < 18; i++) {
          const angle = this.random() * TAU,
            x = p.x + Math.sin(angle) * 13,
            z = p.z + Math.cos(angle) * 13
          if (
            x > 14 &&
            x < 71 &&
            z > -23 &&
            z < 30 &&
            !this.solid(x, z, 0.33) &&
            alive.every((a) => distance(a, { x, z }) > 11)
          ) {
            this.spawn(x, z, true)
            break
          }
        }
      }
    }
  }
}
