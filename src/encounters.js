import { weapons } from './modules/weapon/registry.js'
// Level placement and wave policy are separate from the simulation.
import { behaviours } from './modules/zombie/registry.js'
import { distance, angleTo } from './spatial.js'
const TAU = 2 * Math.PI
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

export class Encounters {
  nextWave = 6
  constructor(system, door) {
    this.system = system
    this.door = door
  }
  range(weapon) {
    const { door } = this

    const p = this.system.players[0]
    // Separate the four lines of fire and leave room to slide past
    // each target without hitting furniture or the far wall.
    const lanes = [
      [weapons[weapon]?.action === 'saw' ? 1.18 : 2, 8],
      [6, -14],
      [12, 48],
      [18, 60],
    ]
    for (const [variant, [meters, degrees]] of lanes.entries()) {
      const dir = (degrees * Math.PI) / 180
      const x = p.x + meters * Math.cos(dir),
        z = p.z + meters * Math.sin(dir)
      const a = this.system.spawn('biter', { x, z, alert: true, variant, facing: angleTo({ x, z }, p) })
      if (a) a.skin = behaviours[variant].id
    }
  }
  start(fullGame) {
    const { door } = this
    if (!fullGame) {
      for (const [style, { name }] of behaviours.entries()) {
        if (!streetEncounters[name]) continue
        const { approach, positions } = streetEncounters[name]
        for (const [i, [x, z]] of positions.entries()) {
          const a = this.system.spawn(style, {
            x,
            z,
            variant: (style + i) % behaviours.length,
            facing: angleTo({ x, z }, approach),
          })
          if (a) a.encounter = approach
        }
      }
      return
    }
    for (const [index, style] of behaviours.entries()) {
      if (!entrance[style.name]) continue
      const [x, z, variant] = entrance[style.name]
      this.system.spawn(index, { x, z, alert: true, variant, facing: angleTo({ x, z }, door) })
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
      this.system.spawn(undefined, { x, z })
  }
  waves(dt, alive, elapsed) {
    this.nextWave -= dt
    if (this.nextWave <= 0 && alive.length) {
      this.nextWave = Math.max(3.5, 7 - elapsed * 0.009)
      for (const p of alive) {
        if (p.x < 14 || this.system.enemies.length > 50) continue
        for (let i = 0; i < 18; i++) {
          const angle = this.system.random() * TAU,
            x = p.x + Math.sin(angle) * 13,
            z = p.z + Math.cos(angle) * 13
          if (
            x > 14 &&
            x < 71 &&
            z > -23 &&
            z < 30 &&
            !this.system.solid(x, z, 0.33) &&
            alive.every((a) => distance(a, { x, z }) > 11)
          ) {
            this.system.spawn(undefined, { x, z, alert: true })
            break
          }
        }
      }
    }
  }
}
