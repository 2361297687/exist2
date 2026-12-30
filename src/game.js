import { beginReload, advanceReload } from './reload.js'
import { Ragdoll } from './ragdoll.js'
import { advanceSaw } from './chainsaw.js'
import { advanceMelee, startSwing } from './melee.js'
import { kick, shotContact, targets } from './targeting.js'
import { behaviours, chase, startAttack, advanceAttack, interrupt } from './infected.js'
import { reaction, transfer, displace, landingTime } from './impact.js'
import { startPose, advanceFeet, playerStep } from './motion.js'
// World coordinates are metres. The camera looks toward +X and -Z.
export const shotRange = 23
export const weapons = {
  SMG: {
    muzzle: 0.79,
    impulse: 0.49,
    capacity: 32,
    delay: 0.085,
    spread: 0.061,
    damage: 37,
    reload: 2.04,
    auto: true,
  },
  Shotgun: {
    muzzle: 1.26,
    impulse: 1.18,
    capacity: 6,
    delay: 0.59,
    spread: 0.17,
    damage: 39,
    reload: 3.08,
    pellets: 9,
  },
  Revolver: {
    muzzle: 0.926,
    impulse: 0.93,
    capacity: 6,
    delay: 0.31,
    spread: 0.009,
    damage: 140,
    reload: 1.32,
  },
  Chainsaw: { impulse: 0.44, capacity: Infinity, delay: 0.115, damage: 42, melee: 1.78 },
  Bat: { impulse: 0.73, capacity: Infinity, delay: 0.56, spread: 0.86, damage: 115, melee: 2.15 },
  Pistol: { muzzle: 0.79, impulse: 0.52, capacity: 15, delay: 0.19, spread: 0.018, damage: 66, reload: 1.48 },
  Rifle: {
    muzzle: 0.926,
    impulse: 0.76,
    capacity: 30,
    delay: 0.115,
    spread: 0.03,
    damage: 62,
    reload: 2.38,
    auto: true,
  },
  'Fire axe': { impulse: 0.91, capacity: Infinity, delay: 0.65, spread: 1.04, damage: 210, melee: 2.4 },
  Carbine: {
    muzzle: 0.926,
    impulse: 1.04,
    capacity: 10,
    delay: 0.32,
    spread: 0.004,
    damage: 174,
    reload: 1.78,
  },
  LMG: {
    muzzle: 0.926,
    impulse: 0.85,
    capacity: 60,
    delay: 0.081,
    spread: 0.064,
    damage: 51,
    reload: 3.84,
    auto: true,
  },
}
export const door = { x: 13.65, z: 4.25 }
// Face the approach on each leg of the route. Start unaware so the
// encounters stay separate until a survivor comes close or makes noise.
const streetEncounters = [
  // x, z, behaviour, facing
  [20.45, 14.2, 'runner', Math.PI], // Waterloo Terrace
  [33.3, 21.4, 'limper', -Math.PI / 2], // Between the patio and streetcar
  [48.45, 18.54, 'runner', -Math.PI / 2], // Along the bike rack
  [61.75, 16.15, 'limper', -Math.PI / 4], // Spadina intersection
  [66.8, 2, 'runner', 0], // Beyond the first parked car
  [65.47, -12.08, 'limper', 0], // Approach to the last stop
]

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

export const distance = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const angleTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z)

function person(x, z) {
  const a = {
    x,
    z,
    hp: 100,
    angle: 1.83,
    hit: 0,
    kick: 0,
    climb: 0,
    drift: 0,
    aimPitch: 0,
    cool: 0,
    weapon: null,
    ammo: 0,
    loading: 0,
    refill: null,
    kills: 0,
    dead: 0,
    invincible: 0,
    grabbedBy: null,
  }
  a.pose = startPose(a)
  return a
}

function overlap(x, z, r, [x0, z0, x1, z1]) {
  return x > x0 - r && x < x1 + r && z > z0 - r && z < z1 + r
}

// Slab intersection for walls, used for both bullets and monster visibility.
function ray(x, z, dx, dz, limit, blocks, r = 0) {
  const ix = 1 / (dx || 1e-10),
    iz = 1 / (dz || 1e-10)
  for (const [x0, z0, x1, z1] of blocks) {
    const a = (x0 - x - r) * ix,
      b = (x1 - x + r) * ix,
      c = (z0 - z - r) * iz,
      d = (z1 - z + r) * iz
    const near = Math.max(0, Math.min(a, b), Math.min(c, d))
    if (near <= Math.min(Math.max(a, b), Math.max(c, d))) limit = Math.min(limit, near)
  }
  return limit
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
    this.random = random
    this.fullGame = fullGame && !rangeTest
    this.rangeTest = rangeTest
    this.holdTargets = rangeTest
    this.players = [person(8.76, 2.56)]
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
      const weapon = Object.hasOwn(weapons, rangeWeapon) ? rangeWeapon : 'Revolver'
      Object.assign(p, {
        x: door.x + 1,
        z: door.z,
        angle: Math.PI / 4,
        weapon,
        ammo: weapons[weapon].capacity,
      })
      p.pose = startPose(p)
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
    this.players.forEach((p) => (p.path = null))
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
      const ally = person(x, z)
      if (this.started) {
        ally.weapon = 'Pistol'
        ally.ammo = 15
      }
      this.players.push(ally)
      break
    }
  }

  interaction(p) {
    if (p.hp <= 0 || p.grabbedBy) return
    const down = this.players.find((a) => a.hp <= 0 && distance(a, p) < 1.55)
    if (down) return { ...down, name: 'Revive', target: down, y: 1 }
    if (!this.rangeTest && distance(p, door) < 2.05 && (p.weapon || this.started))
      return { ...door, name: this.open ? 'Close door' : 'Open door', y: 2.65 }
    if (this.started && distance(p, stop) < 2.5) return { ...stop, name: 'Board 310', y: 2 }
    return racks
      .filter((r) => distance(r, p) < 2.12 && !this.players.some((a) => a.weapon === r.name))
      .sort((a, b) => distance(p, a) - distance(p, b))[0]
  }

  use(p) {
    const item = this.interaction(p)
    if (!item) return
    if (item.target) {
      item.target.hp = 55
      item.target.invincible = 2
      item.target.dead = 0
    } else if (item.name === 'Board 310') {
      this.end = 'escaped'
    } else if (weapons[item.name]) {
      p.swing = p.saw = null
      p.reverse = false
      p.chain = p.tuck = p.guard = 0
      p.equip = 0.24
      p.weapon = item.name
      p.climb = p.drift = 0
      p.ammo = weapons[p.weapon].capacity
      p.loading = 0
      p.refill = null
      p.cool = 0.17
      this.events.push({ type: 'equip' })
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
          for (const [variant, [x, z, name, facing]] of streetEncounters.entries()) {
            const style = behaviours.findIndex((b) => b.name === name)
            this.spawn(x, z, false, style, variant, facing)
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
    const a = person(x, z)
    a.monster = true
    a.angle = facing ?? this.random() * TAU
    a.pose = startPose(a)
    a.variant = variant ?? Math.floor(this.random() * 6)
    a.style = behaviours[style]
    a.pace = a.style.speed * (0.91 + this.random() * 0.18)
    a.hand = a.variant % 2 ? -1 : 1
    a.clock = this.spawnCount++ * 1.37
    a.roar = 0
    a.rush = 0
    a.runBlend = 0
    a.grasp = 0
    a.alert = alert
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
    if (a.hp > 0) {
      advanceFeet(a, a.x - x, a.z - z, dt)
      // Several simulation steps can run before the renderer recaptures the pose.
      if (a.rig && (x !== a.x || z !== a.z)) {
        for (const key in a.rig) {
          a.rig[key].x += a.x - x
          a.rig[key].z += a.z - z
        }
      }
    }
  }

  obstructed(origin, target) {
    return ray(origin.x, origin.z, target.x - origin.x, target.z - origin.z, 1, this.blocks, 0.044) < 1
  }

  shoot(p, w, sight) {
    if (p.loading || (!w.melee && p.ammo <= 0)) return
    if (p.weapon === 'Chainsaw') return advanceSaw(this, p, w, true, 0)
    if (w.melee) return startSwing(p, w)
    p.cool = w.delay
    p.ammo--
    p.kick = 1
    const pitch = sight?.slope ?? (sight ? 0 : p.climb * 0.92)
    this.events.push({ type: 'shot', x: p.x, z: p.z, angle: p.angle, weapon: p.weapon, slope: pitch })
    const hits = new Map()
    for (let i = 0; i < (w.pellets || 1); i++) {
      const spread = sight?.focus && !w.pellets ? w.spread * (0.22 + 9 * p.climb) : w.spread
      const angle = p.angle + (sight ? 0 : p.drift * 0.68) + spread * (this.random() * 2 - 1)
      const slope = pitch + (w.pellets ? spread * 0.69 * (this.random() * 2 - 1) : 0)
      const dx = Math.sin(angle),
        dz = Math.cos(angle)
      let reach = ray(p.x, p.z, dx, dz, shotRange, this.blocks)
      let victim, contact
      for (const a of this.enemies) {
        const rig = targets(a)
        if (a.hp <= 0 && !rig) continue
        const x = a.x - p.x,
          z = a.z - p.z
        const depth = x * dx + z * dz
        if (Math.hypot(x, z) < 10) a.alert = true
        if (rig) {
          if (depth < -1 || depth > reach + 1.3 || Math.abs(dz * x - dx * z) > 1.35) continue
          const hit = shotContact(a, p, dx, dz, slope, sight?.focus)
          if (!hit || hit.depth >= reach) continue
          contact = hit
          reach = hit.depth
          victim = a
        } else if (depth > 0 && depth < reach && Math.abs(dz * x - dx * z) < 0.43) {
          // Distant, culled enemies have no rendered skeleton.
          const y = 1.38 + slope * depth
          if (y < 0 || y > 1.8) continue
          reach = depth
          victim = a
          contact = null
        }
      }
      this.events.push({
        type: 'trail',
        x: p.x,
        z: p.z,
        dx,
        dz,
        slope,
        reach,
        wall: !victim && reach < shotRange,
      })
      if (victim) {
        const offset = (victim.x - p.x) * dz - (victim.z - p.z) * dx
        const previous = hits.get(victim)
        // Select the most central strike for the pose and aggregate the
        // pellet count so each victim gets one reaction per shell.
        if (!previous || Math.abs(angle - p.angle) < Math.abs(previous.angle - p.angle))
          hits.set(victim, { angle, offset, reach, contact, count: (previous?.count ?? 0) + 1 })
        else previous.count++
      }
    }
    for (const [a, h] of hits) {
      const damaging = a.hp > 0 ? Math.min(h.count, Math.ceil(a.hp / w.damage)) : 0
      this.damage(
        a,
        w.damage * damaging,
        p,
        h.angle,
        h.offset,
        h.reach,
        h.contact,
        h.count / (w.pellets || 1),
      )
    }
    kick(p, w)
  }

  damage(a, amount, p, angle = angleTo(p, a), offset = 0, depth = distance(p, a), contact = null, share = 1) {
    const followup = a.hp <= 0
    const weapon = weapons[p.weapon]
    if (followup && (!a.ragdoll?.falling || weapon?.melee)) return
    if (!followup) a.hp -= amount
    // The shot starts at the same muzzle as the flash. Project it onto
    // the individual pellet ray and clamp hits inside the barrel to zero.
    const slope = contact?.slope ?? 0
    const range =
      weapon?.muzzle == null
        ? null
        : Math.max(0, depth - weapon.muzzle * Math.cos(angle - p.angle)) * Math.hypot(1, slope)
    const hit = reaction(
      a,
      weapon?.impulse ?? 0.74,
      range,
      angle,
      offset,
      (x, z, dir, limit) => ray(x, z, Math.sin(dir), Math.cos(dir), limit, this.blocks, 0.29),
      slope,
      share,
    )
    hit.part = contact?.part ?? 'chest'
    hit.limb = contact?.side ?? 0
    hit.point = contact?.point ?? { x: a.x, y: 1.19, z: a.z }
    hit.slope = slope
    if (followup) {
      a.ragdoll.strike(hit)
      this.events.push({
        type: 'blood',
        point: hit.point,
        x: hit.point.x,
        z: hit.point.z,
        angle,
        kill: false,
        followup: true,
      })
      return
    }
    transfer(a, hit)
    a.impact = hit
    a.hit = 0.205
    a.alert = true
    a.fall = angle
    if (hit.lethal) {
      hit.walls = this.blocks.filter(
        ([x0, z0, x1, z1]) => x0 < a.x + 9 && x1 > a.x - 9 && z0 < a.z + 9 && z1 > a.z - 9,
      )
      if (a.rig) a.ragdoll = new Ragdoll(a.rig, hit)
    }
    interrupt(a)
    if (a.hp <= 0) p.kills++
    else a.cool = Math.max(a.cool, 0.31)
    this.events.push({
      type: 'blood',
      point: hit.point,
      x: a.x,
      z: a.z,
      angle: a.fall,
      kill: a.hp <= 0,
      travel: a.impact.travel,
      skid: hit.lethal && !!a.ragdoll,
      deflect: a.impact.deflect,
    })
  }

  player(p, input, dt) {
    if (p.tackleHit) {
      p.tackleHit.time += dt
      if (p.hit <= dt || p.hp <= 0) p.tackleHit = null
    }
    if (p.hp <= 0) {
      p.swing = p.saw = p.drive = null
      p.dead += dt
      return
    }
    p.clock = this.elapsed
    if (input.use) this.use(p)
    p.cool = Math.max(0, p.cool - dt)
    p.hit = Math.max(0, p.hit - dt)
    p.invincible = Math.max(0, p.invincible - dt)
    p.kick = Math.max(0, p.kick - dt * 6)
    const recovery = Math.exp(-dt * 5.7)
    p.climb *= recovery
    p.drift *= recovery
    const dx = input.dx || 0,
      dz = input.dz || 0
    if (input.angle != null) p.angle = input.angle
    else if (dx || dz) p.angle = Math.atan2(dx, dz)
    p.aimPitch += (Math.atan(input.sight?.slope ?? 0) - p.aimPitch) * (1 - Math.exp(-dt * 23))
    const drive = playerStep(p, dx, dz, input.run, dt)
    const x = p.x,
      z = p.z
    this.move(p, drive.x * dt, drive.z * dt, dt)
    if (p.x === x) drive.x = 0
    if (p.z === z) drive.z = 0
    const w = weapons[p.weapon]
    if (!w) return
    if (p.weapon === 'Chainsaw') return advanceSaw(this, p, w, !!(input.pressed || input.fire), dt)
    if (w.melee) return advanceMelee(this, p, w, input.pressed, dt)
    if (p.loading > 0) {
      advanceReload(p, w, dt, this.events)
    } else if ((input.reload || (!p.ammo && !p.cool)) && p.ammo < w.capacity) {
      beginReload(p, w, this.events)
    } else if (!p.cool && p.ammo > 0 && (input.pressed || (input.fire && w.auto)))
      this.shoot(p, w, input.sight)
  }

  attack(a, dt) {
    advanceAttack(
      a,
      dt,
      this,
      (from, to) => ray(from.x, from.z, to.x - from.x, to.z - from.z, 1, this.blocks, 0.08) >= 1,
    )
  }

  pursue(a, alive, dt) {
    if (a.hp <= 0) {
      a.dead += dt
      if (a.ragdoll) {
        const rag = a.ragdoll
        const landed = rag.landed
        rag.advance(a.dead)
        const left = rag.points['hip-1'],
          right = rag.points.hip1
        a.x = (left.x + right.x) * 0.5
        a.z = (left.z + right.z) * 0.5
        if (!landed && rag.landed) {
          this.events.push({
            type: 'skid',
            x: a.x,
            z: a.z,
            angle: a.impact.angle,
            waist: rag.targets.waist,
          })
          if (alive.some((p) => distance(a, p) < 10))
            this.events.push({ type: 'land', strength: a.impact.strength })
        }
        return
      }
      const ground = a.impact?.duration * landingTime
      if (a.dead - dt < ground && a.dead >= ground && alive.some((p) => distance(a, p) < 10))
        this.events.push({ type: 'land', strength: a.impact.strength })
      displace(a, dt, (x, z) => this.move(a, x, z, dt))
      return
    }
    a.clock += dt
    if (a.action) return this.attack(a, dt)
    const p = alive.reduce((u, v) => (distance(a, u) < distance(a, v) ? u : v))
    const d = distance(a, p)
    if (a.impact && a.impact.time < a.impact.duration) {
      if (a.interrupted) {
        a.interrupted.weight = Math.max(0, a.interrupted.weight - dt / a.impact.duration)
        if (!a.interrupted.weight) a.interrupted = null
      }
      a.hit = Math.max(0, a.hit - dt)
      displace(a, dt, (x, z) => this.move(a, x, z, dt))
      return
    }
    a.impact = null
    a.interrupted = null
    if (this.holdTargets || d > 32) return
    a.cool = Math.max(0, a.cool - dt)
    a.hit = Math.max(0, a.hit - dt)
    a.kick = Math.max(0, a.kick - dt * 3)
    if (!a.alert && (d > 8 || ray(a.x, a.z, p.x - a.x, p.z - a.z, 1, this.blocks) < 1)) return
    a.alert = true
    let target = p
    const clear = ray(a.x, a.z, p.x - a.x, p.z - a.z, 1, this.blocks, 0.28) >= 1
    if (!clear) {
      if (!p.path || p.pathAt <= this.elapsed) {
        p.path = field(p, this.blocked)
        p.pathAt = this.elapsed + 0.28
      }
      let idx = cell(a.x, a.z)
      if (!p.path[idx]) {
        idx = [idx + 1, idx - 1, idx - stride, idx + stride].find((i) => p.path[i])
      }
      if (!idx) return
      const first = p.path[idx]
      target = center(first)
      for (let i = first, k = 0; k < 5 && p.path[i] !== i; k++) {
        i = p.path[i]
        const n = center(i)
        if (ray(a.x, a.z, n.x - a.x, n.z - a.z, 1, this.blocks, 0.29) < 1) break
        target = n
      }
    }
    a.angle = angleTo(a, target)
    startAttack(a, p, d, clear)
    if (a.action) return this.attack(a, dt)
    let { dx, dz } = chase(a, d, clear, dt, this.events)
    for (const b of this.enemies) {
      if (a === b || b.hp <= 0) continue
      const gap = distance(a, b)
      if (gap < 0.76) {
        const push = ((0.76 - gap) * 4) / (gap || 1)
        dx += (a.x - b.x) * push
        dz += (a.z - b.z) * push
      }
    }
    this.move(a, dt * dx, dt * dz, dt)
  }

  tick(dt, inputs = []) {
    if (this.end || dt <= 0) return
    this.elapsed += dt
    this.players.forEach((p, i) => this.player(p, inputs[i] || {}, dt))
    if (!this.started || this.end) return
    if (!this.rangeTest) this.time = Math.max(0, this.time - dt)
    if (!this.time) {
      this.end = 'missed'
      return
    }
    const alive = this.players.filter((p) => p.hp > 0)
    for (const a of this.enemies) if (alive.length) this.pursue(a, alive, dt)
    if (this.players.every((p) => p.hp <= 0)) this.end = 'fallen'
    this.enemies = this.enemies.filter((a) => a.dead < 30)
    if (!this.fullGame) return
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
