import * as T from 'three'
import { Tailor, soft, bell } from './tailoring.js'

const sides = [-1, 1],
  tau = 2 * Math.PI
const leather = [7, 0xf8e4d6, 1.2, 0.39],
  boot = [7, 0xffe8d3, 1.6, 0.35]
const rubber = [9, 0x18171a, 1, 0.14],
  brass = [9, 0xbca887, 1, 0.73]
const webbing = [5, 0x8e8171, 0.77, 0.16],
  canvas = [5, 0xb6bdac, 1.18, 0.19]
const wool = [13, 0xbdbabc, 1.47, 0.17],
  thread = [9, 0x574335, 1, 0.21]
const names = [
  'pelvis',
  'chest',
  'head',
  'jaw',
  ...sides.flatMap((s) => ['thigh', 'shin', 'foot', 'arm', 'fore', 'hand', 'knuckles'].map((n) => n + s)),
]
const patterns = new Map()
const jacketDye = [0x99a3ba, 0x92abb4, 0xbe826e, 0xd0c8b9, 0xa48b69, 0x90a28a]
const faceDye = [0xe5e0d3, 0xbdbeb9, 0xcac5bd, 0xc5c4bd, 0xd2cebe, 0xddd9c9]
const hips = (p) => ['pelvis', 'chest', soft(p.y, 0.047, 0.317)]
function portrait(c, { v, female, zombie, skin }) {
  const mat = [!zombie ? 0 : female ? 2 : 1, zombie ? faceDye[v] : 0xffffff, zombie ? 1.49 : 1.13, 0.235]
  const width = female ? 0.944 : 1
  // Ears, chin, mandible, zygoma, temple and cranial vault. The front is
  // sculpted in the same coordinates that register the eyes, nose and mouth.
  c.sew(
    [
      [0.603, 0.022, 0.023, 0.089],
      [0.611, 0.039, 0.046, 0.071],
      [0.632, 0.056, 0.065, 0.055],
      [0.654, 0.069, 0.083, 0.036],
      ...(zombie
        ? [
            [0.658, 0.071, 0.085, 0.034],
            [0.663, 0.072, 0.088, 0.03],
          ]
        : []),
      [0.685, 0.076, 0.098, 0.017],
      [0.712, 0.081, 0.103, 0.009],
      [0.741, 0.082, 0.105, 0.004],
      [0.765, 0.084, 0.104, 0.002],
      [0.79, 0.084, 0.102],
      [0.823, 0.074, 0.089, -0.005],
      [0.846, 0.055, 0.071, -0.006],
      [0.859, 0.029, 0.039, -0.009],
      [0.862, 0.004, 0.011, -0.009],
    ],
    mat,
    zombie ? (p) => ['head', 'jaw', (1 - soft(p.y, 0.651, 0.663)) * soft(p.z, 0.061, 0.131)] : 'head',
    {
      sides: 40,
      sub: 3,
      power: 0.87,
      shape: (p) => {
        const x = Math.abs(p.x),
          y = p.y
        const mask = soft(p.cos, 0.13, 0.72),
          socket = bell(x, 0.032, 0.019) * bell(y, 0.73, 0.012)
        const nose = bell(x, 0, 0.012) * (0.015 * bell(y, 0.711, 0.036) + 0.024 * bell(y, 0.688, 0.012))
        const brows = bell(x, 0.031, 0.026) * bell(y, 0.743, 0.008)
        const cheeks = bell(x, 0.048, 0.025) * bell(y, 0.707, 0.017)
        const lips = bell(x, 0, 0.031) * bell(y, 0.657, 0.009)
        p.x *= width
        p.z +=
          mask *
          (nose +
            0.006 * brows +
            0.007 * cheeks +
            0.004 * lips -
            socket * (zombie ? 0.012 : 0.008) -
            0.009 * bell(x, 0.05, 0.018) * bell(y, 0.671, 0.018))
        if (zombie) p.z -= 0.018 * mask * bell(x, 0, 0.036) * bell(y, 0.657, 0.006)
        p.z += 0.049
        const side = soft(p.cos, -0.18, 0.4)
        p.u = 0.5 + p.x * 5.22 * side + Math.sign(p.sin) * 0.349 * (1 - side)
        p.v = (0.79 - y) / 0.188 + (female ? 0.033 : 0)
        if (p.cos < 0.15) p.v = 0.094 + soft(p.cos, -0.25, 0.15) * (p.v - 0.094)
        p.shade = (0.52 + 0.48 * soft(y, 0.604, 0.67)) * (1 - 0.45 * socket) * (0.66 + 0.34 * side)
      },
    },
  )
  if (zombie) {
    // Bridge the moving jaw to the upper lip with a recessed mouth lining.
    c.sew(
      [
        [0.651, 0.029, 0.007, 0.162],
        [0.663, 0.031, 0.007, 0.162],
      ],
      [9, 0x370f12, 1, 0.25],
      (p) => ['jaw', 'head', p.f],
      { sides: 12 },
    )
    for (const lower of [false, true]) {
      const bone = lower ? 'jaw' : 'head',
        y = lower ? 0.652 : 0.663
      const teeth = []
      for (let i = -3; i <= 3; i++) {
        const x = i * 0.0087,
          z = 0.17 - 0.005 * (i / 3) ** 2
        teeth.push([x, y, z])
        if (!c.coarse)
          c.cord(
            [
              [x, y, z],
              [x, y + (lower ? 0.006 : -0.007), z + 0.001],
            ],
            0.0038,
            [9, 0xdebe91, 0.95, 0.22],
            bone,
            1,
            5,
          )
      }
      c.cord(teeth, 0.0029, [9, 0xb59776, 1, 0.28], bone)
    }
  }
  for (const s of c.coarse ? [] : sides) {
    c.sew(
      [
        [0.679, 0.006, 0.009],
        [0.688, 0.011, 0.013],
        [0.711, 0.012, 0.019],
        [0.728, 0.009, 0.014],
        [0.733, 0.004, 0.009],
      ],
      skin,
      'head',
      {
        x: s * 0.08 * width,
        z: 0.056,
        sides: 9,
        shape: (p) => {
          p.shade = 0.71 + 0.19 * p.cos
        },
      },
    )
    c.cord(
      [
        [s * 0.084, 0.69, 0.063],
        [s * 0.09, 0.705, 0.059],
        [s * 0.089, 0.723, 0.043],
        [s * 0.081, 0.726, 0.04],
      ],
      0.0037,
      skin,
      'head',
    )
  }
  if (!zombie) {
    c.sew(
      [
        [0.715, 0.087, 0.105],
        [0.746, 0.095, 0.113],
        [0.788, 0.096, 0.114],
        [0.834, 0.084, 0.103, -0.008],
        [0.867, 0.059, 0.084, -0.016],
        [0.884, 0.031, 0.048, -0.029],
        [0.887, 0.004, 0.006, -0.034],
      ],
      wool,
      'head',
      {
        sides: 40,
        sub: 2,
        z: 0.046,
        fold: 0.021,
        shape: (p) => {
          p.y += 0.041 * p.cos * (1 - p.f)
          p.shade *= 0.62 + 0.39 * soft(p.y, 0.737, 0.862)
        },
      },
    )
    c.sew(
      [
        [0.707, 0.091, 0.108],
        [0.71, 0.097, 0.115],
        [0.718, 0.099, 0.116],
        [0.746, 0.1, 0.119],
        [0.754, 0.098, 0.116],
        [0.757, 0.095, 0.113],
      ],
      [13, 0xaaa7a2, 1.42, 0.18],
      'head',
      {
        sides: 48,
        z: 0.046,
        shape: (p) => {
          p.y += 0.037 * p.cos
          p.v = 0.456 - p.f * 0.365
          p.shade *= 0.88 + 0.086 * Math.cos(p.t * 39)
        },
      },
    )
    c.cord(
      [
        [-0.098, 0.728, 0.017],
        [-0.1, 0.759, 0.022],
      ],
      0.013,
      leather,
      'head',
      0.38,
    )
    return
  }
  const hair = [11, [0x63605b, 0x877c77, 0xb0a298, 0xc7b8ae, 0x8d756b, 0xd7d1cc][v], 1.21, 0.25]
  const bald = v === 0 || v === 3
  if (!bald) {
    const long = female || v === 4
    c.sew(
      [
        [0.644, 0.089, 0.108],
        [0.717, 0.092, 0.114],
        [0.774, 0.096, 0.118],
        [0.812, 0.087, 0.109],
        [0.84, 0.078, 0.093],
        [0.862, 0.056, 0.071],
        [0.873, 0.029, 0.041],
        [0.876, 0.002, 0.007],
      ],
      hair,
      'head',
      {
        z: 0.043,
        sides: 36,
        sub: 2,
        fold: 0.039,
        phase: v,
        shape: (p) => {
          const line = soft(p.cos, 0.19, 0.87)
          p.y += 0.144 * line * (1 - p.f) ** 1.23
          p.y -= (long ? 0.134 : 0.023) * (1 - line) * (1 - p.f) ** 3
          p.x *= width
          p.z -= 0.059 * (1 - p.f) ** 3 * (1 - line)
          p.shade *= 0.77 + 0.104 * Math.sin(14 * p.t)
          p.u = 0.5 + 0.411 * Math.sin(p.t * 1.47)
        },
      },
    )
    const count = c.coarse ? (long ? 7 : 4) : long ? 15 : 9
    for (let i = 0; i < count; i++) {
      const t = 0.96 + ((tau - 1.92) * i) / (count - 1),
        w = Math.sin(t),
        z = Math.cos(t)
      const end = (long ? 0.521 : 0.661) + 0.047 * Math.sin(4 * i + v) + 0.023 * z
      const dir = 0.017 * Math.cos(2 * i)
      c.cord(
        [
          [w * 0.063, 0.833, 0.04 + z * 0.072, 0.014],
          [w * 0.085, 0.782, 0.044 + z * 0.104, 0.017],
          [w * 0.092, 0.72, 0.038 + z * 0.113, 0.019],
          [w * 0.096 + dir, end + 0.052, 0.012 + z * 0.116, 0.012],
          [w * 0.087 + dir, end + 0.015, 0.009 + z * 0.109, 0.006],
          [w * 0.085 + dir, end, z * 0.107, 0.001],
        ],
        0.009,
        hair,
        'head',
        0.55,
        6,
      )
    }
  } else {
    // Thin irregular fringe with exposed scalp.
    for (let i = 0; i < 8; i++) {
      const t = 1.97 + i * 0.329,
        dx = Math.sin(t),
        dz = Math.cos(t)
      c.cord(
        [
          [dx * 0.069, 0.808, 0.047 + dz * 0.089],
          [dx * 0.083, 0.758, 0.047 + dz * 0.104],
          [dx * 0.081, 0.695, 0.037 + dz * 0.104, 0.002],
        ],
        0.009,
        hair,
        'head',
        0.55,
        5,
      )
    }
  }
}
function knapsack(c, jacket) {
  // Rolled hood, one padded main compartment, bellows pocket and webbing.
  c.sew(
    [
      [0.426, 0.128, 0.055, -0.126],
      [0.482, 0.193, 0.114, -0.086],
      [0.539, 0.203, 0.164, -0.035],
      [0.578, 0.178, 0.159, -0.032],
      [0.609, 0.142, 0.133, -0.016],
      [0.579, 0.106, 0.11, -0.012],
    ],
    jacket,
    'chest',
    {
      sides: 30,
      sub: 2,
      fold: 0.101,
      shape: (p) => {
        p.y -= 0.047 * p.cos * p.cos * soft(p.cos, 0, 1)
        p.shade *= 0.68 + 0.312 * p.f
      },
    },
  )
  c.sew(
    [
      [0.536, 0.131, 0.12],
      [0.592, 0.135, 0.123],
      [0.61, 0.094, 0.096],
    ],
    webbing,
    'chest',
    { z: 0.003, fold: 0.047 },
  )
  const sack = { power: 0.61, sides: 24, fold: 0.056, sub: 2 }
  c.sew(
    [
      [0.046, 0.089, 0.05, -0.175],
      [0.079, 0.151, 0.101, -0.191],
      [0.146, 0.163, 0.102, -0.209],
      [0.341, 0.167, 0.109, -0.198],
      [0.457, 0.155, 0.093, -0.194],
      [0.501, 0.126, 0.075, -0.18],
      [0.52, 0.061, 0.041, -0.169],
    ],
    canvas,
    'chest',
    sack,
  )
  c.sew(
    [
      [0.109, 0.092, 0.027],
      [0.135, 0.132, 0.048],
      [0.249, 0.13, 0.045],
      [0.285, 0.106, 0.034],
      [0.29, 0.072, 0.014],
    ],
    canvas,
    'chest',
    { ...sack, z: -0.299 },
  )
  c.sew(
    [
      [0.366, 0.129, 0.075],
      [0.391, 0.164, 0.1],
      [0.464, 0.165, 0.102],
      [0.502, 0.119, 0.078],
      [0.512, 0.066, 0.059],
    ],
    [5, 0xd1cbb5, 1.17, 0.23],
    'chest',
    { ...sack, z: -0.213 },
  )
  for (const s of sides) {
    const strap = [
      [s * 0.125, 0.159, -0.178],
      [s * 0.172, 0.226, 0.059],
      [s * 0.15, 0.361, 0.131],
      [s * 0.151, 0.481, 0.119],
      [s * 0.157, 0.552, 0.063],
      [s * 0.145, 0.579, -0.032],
      [s * 0.129, 0.534, -0.163],
      [s * 0.121, 0.464, -0.259],
    ]
    c.cord(strap, 0.03, webbing, 'chest', 0.41, 10)
    c.cord(
      [
        [s * 0.087, 0.078, -0.262],
        [s * 0.088, 0.143, -0.34],
        [s * 0.087, 0.243, -0.343],
        [s * 0.089, 0.327, -0.306],
        [s * 0.092, 0.422, -0.312],
        [s * 0.085, 0.486, -0.298],
      ],
      0.014,
      leather,
      'chest',
      0.45,
    )
    for (const y of [0.255, 0.405]) {
      const x = s * 0.09,
        z = y < 0.3 ? -0.345 : -0.32
      c.cord(
        [
          [x - 0.015, y - 0.011, z],
          [x - 0.015, y + 0.011, z],
          [x + 0.015, y + 0.011, z],
          [x + 0.015, y - 0.011, z],
          [x - 0.015, y - 0.011, z],
        ],
        0.0035,
        brass,
        'chest',
      )
    }
    c.sew(
      [
        [0.112, 0.032, 0.031],
        [0.121, 0.043, 0.053],
        [0.278, 0.044, 0.055],
        [0.31, 0.035, 0.046],
      ],
      webbing,
      'chest',
      { x: s * 0.159, z: -0.187, fold: 0.074, power: 0.74 },
    )
    c.cord(
      [
        [s * 0.159, 0.29, -0.189],
        [s * 0.159, 0.365, -0.189, 0.034],
        [s * 0.159, 0.38, -0.189, 0.02],
      ],
      0.037,
      s === 1 ? brass : leather,
      'chest',
      1,
      12,
    )
  }
  c.cord(
    [
      [-0.063, 0.509, -0.192],
      [-0.05, 0.553, -0.19],
      [0.047, 0.55, -0.192],
      [0.065, 0.509, -0.19],
    ],
    0.012,
    webbing,
    'chest',
  )
  c.cord(
    [
      [-0.135, 0.411, 0.137],
      [0, 0.402, 0.168],
      [0.135, 0.416, 0.137],
    ],
    0.014,
    webbing,
    'chest',
    0.45,
  )
}
function torso(c, style) {
  const { zombie, v, jacket, jeans, female, skin } = style
  const coat = v === 0 || v === 4,
    hem = coat ? -0.136 : v === 3 ? 0.044 : -0.034
  const shape = (p) => {
    const f = p.f
    const tuck = bell(p.y, 0.17, 0.107)
    const fold = tuck * Math.sin(11 * p.t + 3 * f) + 0.73 * Math.cos(7 * p.t + 5 * f)
    p.y += 0.012 * fold + 0.016 * Math.sin(p.t * 2 + 0.71 * f)
    p.x *= 1 + 0.061 * fold + (female ? -0.119 + 0.136 * bell(p.y, 0.003, 0.125) : 0)
    p.z += 0.008 * fold + (female ? 0.024 * bell(p.y, 0.388, 0.087) * Math.max(0, p.cos) : 0)
    if (zombie) {
      const rag = (1 - f) ** 7 * (0.033 * Math.cos(6 * p.t + v) + 0.018 * Math.sin(p.t * 13))
      p.y += rag
      // Broken shoulder line and a rounded, sunken collar.
      const back = Math.max(-p.cos, 0) * bell(p.y, 0.419, 0.125)
      p.z -= 0.032 * back
      p.y += 0.026 * back + 0.016 * Math.sin(p.t + v) * bell(p.y, 0.48, 0.076)
      p.shade *= 1 - 0.23 * back * bell(p.x, 0, 0.033)
      p.shade *= 1 - 0.39 * bell(p.y, 0.493, 0.096) * Math.max(p.cos, 0)
    }
    p.shade *= 0.86 + 0.122 * fold + 0.065 * Math.cos(10 * p.t + 17 * f) - 0.2 * bell(p.y, 0.12, 0.017)
    p.u = 0.5 + 0.47 * Math.sin(p.t)
  }
  c.sew(
    [
      [-0.091, 0.117, 0.078],
      [-0.053, 0.163, 0.114],
      [0.029, 0.162, 0.11],
      [0.122, 0.146, 0.096],
    ],
    jeans,
    'pelvis',
    { power: 0.85, fold: 0.031 },
  )
  c.sew(
    [
      [hem, coat ? 0.242 : 0.211, 0.166, -0.013],
      [hem + 0.019, coat ? 0.231 : 0.212, 0.165, -0.012],
      [0.107, 0.183, 0.136],
      [0.14, 0.181, 0.135],
      [0.164, 0.166, 0.118],
      [0.211, 0.164, 0.119],
      [0.304, 0.175, 0.126],
      [0.388, 0.195, 0.144],
      [0.454, 0.214, 0.136],
      [0.492, 0.211, 0.122],
      [0.519, 0.201, 0.112],
      [0.54, 0.174, 0.105],
      [0.561, 0.121, 0.092],
      [0.572, 0.072, 0.074],
    ],
    jacket,
    hips,
    { sides: 32, sub: 3, power: 0.93, fold: 0.047, phase: v, shape },
  )
  c.sew(
    [
      [0.474, 0.091, 0.088, 0.006],
      [0.533, 0.081, 0.081, 0.02],
      [0.594, 0.066, 0.063, 0.045],
      [0.673, 0.064, 0.063, 0.058],
    ],
    skin,
    (p) => ['chest', 'head', soft(p.y, 0.54, 0.652)],
    { sides: 15, sub: 2 },
  )
  if (!zombie) knapsack(c, jacket)
  for (const s of sides) {
    if (coat || !zombie) {
      const line = [
        [s * 0.013, 0.049, 0.138],
        [s * 0.009, 0.189, 0.119],
        [s * 0.009, 0.394, 0.142],
        [s * 0.036, 0.468, 0.145],
        [s * 0.09, 0.553, 0.086],
      ]
      c.cord(line, zombie ? 0.023 : 0.009, zombie ? jacket : leather, hips, 0.54, 8)
      c.cord(
        [
          [s * 0.097, 0.097, 0.111],
          [s * 0.137, 0.195, 0.086],
        ],
        0.007,
        leather,
        hips,
      )
    }
    if (zombie) {
      c.cord(
        [
          [s * 0.088, 0.558, 0.018],
          [s * 0.079, 0.584, 0.071],
          [s * 0.063, 0.524, 0.116],
          [s * 0.029, 0.457, 0.137, 0.007],
        ],
        0.027,
        jacket,
        'chest',
        0.46,
      )
    }
  }
}
function leg(c, s, { v, jeans, zombie, female }) {
  const hip = 0.094 * s,
    shin = 'shin' + s,
    thigh = 'thigh' + s,
    foot = 'foot' + s
  const blend = (p) =>
    p.y > -0.18 ? ['pelvis', thigh, 1 - soft(p.y, -0.176, 0.027)] : [shin, thigh, soft(p.y, -0.522, -0.34)]
  c.sew(
    [
      [-0.794, 0.067, 0.066],
      [-0.776, 0.073, 0.075],
      [-0.753, 0.063, 0.061],
      [-0.715, 0.076, 0.068, -0.005],
      [-0.694, 0.069, 0.064, -0.008],
      [-0.621, 0.074, 0.084, -0.016],
      [-0.556, 0.079, 0.089, -0.014],
      [-0.501, 0.066, 0.064],
      [-0.465, 0.072, 0.079, 0.008],
      [-0.43, 0.072, 0.085, 0.014],
      [-0.396, 0.074, 0.084, 0.016],
      [-0.373, 0.081, 0.086, 0.006],
      [-0.353, 0.077, 0.081],
      [-0.297, 0.087, 0.092],
      [-0.214, 0.092, 0.106],
      [-0.124, 0.094, 0.111],
      [0.006, 0.088, 0.111],
      [0.072, 0.073, 0.084],
    ],
    jeans,
    blend,
    {
      sides: 18,
      sub: 2,
      x: hip,
      phase: v + s,
      fold: 0.053,
      shape: (p) => {
        const knee = bell(p.h, -0.437, 0.121),
          ankle = bell(p.h, -0.719, 0.07)
        const fold = 0.005 * Math.sin(p.h * 117 + p.sin * 3.4 + s + v) * (knee + ankle)
        p.x += p.sin * fold
        p.z += p.cos * fold
        p.y += 0.012 * Math.cos(p.t * 2 + 7 * p.f + s)
        p.shade *= 0.85 + 12 * fold + 0.16 * bell(p.h, -0.42, 0.043) - 0.29 * soft(p.h, -0.142, 0.027)
        if (female) p.x = hip + (p.x - hip) * 0.888
      },
    },
  )
  if (!zombie) {
    c.sew(
      [
        [-0.33, 0.014, 0.048],
        [-0.321, 0.025, 0.074],
        [-0.212, 0.022, 0.078],
        [-0.191, 0.019, 0.071],
      ],
      jeans,
      thigh,
      { x: s * 0.179, z: 0.008, power: 0.47, fold: 0.073, sub: 2, sides: 12 },
    )
    c.cord(
      [
        [s * 0.202, -0.224, -0.052],
        [s * 0.207, -0.243, 0.002],
        [s * 0.203, -0.224, 0.061],
      ],
      0.007,
      webbing,
      thigh,
    )
  }
  // Anatomical toe box, heel, ankle cuff and welt. The neutral sole is at -.95.
  const shoe = v === 2 || v === 3 ? [4, 0xaaa497, 1.73, 0.23] : boot
  c.sew(
    [
      [-0.948, 0.063, 0.137, 0.061],
      [-0.939, 0.075, 0.147, 0.063],
      [-0.921, 0.074, 0.147, 0.063],
      [-0.914, 0.071, 0.144, 0.062],
    ],
    rubber,
    foot,
    { power: 0.62, x: hip },
  )
  c.sew(
    [
      [-0.919, 0.073, 0.144, 0.062],
      [-0.896, 0.072, 0.144, 0.062],
      [-0.878, 0.071, 0.128, 0.049],
      [-0.864, 0.063, 0.093, 0.012],
      [-0.826, 0.062, 0.078],
      [-0.79, 0.068, 0.072],
      [-0.757, 0.067, 0.068],
    ],
    shoe,
    (p) => [foot, shin, soft(p.y, -0.853, -0.788)],
    {
      power: 0.775,
      x: hip,
      fold: 0.034,
      sub: 2,
      shape: (p) => {
        p.x += 0.009 * p.cos * s
        p.shade *= 0.73 + 0.22 * p.cos
      },
    },
  )
  if (!zombie && !c.coarse)
    for (let i = 0; i < 4; i++) {
      const h = -0.876 + 0.021 * i,
        z = 0.126 - i * 0.014
      c.cord(
        [
          [hip - 0.038, h, z - 0.021],
          [hip, h + 0.005, z],
          [hip + 0.038, h + 0.011, z - 0.024],
        ],
        0.0045,
        thread,
        foot,
      )
    }
}
function sleeve(c, s, { v, skin, jacket, zombie, female }) {
  const x = s * 0.207,
    arm = 'arm' + s,
    fore = 'fore' + s,
    hand = 'hand' + s
  const width = female ? 0.89 : 1
  const upper = (p) =>
    p.y > 0.343
      ? ['chest', arm, 1 - soft(p.y, 0.427, 0.583) * (0.65 - 0.36 * s * p.sin)]
      : [fore, arm, soft(p.y, 0.103, 0.253)]
  const exposed = v === 3 || v === 2 || (v === 5 && s > 0)
  // One continuous surface over the hinge. Rotated folds are concentrated
  // inside the crook of the elbow and above the wrist.
  const sleeve = [
    [-0.079, 0.05, 0.051],
    [-0.065, 0.059, 0.055],
    [-0.05, 0.055, 0.051],
    [-0.018, 0.061, 0.059],
    [0.008, 0.054, 0.057],
    [0.065, 0.067, 0.061],
    [0.138, 0.067, 0.07, -0.006],
    [0.165, 0.06, 0.066, -0.006],
    [0.185, 0.069, 0.072, -0.006],
    [0.211, 0.063, 0.07],
    [0.245, 0.071, 0.076],
    [0.289, 0.076, 0.076],
    [0.33, 0.082, 0.081],
    [0.402, 0.087, 0.092],
    [0.465, 0.088, 0.102],
    [0.494, 0.081, 0.099, 0, -s * 0.012],
    [0.517, 0.071, 0.087, 0, -s * 0.023],
    [0.536, 0.056, 0.068, 0, -s * 0.036],
    [0.539, 0.019, 0.021, 0, -s * 0.035],
  ]
  if (exposed)
    c.sew(
      [
        [-0.11, 0.033, 0.034],
        [-0.058, 0.037, 0.04],
        [0.02, 0.043, 0.047],
        [0.113, 0.057, 0.06],
        [0.171, 0.051, 0.054, -0.006],
        [0.196, 0.048, 0.052],
        [0.252, 0.054, 0.058],
        [0.346, 0.067, 0.072],
      ],
      skin,
      upper,
      { sides: 14, sub: 2, x, fold: 0.032 },
    )
  c.sew(exposed ? sleeve.slice(10) : sleeve, jacket, upper, {
    sides: 18,
    sub: 2,
    fold: 0.067,
    phase: s * 2 + v,
    x,
    shape: (p) => {
      const atElbow = bell(p.h, 0.18, 0.102)
      const wrinkle = 0.0048 * (atElbow + bell(p.h, -0.007, 0.052)) * Math.sin(p.h * 143 + p.sin * 3 + s)
      p.x = x + (p.x - x + p.sin * wrinkle) * width
      p.z += wrinkle * p.cos
      p.y += 0.009 * Math.cos(p.t * 2 + 8 * p.f + s)
      if (zombie) p.y += 0.021 * Math.cos(6 * p.t + v) * (1 - p.f) ** 5
      p.shade *= 0.84 + wrinkle * 21 - 0.31 * atElbow * Math.max(0, p.cos)
      p.u = 0.5 + 0.422 * Math.cos(p.t) * s
    },
  })
  if (!exposed)
    c.sew(
      [
        [-0.101, 0.045, 0.042],
        [-0.092, 0.049, 0.049],
        [-0.063, 0.048, 0.051],
        [-0.056, 0.055, 0.054],
      ],
      zombie ? jacket : webbing,
      fore,
      { x, fold: 0.055 },
    )
  // Separate wrist weights keep the glove aligned to each weapon grip.
  const glove = zombie ? skin : leather
  c.sew(
    [
      [-0.17, 0.023, 0.034],
      [-0.159, 0.034, 0.046],
      [-0.136, 0.036, 0.046],
      [-0.096, 0.033, 0.034],
      [-0.073, 0.035, 0.035],
    ],
    glove,
    (p) => [hand, fore, soft(p.y, -0.128, -0.086)],
    { x, power: 0.75, sides: 12 },
  )
  for (let i = 0; i < 4; i++) {
    const z = 0.032 - i * 0.021,
      d = 0.019 * Math.abs(1 - i)
    const end = zombie ? -0.251 + d * 0.52 : -0.194
    const spread = zombie ? (1.5 - i) * 0.009 : 0
    c.cord(
      [
        [x, -0.154, z, 0.014],
        [x + s * 0.005, end + 0.021, z + spread * 0.56, 0.012],
        [x - s * (zombie ? 0.009 : 0.023), end, z + spread, 0.009],
        [x - s * (zombie ? 0.02 : 0.043), end + (zombie ? 0.009 : 0.019), z + spread, 0.005],
      ],
      0.009,
      glove,
      (p) => [hand, 'knuckles' + s, 1 - soft(p.y, -0.187, -0.154)],
      1,
      6,
    )
  }
  c.cord(
    [
      [x - s * 0.016, -0.117, 0.019, 0.021],
      [x - s * 0.038, -0.133, 0.031, 0.016],
      [x - s * 0.041, -0.16, 0.033, 0.009],
    ],
    0.014,
    glove,
    hand,
  )
}
function pattern(v, second, coarse) {
  const zombie = v >= 0,
    female = v === 2 || v === 5
  const style = {
    zombie,
    female,
    v,
    skin: [10, zombie ? faceDye[v] : 0xf4d2b3, zombie ? 0.93 : 0.83, 0.22],
    jeans: [
      12,
      zombie ? [0xd3d0e4, 0xd1aa8b, 0x9eabbc, 0xe0d7cd, 0xb2bdc9, 0xc2c7d1][v] : 0xd2d2bb,
      1.62,
      0.154,
    ],
    jacket: zombie
      ? [6, jacketDye[v], 1.25, 0.19]
      : second
        ? [4, 0x9fd0ff, 2.78, 0.38]
        : [3, 0xffecbb, 1.66, 0.39],
  }
  const c = new Tailor(names, coarse)
  torso(c, style)
  portrait(c, style)
  for (const s of sides) {
    leg(c, s, style)
    sleeve(c, s, style)
  }
  return c.finish()
}

export function dress(parent, material, variant = -1, second = false) {
  const key = second ? 'ally' : variant
  const geometry = (coarse) => {
    const id = coarse ? 'distant' + key : key
    if (!patterns.has(id)) patterns.set(id, pattern(variant, second, coarse))
    return patterns.get(id)
  }
  const model = new T.SkinnedMesh(geometry(variant >= 0), material)
  const bones = {}
  function joint(name, parent, x, y, z = 0) {
    const b = new T.Bone()
    b.position.set(x, y, z)
    b.name = name
    parent.add(b)
    bones[name] = b
    return b
  }
  const pelvis = joint('pelvis', model, 0, 0)
  const body = joint('chest', pelvis, 0, 0.092)
  const head = joint('head', body, 0, 0.489, 0.044)
  const jaw = joint('jaw', head, 0, 0.093, 0.034)
  const limbs = sides.map((s) => {
    const thigh = joint('thigh' + s, pelvis, s * 0.094, 0)
    const shin = joint('shin' + s, thigh, 0, -0.43)
    const foot = joint('foot' + s, shin, 0, -0.43)
    const arm = joint('arm' + s, body, s * 0.207, 0.388)
    const fore = joint('fore' + s, arm, 0, -0.302)
    const hand = joint('hand' + s, fore, 0, -0.324)
    const knuckles = joint('knuckles' + s, hand, 0, -0.064)
    return { s, thigh, shin, foot, arm, fore, hand, knuckles }
  })
  model.updateMatrixWorld(true)
  model.bind(new T.Skeleton(names.map((n) => bones[n])))
  model.boundingSphere = new T.Sphere(new T.Vector3(), 1.54)
  parent.add(model)
  return { body, head, jaw, pelvis, limbs, model, geometry }
}
