import {
  box,
  group,
  cyl,
  rod,
  loft,
  glow,
  flat,
  oval,
  ring,
  PI,
  decal,
  cloud,
  canvasMap,
  panel,
} from './art.js'
import { finish } from './surfaces.js'
import * as T from 'three'

const windowGlass = finish('glass', 0x0e1018),
  tire = finish('rubber', 0x131217)
const rim = finish('steel', 0x666d75),
  silver = finish('chrome', 0xa09e98),
  trim = finish('rubber', 0x201f24)
const grille = finish('steel', 0x242631),
  steel = finish('steel', 0x40434c)
const pearl = finish('enamel', 0x9e9fa4),
  red = finish('enamel', 0x531021)
const amber = flat(0xffb043),
  redLamp = flat(0xeb3022),
  light = flat(0xffeab5)
const clearcoat = { power: 0.31, sides: 36 }

function wheel(g, x, z, s) {
  const w = group(g, x, 0.344, z * s)
  const disk = (c, r, h, d) => {
    cyl(w, c, 0, 0, d * s, r, h).rotation.x = PI / 2
  }
  disk(tire, 0.354, 0.201, 0)
  ring(w, tire, 0, 0, s * 0.066, 0.293, 0.055)
  disk(grille, 0.237, 0.032, 0.098)
  ring(w, rim, 0, 0, s * 0.12, 0.209, 0.018)
  disk(silver, 0.074, 0.026, 0.118)
  for (let i = 0; i < 5; i++) {
    const t = i * PI * 0.4
    box(w, rim, 0.122 * Math.cos(t), 0.122 * Math.sin(t), s * 0.121, 0.169, 0.052, 0.019).rotation.z = t
  }
}

export function car(parent, x, z, angle, index, parked = false) {
  const g = group(parent, x, 0, z)
  g.rotation.y = angle
  const paint = finish('enamel', [0x32101d, 0x292833, 0x433c36, 0x212c2e, 0x363947][index])
  const inverted = index === 1 && !parked
  if (inverted) {
    g.rotation.x = PI
    g.position.y = 1.465
  }
  // Sills, shoulder crease and tapered hood of the sedan.
  loft(
    g,
    paint,
    [
      [0.22, 1.89, 0.763],
      [0.27, 2.04, 0.864],
      [0.379, 2.08, 0.892],
      [0.55, 2.09, 0.927],
      [0.691, 2.068, 0.929],
      [0.766, 2, 0.918],
      [0.829, 1.714, 0.87, 0, 0.185],
      [0.858, 1.375, 0.828, 0, 0.27],
    ],
    clearcoat,
  ).userData.cover = 'car'
  box(g, tire, 0, 0.237, 0, 3.64, 0.14, 1.39)
  if (!parked) {
    // Bonnet shut lines and wipers resting just above the cowl.
    for (const s of [-1, 1]) {
      rod(g, trim, [-1.951, 0.786, s * 0.64], [-1.14, 0.853, s * 0.676], 0.008)
      rod(g, trim, [-1.135, 0.868, s * 0.362], [-1.069, 0.936, s * 0.32 - 0.147], 0.013)
      rod(g, trim, [-1.069, 0.944, s * 0.327 - 0.361], [-1.064, 0.943, s * 0.327 + 0.055], 0.014)
    }
    for (let i = 0; i < 4; i++) box(g, rim, -2.112, 0.574 + i * 0.029, 0, 0.009, 0.01, 0.615)
  }
  loft(
    g,
    windowGlass,
    [
      [0.819, 1.34, 0.845, 0, 0.214],
      [0.86, 1.311, 0.841, 0, 0.216],
      [1.302, 0.876, 0.723, 0, 0.247],
      [1.357, 0.806, 0.697, 0, 0.254],
    ],
    clearcoat,
  )
  loft(
    g,
    paint,
    [
      [1.307, 0.906, 0.739, 0, 0.258],
      [1.365, 0.804, 0.732, 0, 0.25],
      [1.41, 0.63, 0.58, 0, 0.244],
      [1.437, 0.37, 0.35, 0, 0.247],
    ],
    clearcoat,
  )
  for (const s of [-1, 1]) {
    for (const u of [-1.34, 1.32]) {
      wheel(g, u, 0.862, s)
      // Dark wheel arches with a wet painted lip.
      for (let k = 0; k < 8; k++) {
        const arc = (t) => [
          u + 0.382 * Math.cos((t * PI) / 8),
          0.325 + 0.389 * Math.sin((t * PI) / 8),
          0.928 * s,
        ]
        rod(g, trim, arc(k), arc(k + 1), 0.025)
      }
    }
    for (const [u, v] of [
      [-1.01, -0.565],
      [0.267, 0.278],
      [1.422, 1.045],
    ]) {
      rod(g, paint, [u, 0.832, s * 0.788], [v, 1.345, s * 0.699], 0.044)
    }
    if (!parked) {
      box(g, trim, -0.934, 0.608, 0.932 * s, 0.009, 0.4, 0.016)
      box(g, trim, 0.991, 0.618, 0.932 * s, 0.009, 0.387, 0.016)
      rod(g, rim, [-1.107, 0.398, 0.93 * s], [1.12, 0.398, 0.93 * s], 0.006)
    }
    rod(g, steel, [-1.096, 0.849, 0.829 * s], [1.453, 0.849, 0.829 * s], 0.014)
    box(g, trim, 0, 0.424, 0.928 * s, 3.56, 0.045, 0.025)
    box(g, trim, 0.225, 0.61, 0.93 * s, 0.012, 0.446, 0.012)
    for (const u of [0.021, 0.93]) box(g, rim, u, 0.747, 0.932 * s, 0.14, 0.031, 0.03)
    oval(g, paint, -0.828, 0.91, s * 0.941, 0.097, 0.061, 0.115)
    box(g, trim, s * 2.05, 0.439, 0, 0.078, 0.144, 1.555, 0.037)
    box(g, grille, s * 2.087, 0.61, 0, 0.041, 0.159, 0.751)
    box(g, pearl, s * 2.117, 0.475, 0, 0.009, 0.117, 0.317)
    for (const u of [-1, 1]) {
      const on = index === 0 && !parked
      box(g, trim, u * 2.012, 0.621, 0.58 * s, 0.095, 0.185, 0.425, 0.043)
      box(g, on ? amber : u < 0 ? pearl : redLamp, u * 2.057, 0.628, 0.58 * s, 0.064, 0.117, 0.306, 0.029)
      if (on) {
        glow(g, u * 2.117, 0.64, 0.603 * s, 1.69, 1.51, 0xff5816, 1.29)
        glow(g, u * 2.131, 0.64, 0.603 * s, 0.781, 0.692, 0xff992d, 1.13)
        glow(g, u * 2.16, 0.653, 0.612 * s, 0.37, 0.343, 0xffc658, 1.34)
      }
    }
  }
  if (inverted) {
    box(g, grille, 0, 0.127, 0, 3.92, 0.205, 1.21, 0.043)
    for (const u of [-1.34, 1.32]) rod(g, steel, [u, 0.093, -0.81], [u, 0.093, 0.81], 0.069)
    rod(g, rim, [-1.47, 0, 0.4], [2, 0, 0.4], 0.04)
    for (const s of [-1, 1]) {
      box(g, tire, 0, 0.011, s * 0.54, 2.221, 0.099, 0.067)
      rod(g, steel, [-1.4, 0.056, s * 0.45], [-0.847, -0.021, s * 0.147], 0.063)
      box(g, steel, 0, 0.003, s * 0.166, 1.414, 0.064, 0.276, 0.024)
    }
    for (let i = 0; i < 7; i++) box(g, grille, -0.653 + i * 0.209, -0.037, 0, 0.041, 0.042, 1.017)
    rod(g, steel, [-0.24, -0.086, 0], [1.33, -0.063, 0], 0.083)
  }
  decal(parent, cloud, 0x050309, x, 0.013, z, 6.7, 3.59, 0.92).rotation.set(-PI / 2, 0, angle)
}

function tramCab(g, x, rot, route, sign) {
  const cab = group(g, x, 0, 0)
  cab.rotation.y = rot
  // Bow built in horizontal bands, tangent to the straight passenger saloon.
  const profile = { sides: 48, power: 0.72 }
  loft(
    cab,
    pearl,
    [
      [0.196, 0.98, 1.04],
      [0.26, 1.034, 1.164],
      [0.405, 1.076, 1.251],
      [0.634, 1.067, 1.295],
    ],
    profile,
  )
  loft(
    cab,
    red,
    [
      [0.484, 1.092, 1.275],
      [0.782, 1.105, 1.298],
    ],
    profile,
  )
  loft(
    cab,
    windowGlass,
    [
      [0.667, 1.114, 1.293],
      [1.35, 1.115, 1.302],
      [2.14, 1.001, 1.295],
      [2.49, 0.89, 1.28],
    ],
    profile,
  )
  loft(
    cab,
    red,
    [
      [2.364, 0.941, 1.283],
      [2.723, 0.829, 1.29],
      [3.096, 0.665, 1.245],
      [3.274, 0.48, 1.057],
      [3.315, 0.37, 0.84],
    ],
    profile,
  )
  const banner = sign(cab, -1.007, 2.175, 0, 1.62, 0.205, route, '#0d0b0b', '#ffcf87')
  banner.rotation.y = -PI / 2
  banner.rotation.z = 0
  banner.rotation.x = -0.13
  for (const s of [-1, 1]) {
    rod(cab, grille, [-1.097, 0.815, s * 0.25], [-0.995, 1.982, s * 0.48], 0.013)
    box(cab, light, -1.017, 0.587, s * 0.66, 0.08, 0.052, 0.146)
    oval(cab, light, -0.664, 2.392, 0.954 * s, 0.042, 0.038, 0.039)
    box(cab, trim, 0.35, 1.66, s * 1.283, 0.048, 1.42, 0.018)
  }
}
function condenser(g, x, flip) {
  const unit = group(g, x, 3.247, 0)
  if (flip) unit.rotation.y = PI
  box(unit, trim, 0, 0.056, 0, 4.33, 0.126, 1.934, 0.055)
  box(unit, steel, 0, 0.131, 0, 4.188, 0.075, 1.842, 0.031)
  box(unit, grille, 0.656, 0.184, 0, 2.68, 0.076, 1.68, 0.035)
  for (const z of [-0.415, 0.415]) {
    cyl(unit, tire, -1.363, 0.197, z, 0.353, 0.063)
    ring(unit, rim, -1.363, 0.232, z, 0.337, 0.014).rotation.x = PI / 2
    for (let k = 0; k < 9; k++) {
      const t = (k * PI * 2) / 9
      box(
        unit,
        steel,
        -1.363 + 0.176 * Math.cos(t),
        0.236,
        z + 0.176 * Math.sin(t),
        0.291,
        0.016,
        0.073,
      ).rotation.y = -t + 0.29
    }
    cyl(unit, grille, -1.363, 0.241, z, 0.08, 0.044)
    for (let k = 0; k < 16; k++) box(unit, steel, 1.728 - k * 0.116, 0.227, z, 0.052, 0.016, 0.735)
    box(unit, rim, 0.023, 0.251, z * 2.116, 3.98, 0.026, 0.033)
  }
}
export function streetcar(parent, x, z, angle, length, sign) {
  const g = group(parent, x, 0, z)
  g.rotation.y = angle
  const route = length > 15 ? '504 KING TO DUNDAS WEST' : '310  SPADINA'
  const sections = length > 15 ? 4 : 1
  const size = (length - 2.2) / sections
  for (let i = 0; i < sections; i++) {
    const body = group(g, 1.1 + (i + 0.5) * size, 0, 0)
    decal(body, cloud, 0x030409, 0, 0.012, 0, size * 2.04, 5.6, 0.96)
    box(body, trim, 0, 0.337, 0, size, 0.557, 2.425, 0.107)
    box(body, pearl, 0, 1.274, 0, size - 0.065, 2.066, 2.564, 0.073)
    box(body, red, 0, 2.714, 0, size - 0.035, 1.184, 2.59, 0.338)
    for (const s of [-1, 1]) {
      box(body, windowGlass, 0, 1.692, 1.287 * s, size - 0.084, 1.386, 0.047)
      box(body, red, 0, 0.656, 1.28 * s, size - 0.061, 0.19, 0.032)
      for (let j = 0; j < 4; j++) {
        const u = (j - 1.5) * size * 0.25
        box(body, grille, u, 2.028, s * 1.315, size * 0.236, 0.018, 0.012)
        box(body, trim, u + size * 0.118, 1.69, s * 1.315, 0.041, 1.39, 0.019)
        if (j === 1) {
          box(body, trim, u, 1.36, s * 1.318, 0.026, 2.015, 0.014)
          box(body, trim, u, 0.71, s * 1.317, size * 0.241, 0.573, 0.012)
          box(body, pearl, u, 0.72, s * 1.327, size * 0.21, 0.518, 0.011)
        }
      }
      rod(body, rim, [-size / 2, 3.289, s * 0.992], [size / 2, 3.289, s * 0.992], 0.021)
    }
    if (i === sections - 1 && sections > 1) {
      box(body, grille, 0, 3.308, 0, 4.837, 0.112, 1.864, 0.046)
      box(body, finish('steel', 0x485264), 0, 3.373, 0, 4.625, 0.025, 1.68)
      for (const z of [-0.713, 0.713]) box(body, rim, 0, 3.394, z, 4.421, 0.028, 0.029)
    } else condenser(body, 0, i % 2 === 1)
    if (i)
      for (const offset of [-0.11, -0.055, 0, 0.055, 0.11])
        box(body, trim, -size / 2 + offset, 1.772, 0, 0.045, 3.086, 2.65, 0.019)
  }
  tramCab(g, 1.102, 0, route, sign)
  tramCab(g, length - 1.102, PI, route, sign)
}
