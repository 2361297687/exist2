import * as T from 'three'
import { group, box, cyl, rod, oval, loft, batch, decal, cloud, canvasMap, PI } from './art.js'
import { finish, lamps } from './surfaces.js'
import { firearm } from './gear.js'
import { weapons } from './game.js'

const black = finish('rubber', 0x18171b),
  strap = finish('leather', 0x352921),
  buckle = finish('steel', 0x8b8173),
  blood = finish('leather', 0x51151a)
const jackets = [0x54464b, 0x2d3947, 0x774138, 0x978f7f, 0x564833, 0x3d5147]
const heads = [0x968d81, 0x90857d, 0x716358]
const denim = [0x2b292d, 0x564b41, 0x333746, 0x373440, 0x41414a, 0x2b2f33]
const rigs = new Map()
const sides = [-1, 1]

function pack(g, second) {
  const fabric = finish('canvas', 0x595342),
    trim = finish('canvas', 0x393631),
    hood = finish('shell', second ? 0x698fa3 : 0xec9e39)
  loft(
    g,
    hood,
    [
      [0.452, 0.113, 0.074, -0.115],
      [0.54, 0.211, 0.122, -0.092],
      [0.608, 0.239, 0.179, -0.047],
      [0.662, 0.193, 0.165, -0.039],
      [0.674, 0.15, 0.124, -0.033],
    ],
    { fold: 0.12 },
  )
  loft(
    g,
    strap,
    [
      [0.634, 0.154, 0.128, -0.027],
      [0.673, 0.158, 0.127, -0.029],
      [0.704, 0.106, 0.104],
    ],
    { fold: 0.078 },
  )
  loft(
    g,
    trim,
    [
      [0.083, 0.127, 0.077, -0.211],
      [0.119, 0.179, 0.1, -0.218],
      [0.318, 0.184, 0.108, -0.222],
      [0.461, 0.173, 0.09, -0.209],
      [0.57, 0.144, 0.079, -0.192],
      [0.591, 0.119, 0.063, -0.185],
    ],
    { fold: 0.054, power: 0.39 },
  )
  box(g, fabric, 0, 0.329, -0.316, 0.294, 0.281, 0.072, 0.031)
  box(g, fabric, 0, 0.504, -0.254, 0.355, 0.133, 0.157, 0.038)
  box(g, strap, 0, 0.186, -0.338, 0.314, 0.126, 0.07, 0.029)
  for (const s of sides) {
    for (const [from, to] of [
      [
        [0.136, 0.46, -0.223],
        [0.178, 0.615, -0.077],
      ],
      [
        [0.178, 0.615, -0.077],
        [0.17, 0.587, 0.108],
      ],
      [
        [0.17, 0.587, 0.108],
        [0.137, 0.327, 0.115],
      ],
      [
        [0.137, 0.327, 0.115],
        [0.174, 0.174, -0.167],
      ],
    ])
      rod(g, strap, [s * from[0], ...from.slice(1)], [s * to[0], ...to.slice(1)], 0.027)
    box(g, trim, s * 0.115, 0.341, -0.363, 0.027, 0.401, 0.021)
    for (const y of [0.214, 0.412]) box(g, buckle, s * 0.115, y, -0.378, 0.041, 0.025, 0.012)
    box(g, buckle, s * 0.152, 0.412, 0.141, 0.052, 0.027, 0.016)
    box(g, trim, s * 0.175, 0.26, -0.214, 0.079, 0.209, 0.144, 0.026)
    cyl(g, s > 0 ? buckle : fabric, s * 0.189, 0.351, -0.213, 0.053, 0.165)
    cyl(g, black, s * 0.189, 0.447, -0.213, 0.034, 0.042)
    box(g, trim, s * 0.193, 0.294, -0.212, 0.088, 0.042, 0.129)
  }
  for (let i = 0; i < 3; i++) box(g, strap, 0, 0.279 + i * 0.05, -0.36, 0.221, 0.017, 0.012)
  box(g, finish('canvas', 0xa69770), 0, 0.476, -0.339, 0.079, 0.039, 0.009)
  box(g, strap, 0, 0.398, 0.146, 0.301, 0.028, 0.024)
  rod(g, black, [0, 0.041, 0.127], [0, 0.558, 0.152], 0.009)
}

function head(body, skin, v) {
  const zombie = v >= 0
  const g = group(body, 0, 0.669, zombie ? 0.119 : 0.066)
  g.rotation.z = zombie ? 0.19 * Math.sin(2 + v) : 0
  g.rotation.x = zombie ? 0.15 * Math.sin(4 * v) : -0.082
  loft(
    g,
    skin,
    [
      [-0.024, 0.052, 0.057, 0.071],
      [0.01, 0.087, 0.091, 0.045],
      [0.073, 0.105, 0.118, 0.019],
      [0.111, 0.114, 0.128, 0.009],
      [0.172, 0.113, 0.131],
      [0.222, 0.097, 0.111],
      [0.253, 0.061, 0.067],
      [0.261, 0.024, 0.026],
    ],
    { power: 0.79, sides: 16 },
  )
  rod(g, skin, [0, 0.138, 0.131], [0, 0.077, 0.153], 0.012, 0.023)
  for (const s of sides) {
    oval(g, zombie ? 0x2b1a1b : 0x362823, s * 0.048, 0.109, 0.133, 0.03, 0.014, 0.01)
    oval(g, skin, s * 0.111, 0.09, 0.006, 0.016, 0.034, 0.024)
    rod(g, skin, [s * 0.074, 0.121, 0.126], [s * 0.028, 0.118, 0.141], 0.013)
  }
  if (zombie) {
    oval(g, blood, 0, 0.038, 0.136, 0.049, 0.023, 0.009)
    oval(g, blood, 0.051, 0.029, 0.119, 0.019, 0.047, 0.012)
    if (v !== 3 && v !== 0) {
      const hair = finish('knit', [0, 0x292121, 0x534539, 0, 0x353033, 0x766653][v])
      loft(
        g,
        hair,
        [
          [0.106, 0.104, 0.079, -0.049],
          [0.157, 0.119, 0.138, -0.007],
          [0.231, 0.105, 0.117],
          [0.269, 0.063, 0.071],
          [0.276, 0.021, 0.031],
        ],
        { fold: 0.092 },
      )
      if (v === 2 || v === 4) {
        for (let i = -2; i <= 2; i++)
          rod(
            g,
            hair,
            [i * 0.04, 0.19, -0.07],
            [i * 0.051, -0.027 + 0.029 * Math.sin(i), -0.107],
            0.038,
            0.02,
          )
      }
    } else oval(g, blood, -0.044, 0.242, -0.008, 0.051, 0.021, 0.066)
  } else {
    loft(
      g,
      strap,
      [
        [-0.026, 0.065, 0.087, 0.062],
        [0.014, 0.1, 0.106, 0.046],
        [0.062, 0.106, 0.094, 0.03],
      ],
      { fold: 0.05 },
    )
    const knit = finish('knit', 0x43403e),
      hem = finish('knit', 0x353332)
    loft(
      g,
      knit,
      [
        [0.12, 0.131, 0.154],
        [0.18, 0.138, 0.157],
        [0.224, 0.125, 0.143, -0.008],
        [0.268, 0.098, 0.121, -0.025],
        [0.298, 0.047, 0.078, -0.039],
        [0.301, 0.016, 0.021, -0.043],
      ],
      { fold: 0.044, sides: 24 },
    )
    loft(
      g,
      hem,
      [
        [0.122, 0.133, 0.157],
        [0.128, 0.146, 0.163],
        [0.178, 0.141, 0.166],
        [0.19, 0.137, 0.158],
      ],
      { sides: 24 },
    )
    for (let i = 0; i < 28; i++) {
      const x = Math.sin((i * PI) / 14),
        z = Math.cos((i * PI) / 14)
      rod(g, knit, [x * 0.145, 0.129, z * 0.164], [x * 0.14, 0.18, z * 0.164], 0.004)
    }
    box(g, strap, -0.143, 0.154, -0.024, 0.009, 0.043, 0.047)
  }
}
function makeRig(g, a, second) {
  const zombie = a.monster,
    v = zombie ? a.variant : -1
  const jacket = finish(zombie ? 'stained' : 'shell', zombie ? jackets[v] : second ? 0x42729a : 0xc78024)
  const skin = finish(zombie ? 'dead' : 'skin', zombie ? heads[v % 3] : 0xb77951)
  const pants = finish('canvas', zombie ? denim[v] : 0x494940)
  const boots = finish('leather', zombie ? 0x2f2928 : 0x533829)
  const glove = zombie ? skin : strap
  const body = group(g)
  body.name = 'body'
  const long = v === 0 || v === 4
  const hem = long ? -0.134 : v === 3 ? 0.048 : -0.024
  loft(
    body,
    pants,
    [
      [-0.09, 0.161, 0.127],
      [0.026, 0.194, 0.14],
      [0.123, 0.171, 0.108],
    ],
    { fold: 0.051 },
  )
  loft(
    body,
    jacket,
    [
      [hem, long ? 0.242 : 0.197, 0.148, -0.01],
      [hem + 0.031, long ? 0.239 : 0.203, 0.156, -0.015],
      [0.124, 0.182, 0.137],
      [0.149, 0.184, 0.122],
      [0.181, 0.173, 0.119],
      [0.216, 0.181, 0.122],
      [0.312, 0.173, 0.13],
      [0.411, 0.193, 0.151],
      [0.492, 0.217, 0.151],
      [0.541, 0.218, 0.137],
      [0.589, 0.179, 0.118],
      [0.619, 0.125, 0.108],
      [0.622, 0.086, 0.084],
    ],
    { fold: zombie ? 0.116 : 0.085, phase: v * 0.87, sides: 22, power: 0.85 },
  )
  rod(body, skin, [0, 0.551, 0.015], [0, 0.742, zombie ? 0.151 : 0.078], 0.095, 0.071)
  head(body, skin, v)
  if (zombie) {
    for (const s of sides) {
      rod(body, jacket, [s * 0.091, 0.618, 0.083], [s * 0.014, 0.398, 0.153], 0.049, 0.012)
      if (long) box(body, jacket, s * 0.134, 0.071, 0.103, 0.105, 0.064, 0.043).rotation.y = 0.5 * s
    }
    for (let i = 0; i < 9; i++) {
      const x = 0.085 * Math.sin(i * 4 + v),
        y = 0.538 - 0.038 * i
      oval(
        body,
        blood,
        x,
        y,
        (y < 0.38 ? 0.129 : 0.148) - 0.18 * Math.abs(x),
        0.017 + 0.012 * (i % 3),
        0.036,
        0.014,
      )
    }
    if (v === 1 || v === 3) rod(body, strap, [0.02, 0.552, 0.159], [-0.05, 0.161, 0.188], 0.028, 0.019)
    if (v === 5)
      loft(
        body,
        jacket,
        [
          [0.452, 0.11, 0.076, -0.134],
          [0.56, 0.169, 0.091, -0.11],
          [0.671, 0.16, 0.113, -0.083],
        ],
        { fold: 0.15 },
      )
  } else pack(body, second)
  batch(body)
  for (const s of sides) {
    const thigh = group(g, s * 0.103, 0, 0)
    thigh.name = 'thigh' + s
    const folds = { fold: 0.097, phase: v + s, sides: 13 }
    loft(
      thigh,
      pants,
      [
        [-0.433, 0.057, 0.056, 0.012],
        [-0.389, 0.078, 0.091, 0.009],
        [-0.34, 0.078, 0.092],
        [-0.3, 0.072, 0.084],
        [-0.266, 0.086, 0.083],
        [-0.207, 0.085, 0.099],
        [-0.074, 0.099, 0.11],
        [0.026, 0.093, 0.107],
      ],
      folds,
    )
    if (!zombie) {
      box(thigh, pants, s * 0.074, -0.219, 0, 0.063, 0.162, 0.158, 0.021)
      box(thigh, finish('canvas', 0x393933), s * 0.096, -0.162, 0, 0.045, 0.054, 0.167, 0.011)
    }
    batch(thigh)
    const shin = group(thigh, 0, -0.383, 0)
    shin.name = 'shin'
    loft(
      shin,
      pants,
      [
        [-0.297, 0.072, 0.082],
        [-0.25, 0.081, 0.084],
        [-0.215, 0.066, 0.07],
        [-0.189, 0.074, 0.082],
        [-0.116, 0.082, 0.092, -0.011],
        [-0.052, 0.073, 0.08],
        [0.017, 0.074, 0.079],
      ],
      folds,
    )
    loft(
      shin,
      boots,
      [
        [-0.408, 0.079, 0.147, 0.053],
        [-0.368, 0.079, 0.148, 0.061],
        [-0.339, 0.072, 0.117, 0.036],
        [-0.284, 0.068, 0.086],
        [-0.252, 0.077, 0.084],
      ],
      { power: 0.6, sides: 12 },
    )
    loft(
      shin,
      black,
      [
        [-0.433, 0.078, 0.148, 0.056],
        [-0.401, 0.081, 0.151, 0.056],
      ],
      { power: 0.61, sides: 12 },
    )
    if (!zombie)
      for (let i = 0; i < 3; i++)
        box(shin, strap, 0, -0.289 - i * 0.023, 0.089 + i * 0.018, 0.09, 0.011, 0.012)
    batch(shin)
    const arm = group(body, s * 0.219, 0.511, 0)
    arm.name = 'arm' + s
    const short = v === 3 || (v === 2 && s > 0)
    if (short) rod(arm, skin, [0, -0.18, 0], [0, -0.344, 0], 0.06, 0.052)
    loft(
      arm,
      jacket,
      [
        [short ? -0.218 : -0.35, 0.064, 0.069],
        [short ? -0.189 : -0.315, 0.072, 0.079],
        [short ? -0.175 : -0.257, 0.065, 0.074],
        [-0.15, 0.078, 0.087],
        [-0.059, 0.089, 0.097],
        [0.021, 0.085, 0.087],
        [0.066, 0.063, 0.067],
        [0.082, 0.027, 0.031],
      ],
      folds,
    )
    if (!zombie) {
      cyl(arm, finish('leather', 0x64462c), 0, -0.183, 0, 0.083, 0.023)
      box(arm, strap, s * 0.081, -0.082, 0, 0.018, 0.083, 0.072, 0.007)
    }
    batch(arm)
    const fore = group(arm, 0, -0.322, 0)
    fore.name = 'fore'
    loft(
      fore,
      short ? skin : jacket,
      [
        [-0.268, 0.047, 0.048],
        [-0.244, 0.054, 0.061],
        [-0.213, 0.049, 0.061],
        [-0.172, 0.063, 0.067],
        [-0.131, 0.057, 0.066],
        [-0.077, 0.069, 0.078],
        [0.014, 0.065, 0.07],
        [0.042, 0.042, 0.048],
      ],
      short ? { sides: 12 } : folds,
    )
    if (!short) cyl(fore, zombie ? jacket : strap, 0, -0.254, 0, 0.055, 0.049, 0.061)
    loft(
      fore,
      glove,
      [
        [-0.362, 0.03, 0.031, 0.011],
        [-0.331, 0.048, 0.054, 0.011],
        [-0.282, 0.039, 0.044],
        [-0.266, 0.036, 0.036],
      ],
      { power: 0.69, sides: 10 },
    )
    oval(fore, glove, -s * 0.043, -0.316, 0.028, 0.022, 0.039, 0.026)
    if (zombie) {
      for (let i = -1; i <= 1; i++) {
        rod(fore, skin, [i * 0.023, -0.342, 0.006], [i * 0.028, -0.404 + i * 0.009, 0.024], 0.013, 0.009)
      }
    }
    batch(fore)
  }
  group(body).name = 'grip'
}
function rigParts(g) {
  return {
    body: g.getObjectByName('body'),
    grip: g.getObjectByName('grip'),
    limbs: sides.map((s) => {
      const thigh = g.getObjectByName('thigh' + s),
        arm = g.getObjectByName('arm' + s)
      return { thigh, arm, shin: thigh.getObjectByName('shin'), fore: arm.getObjectByName('fore'), s }
    }),
  }
}

// Solve both joints in torso space. Keep the elbow below and outside the
// shoulder-to-grip line, including during recoil and reload.
const down = new T.Vector3(0, -1, 0),
  aim = new T.Vector3(),
  pole = new T.Vector3(),
  elbow = new T.Vector3(),
  inverse = new T.Quaternion()
function reach(arm, fore, s, grip, melee, offset) {
  aim.set(0.019 * s, melee ? offset : -0.013, melee ? 0 : offset)
  aim.applyQuaternion(grip.quaternion).add(grip.position).sub(arm.position)
  const d = Math.min(0.641, aim.length())
  aim.normalize()
  pole.set(s * 0.48, -1, -0.2)
  pole.addScaledVector(aim, -pole.dot(aim)).normalize()
  elbow
    .copy(aim)
    .multiplyScalar(d * 0.5)
    .addScaledVector(pole, Math.sqrt(0.322 ** 2 - (d * 0.5) ** 2))
  arm.quaternion.setFromUnitVectors(down, elbow.normalize())
  inverse.copy(arm.quaternion).invert()
  aim.multiplyScalar(d).addScaledVector(elbow, -0.322).applyQuaternion(inverse)
  fore.quaternion.setFromUnitVectors(down, aim.normalize())
}
const silhouette = canvasMap(96, 192, (c) => {
  c.filter = 'blur(5px)'
  c.fillStyle = '#fff'
  for (const [x, y, w, h] of [
    [48, 34, 13, 15],
    [48, 76, 21, 36],
    [23, 74, 7, 24],
    [70, 77, 8, 26],
    [38, 129, 7, 53],
    [59, 131, 8, 51],
  ]) {
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, 2 * PI)
    c.fill()
  }
})
function castShadow(o, a, fall) {
  let power = 0,
    x = 0,
    z = 0
  for (const l of lamps) {
    const dx = a.x - l.x,
      dz = a.z - l.y
    const f = Math.max(0, 1 - (dx * dx + dz * dz) / (l.z * l.z)) * Math.abs(l.w)
    x += dx * f * f
    z += dz * f * f
    power += f * f
  }
  if (a.x < 14 && a.z < 8) {
    x = a.x - 8
    z = a.z - 1
    power = 0.61
  }
  const mag = Math.hypot(x, z)
  const length = Math.min(3.8, 1 + mag / (power + 0.2))
  const dir = Math.atan2(x, z) - o.root.rotation.y
  const cast = o.cast
  cast.rotation.set(-PI / 2, dir + PI, 0, 'YXZ')
  cast.position.set(Math.sin(dir) * length * 0.39, 0.014, Math.cos(dir) * length * 0.39)
  cast.scale.set(1.29, length, 1)
  cast.material.opacity = Math.min(0.72, power * 0.72 + 0.13) * (1 - fall)
}
export class Actor {
  constructor(scene, a, second) {
    this.root = group(scene)
    this.shadow = decal(this.root, cloud, 0x030208, 0, 0.015, 0, 1.35, 0.87, 0.87)
    this.cast = decal(this.root, silhouette, 0x07050c, 0, 0.013, 0, 1, 1, 0.7)
    this.pivot = group(this.root)
    const key = a.monster ? a.variant : second ? 'partner' : 'player'
    if (!rigs.has(key)) {
      const model = group(this.pivot)
      makeRig(model, a, second)
      model.removeFromParent()
      rigs.set(key, model)
    }
    this.model = rigs.get(key).clone()
    this.model.scale.setScalar(a.monster ? 1.034 + 0.019 * (a.variant % 4) : 1.095)
    this.pivot.add(this.model)
    Object.assign(this, rigParts(this.model))
  }
  update(a, t) {
    const { body, grip, limbs } = this
    const run = Math.min(a.speed / (a.monster ? 1.4 : 3.4), 1),
      phase = a.step
    const fall = Math.min(1, a.dead * 3.5)
    this.root.position.set(a.x, 0, a.z)
    this.root.rotation.y = a.hp <= 0 ? a.fall : a.angle
    this.pivot.rotation.x = fall * 1.596
    this.pivot.position.y = 0.188 * fall
    this.model.position.y =
      this.model.scale.y * 0.811 +
      (1 - fall) * (0.033 * run * Math.cos(2 * phase) + 0.011 * Math.sin(t * 3 + a.x))
    this.shadow.scale.y = 1.12 + fall * 2.2
    this.shadow.position.z = fall * 0.94
    castShadow(this, a, fall)
    const armed = !!a.weapon,
      melee = weapons[a.weapon]?.melee
    if (a.weapon !== this.weapon) {
      grip.clear()
      if (armed) firearm(grip, a.weapon)
      this.weapon = a.weapon
    }
    body.rotation.x =
      (a.monster ? 0.26 + 0.049 * a.variant : 0.12) +
      0.1 * run -
      0.27 * a.hit -
      0.08 * a.kick +
      0.05 * Math.sin(t * 3)
    body.rotation.z = a.monster ? 0.13 * Math.sin(a.step / 2 + a.variant) : 0.03 * run * Math.cos(phase)
    body.rotation.y = melee ? a.kick * 2 - 0.5 : armed ? -0.155 : 0.16 * run * Math.sin(phase)
    if (a.hp <= 0) {
      body.rotation.x = 0
      body.rotation.y = 0.29 * Math.sin(3 * a.z)
      body.rotation.z = 0.21 * Math.cos(a.x)
    }
    const pistol = a.weapon === 'Pistol' || a.weapon === 'Revolver'
    grip.position.set(
      -0.064,
      (melee ? 0.316 : 0.508) - a.kick * 0.049,
      (melee ? 0.363 : pistol ? 0.483 : 0.345) - a.kick * 0.098,
    )
    grip.rotation.set(
      melee ? 0.52 + a.kick * 1.25 : a.loading ? -0.88 : -body.rotation.x - a.kick * 0.27,
      melee ? 0 : 0.155,
      melee ? 0.32 : 0,
      'YXZ',
    )
    for (const { thigh, shin, arm, fore, s } of limbs) {
      const swing = s * Math.sin(phase) * run
      thigh.rotation.x = -0.155 - 0.55 * swing - 0.066 * run + s * 0.089 * (1 - run)
      thigh.rotation.z = s * (0.09 - 0.045 * run)
      shin.rotation.x = 0.29 + Math.max(0, s * Math.cos(phase)) * 1.04 * run
      fore.rotation.set(0, 0, 0)
      arm.rotation.z = s * 0.14
      arm.rotation.y = 0
      if (a.monster) {
        arm.rotation.x =
          -0.54 + swing * 0.51 - a.kick * 1.19 - (a.variant % 2) * 0.43 + 0.31 * Math.sin(a.variant + s)
        arm.rotation.z = s * (0.24 + 0.14 * Math.sin(phase))
        fore.rotation.x = -0.51 + 0.21 * Math.sin(a.variant + s * phase)
      } else if (armed) {
        const offset = s < 0 ? 0 : melee ? 0.128 : pistol ? 0.05 : a.weapon === 'SMG' ? 0.201 : 0.231
        reach(arm, fore, s, grip, melee, offset)
      } else {
        arm.rotation.x = 0.59 * swing + 0.11
        fore.rotation.x = -0.32 - run * 0.8
      }
      if (a.hp <= 0) {
        const side = Math.sin(a.x * 2 + s * 1.6)
        arm.rotation.set(-0.066, 0, s * (0.928 + 0.744 * side))
        fore.rotation.set(0.17, 0, s * (0.82 - 0.32 * side))
        thigh.rotation.set(0.137, 0, s * (0.271 + 0.209 * side))
        shin.rotation.set(-0.117, 0, s * side * 0.3)
      }
    }
  }
}
