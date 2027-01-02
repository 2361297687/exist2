// World coordinates are metres. The camera looks toward +X and -Z.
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

export const entry = { x: 8.76, z: 2.56 }
export const rangeEntry = { x: door.x + 1, z: door.z, angle: Math.PI / 4 }

export const layout = {
  chunkSize: 7,
  entry,
  rangeEntry,
  door,
  stop,
  pickups: racks,
  barrier: 'safehouse',
  sameSide: (x, other) => x > 14 === other > 14,
  district: ({ x, z }) =>
    x < 14 ? '安全屋' : x >= 60 ? '士巴丹拿大道' : z < 17 && x < 25 ? '滑铁卢巷' : '国王西街',
  waypoint({ x, z }) {
    if (x < 14) return { x: 14, z: 4.25 }
    if (z < 17.9 && x < 25) return { x: 22, z: 19 }
    if (x < 42 && z > 20.4) return { x: 43.9, z: 21.6 }
    if (x < 51 && z > 20.35) return { x: 43.9, z: 18.8 }
    return x < 60 ? { x: 63, z: 18.9 } : stop
  },
}

export const level = {
  blocks: walls,
  barriers: [{ id: layout.barrier, bounds: closed }],
  grid: {
    columns: 154,
    rows: 124,
    originX: 0,
    originZ: -28,
    cellSize: 0.5,
    bounds: [0.5, -24, 71.5, 31],
    clearance: 0.31,
  },
}
