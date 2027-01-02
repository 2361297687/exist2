import * as T from 'three'
import {
  box,
  rod,
  cyl,
  oval,
  group,
  decal,
  cloud,
  loft,
  flat,
  ring,
  panel,
  sign,
  glow,
  canvasMap,
  PI,
} from '../../art.js'
import { finish } from '../../surfaces.js'

const basalt = finish('masonry', 0x424149),
  stone = finish('masonry', 0x605f60),
  brick = finish('brick', 0x332e33)
const black = finish('rubber', 0x14151b),
  iron = finish('steel', 0x343440),
  metal = finish('steel', 0x64626a),
  rim = finish('chrome', 0x8a8984),
  red = finish('enamel', 0x8a302c)
const plastic = finish('plastic', 0x191923)
function photo(map, color = 0xffffff) {
  return new T.MeshBasicMaterial({ map, color })
}
function shade(g, x, z, w, d, strength = 0.78) {
  return decal(g, cloud, 0x05040b, x, 0.012, z, w, d, strength)
}
export function garbage(parent, x, z, i) {
  const g = group(parent, x, 0, z)
  g.rotation.y = i * 2.37
  g.scale.setScalar(0.71 + 0.23 * Math.cos(i * 6.8))
  loft(
    g,
    plastic,
    [
      [0.01, 0.211, 0.172],
      [0.073, 0.298, 0.256],
      [0.221, 0.329, 0.271, 0.013],
      [0.335, 0.293, 0.239],
      [0.47, 0.156, 0.138, 0.045],
      [0.542, 0.039, 0.051, 0.057],
      [0.578, 0.054, 0.049, 0.058],
      [0.636, 0.11, 0.086, 0.063, 0.028],
    ],
    { fold: 0.227, sides: 19, phase: i * 5 },
  )
  cyl(g, iron, 0, 0.549, 0.055, 0.059, 0.016)
  shade(g, 0, 0, 1.22, 1.06)
}

function windowBay(g, tex, x, y, w, h, on = false) {
  box(g, basalt, x, y, -0.033, w + 0.15, h + 0.2, 0.23)
  panel(g, photo(on ? tex.loft : tex.basement, on ? 0xb8b3b0 : 0x9696a7), x, y, 0.097, w, h)
  box(g, stone, x, y - h * 0.5 - 0.06, 0.065, w + 0.22, 0.105, 0.354)
  box(g, basalt, x, y + h * 0.5 + 0.062, 0.041, w + 0.174, 0.133, 0.198)
  for (const s of [-1, 1]) box(g, iron, x + s * w * 0.48, y, 0.121, 0.052, h, 0.068)
  if (!on) {
    for (const u of [-0.147, 0.174]) box(g, iron, x + u * w, y, 0.119, 0.052, h, 0.064)
    box(g, iron, x, y + 0.119 * h, 0.112, w, 0.057, 0.072)
  }
}

export function warehouse(parent, tex) {
  const g = group(parent, 0, 0, 13.78)
  box(g, brick, 54.7, 4.92, -1.32, 10.6, 9.84, 2.66)
  box(g, basalt, 54.7, 0.603, 0.008, 10.6, 1.206, 0.091)
  for (const y of [0.178, 1.197, 3.55, 6.61, 9.65]) box(g, basalt, 54.7, y, 0.061, 10.61, 0.13, 0.235)
  for (const x of [51.17, 57.93]) {
    windowBay(g, tex, x, 1.74, 2.89, 1.67)
    for (const y of [4.68, 7.7]) windowBay(g, tex, x, y, 2.915, 1.98, x === 57.93 && y > 7)
    box(g, stone, x, 0.335, 0.066, 2.87, 0.12, 0.179)
  }
  for (const y of [4.83, 7.78]) windowBay(g, tex, 54.52, y, 2.35, 2.22)
  const center = 54.52
  panel(g, photo(tex.entry), center, 1.655, 0.139, 2.884, 3.31)
  box(g, stone, center, 3.277, 0.18, 3.05, 0.191, 0.379)
  for (const s of [-1, 1]) {
    box(g, stone, center + s * 1.12, 1.602, 0.154, 0.46, 3.19, 0.12)
    box(g, basalt, center + s * 1.12, 0.16, 0.201, 0.527, 0.311, 0.199)
    box(g, iron, center + s * 0.652, 1.344, 0.2, 0.051, 2.621, 0.083)
  }
  for (const y of [0.204, 0.829, 2.327]) box(g, iron, center, y, 0.219, 1.33, 0.053, 0.072)
  for (let i = -3; i <= 3; i++) box(g, iron, center + i * 0.175, 0.513, 0.203, 0.019, 0.622, 0.031)
  box(g, basalt, center, 0.074, 0.205, 1.744, 0.144, 0.42)
  for (const x of [49.61, 59.78]) {
    cyl(g, iron, x, 4.89, 0.18, 0.079, 9.78)
    for (const y of [0.33, 2.7, 5.7, 8.7]) cyl(g, metal, x, y, 0.181, 0.093, 0.059)
    rod(g, iron, [x, 0.27, 0.18], [x, 0.05, 0.41], 0.082)
  }
  box(g, black, 48.32, 4.2, -2.3, 2.18, 8.4, 0.27)
  for (let i = 0; i <= 14; i++) cyl(g, iron, 47.24 + i * 0.154, 0.781, 0.022, 0.023, 1.56)
  for (const y of [0.123, 1.47]) box(g, iron, 48.32, y, 0.034, 2.17, 0.075, 0.067)
  shade(g, 53.44, 0.36, 19, 2.12)
  // Fold-out café board facing the approaching players.
  const board = group(parent, 48.246, 0, 15.457)
  board.rotation.y = -1.06
  for (const s of [-1, 1]) {
    const leaf = group(board, 0, 0.462, s * 0.136)
    leaf.rotation.x = -s * 0.254
    box(leaf, finish('wood', 0x755841), 0, 0, 0, 0.597, 0.929, 0.047)
    box(leaf, black, 0, 0.027, s * 0.025, 0.494, 0.788, 0.018)
    for (let j = 0; j < 6; j++)
      box(leaf, stone, 0, 0.286 - j * 0.101, s * 0.035, j % 3 ? 0.31 : 0.397, j % 3 ? 0.013 : 0.037, 0.009)
  }
  shade(board, 0, 0, 1.29, 0.94)
}

export function advertising(parent, tex, x, z) {
  const g = group(parent, x, 0, z)
  box(g, iron, 0, 1.248, 0, 1.08, 2.496, 0.418, 0.048)
  box(g, metal, 0, 0.224, 0, 1.111, 0.45, 0.436)
  panel(g, photo(tex.poster), 0, 1.28, 0.216, 0.983, 1.575)
  sign(g, 0, 0.665, 0.22, 0.984, 0.345, '夜间出行　注意安全', '#3b262c', '#f6e7dc')
  box(g, basalt, 0, 2.29, 0.201, 1.02, 0.445, 0.041)
  box(g, black, 0, 2.243, 0.225, 0.158, 0.09, 0.022)
  box(g, iron, 0, 2.54, 0, 1.128, 0.077, 0.463)
  box(g, flat(0xeed2bc), 0, 2.066, 0.225, 0.934, 0.018, 0.022)
  glow(g, 0, 1.99, 0.349, 1.51, 1.7, 0xfecea6, 0.217, cloud)
  shade(g, 0, 0, 2.5, 1.44)
  for (let i = 0; i < 4; i++) garbage(g, 0.838 + 0.25 * Math.sin(1.5 * i), 0.35 * Math.cos(i * 1.5), i)
}

function bike(g, x) {
  const bike = group(g, x, 0, 20.584)
  const wheelZ = 0.934
  for (const z of [0, wheelZ]) {
    const w = group(bike, 0, 0.338, z)
    w.rotation.y = PI / 2
    ring(w, black, 0, 0, 0, 0.301, 0.035)
    ring(w, metal, 0, 0, 0, 0.271, 0.014)
    rod(w, metal, [0, 0, -0.05], [0, 0, 0.05], 0.051)
    for (let i = 0; i < 8; i++) {
      const x = 0.27 * Math.cos((i * PI) / 8),
        y = 0.27 * Math.sin((i * PI) / 8)
      rod(w, metal, [-x, -y, 0], [x, y, 0], 0.005)
    }
    for (let i = 0; i < 9; i++) {
      const arc = (t) => [0.355 * Math.cos(0.34 + t * 0.26), 0.355 * Math.sin(0.34 + t * 0.26), 0]
      rod(w, red, arc(i), arc(i + 1), 0.027)
    }
  }
  for (const s of [-1, 1]) {
    rod(bike, iron, [s * 0.056, 0.339, 0], [s * 0.042, 0.747, 0.097], 0.021)
    rod(bike, iron, [s * 0.053, 0.34, wheelZ], [0, 0.761, 0.62], 0.017)
    rod(bike, iron, [s * 0.054, 0.337, wheelZ], [0, 0.308, 0.547], 0.019)
    rod(bike, metal, [s * 0.194, 1.036, 0.046], [s * 0.21, 1.04, 0.19], 0.017)
    rod(bike, black, [s * 0.104, 1.036, 0.162], [s * 0.234, 1.04, 0.214], 0.022)
    box(bike, black, s * 0.104, 0.288 + 0.12 * s, 0.517, 0.106, 0.029, 0.08)
  }
  rod(bike, red, [0, 0.681, 0.106], [0, 0.318, 0.534], 0.059)
  rod(bike, red, [0, 0.293, 0.539], [0, 0.805, 0.646], 0.039)
  rod(bike, metal, [0, 0.749, 0.634], [0, 0.933, 0.694], 0.024)
  oval(bike, black, 0, 0.937, 0.708, 0.106, 0.046, 0.134)
  rod(bike, metal, [0, 0.65, 0.094], [0, 1.04, 0.07], 0.024)
  rod(bike, metal, [-0.198, 1.035, 0.05], [0.199, 1.035, 0.05], 0.018)
  box(bike, iron, 0, 0.811, 0.008, 0.347, 0.139, 0.205, 0.027)
  shade(bike, 0, 0.52, 1.2, 2.45)
}

export function bikeRack(g) {
  box(g, iron, 47.86, 0.036, 20.109, 5.77, 0.073, 0.584)
  for (let i = 0; i < 8; i++) {
    const x = 45.23 + i * 0.628
    box(g, metal, x, 0.375, 20.09, 0.208, 0.766, 0.364, 0.024)
    box(g, iron, x, 0.744, 20.09, 0.222, 0.108, 0.369)
    box(g, black, x, 0.513, 20.272, 0.11, 0.291, 0.03)
    box(g, flat(i % 3 ? 0x953440 : 0x5dba98), x, 0.617, 20.294, 0.027, 0.086, 0.014)
    if (i % 3 === 0 || i === 4) bike(g, x)
  }
  const kiosk = group(g, 50.312, 0, 20.114)
  box(kiosk, finish('enamel', 0x2c403b), 0, 0.824, 0, 0.67, 1.634, 0.327, 0.052)
  box(kiosk, stone, 0, 1.065, 0.168, 0.576, 0.992, 0.038)
  box(kiosk, black, 0, 1.302, 0.19, 0.415, 0.316, 0.024)
  for (let i = 0; i < 6; i++)
    box(kiosk, iron, 0, 0.734 + 0.061 * i, 0.19, 0.22 + 0.09 * (i % 3), 0.022, 0.012)
  cyl(kiosk, iron, 0, 1.812, 0, 0.063, 0.63)
  const panel = group(kiosk, 0, 2.145, 0)
  panel.rotation.x = 0.52
  box(panel, metal, 0, 0, 0, 1.313, 0.061, 0.72)
  for (const s of [-1, 1]) box(panel, finish('glass', 0x0e1422), s * 0.32, 0.035, 0, 0.61, 0.026, 0.664)
  shade(kiosk, 0, 0, 1.82, 1.03)
}

const lens = flat(0xd23618)
export function crossing(g) {
  for (const [x, z, angle] of [
    [60.78, 19.85, -PI / 2],
    [60.46, 30.27, PI],
    [69.8, 19.92, 0],
  ]) {
    const signal = group(g, x, 0, z)
    signal.rotation.y = angle
    cyl(signal, metal, 0, 2.36, 0, 0.074, 4.72, 0.051)
    cyl(signal, iron, 0, 0.24, 0, 0.148, 0.49, 0.115)
    for (const y of [0.06, 0.483, 1.21, 4.5]) cyl(signal, rim, 0, y, 0, y < 1 ? 0.161 : 0.09, 0.045)
    for (const s of [-1, 1]) {
      box(signal, finish('enamel', 0xad7625), s * 0.204, 3.817, 0, 0.316, 0.876, 0.267, 0.032)
      for (let i = 0; i < 3; i++) {
        const y = 4.083 - i * 0.267
        rod(signal, black, [s * 0.204, y, 0.122], [s * 0.204, y, 0.237], 0.123)
        rod(signal, i ? iron : lens, [s * 0.204, y, 0.236], [s * 0.204, y, 0.241], 0.09)
      }
    }
    glow(signal, 0, 4.077, 0.29, 1.8, 1.02, 0xfc4a24, 0.315)
    shade(signal, 0, 0, 1.41, 1.094)
    box(signal, iron, 0, 2.592, 0.191, 0.499, 0.452, 0.246)
  }
  const cover = canvasMap(256, 256, (c) => {
    c.fillStyle = '#17161b'
    c.fillRect(0, 0, 256, 256)
    c.strokeStyle = '#484348'
    for (const r of [95, 103, 116, 126]) {
      c.lineWidth = r === 116 ? 4 : 2
      c.beginPath()
      c.arc(128, 128, r, 0, 2 * PI)
      c.stroke()
    }
    for (let i = -5; i <= 5; i++)
      for (let j = -5; j <= 5; j++)
        if (i * i + j * j < 29) {
          c.fillStyle = '#312e35'
          c.fillRect(121 + 16 * i, 125 + 16 * j, 12, 5)
        }
  })
  const disc = new T.CircleGeometry(0.372, 32)
  for (const [x, z] of [
    [55.73, 26.66],
    [32.2, 22.27],
    [66.26, -8.31],
  ]) {
    const m = new T.Mesh(disc, photo(cover))
    m.rotation.x = -PI / 2
    m.position.set(x, 0.006, z)
    g.add(m)
  }
}
