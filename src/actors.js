import { group, box, cyl, rod, oval, batch, decal, cloud, PI } from './art.js'
import { weapons } from './game.js'

const steel = 0x31343c,
  black = 0x161518,
  wood = 0x985132
const models = new Map()
export function firearm(parent, name) {
  if (models.has(name)) {
    const copy = models.get(name).clone()
    parent.add(copy)
    return copy
  }
  const g = group(parent)
  if (weapons[name].melee) {
    cyl(g, wood, 0, 0.32, 0, 0.025, 1.05, 0.045)
    if (name === 'Bat') cyl(g, 0xd1974f, 0, 0.68, 0, 0.047, 0.48, 0.069)
    else box(g, 0xa93928, 0, 0.81, 0.058, 0.075, 0.18, 0.29, 0.02)
    for (let i = 0; i < 5; i++) cyl(g, black, 0, i * 0.025, 0, 0.033, 0.021)
  } else {
    const pistol = ['Pistol', 'Revolver'].includes(name),
      shotgun = name === 'Shotgun'
    const length = pistol ? 0.28 : name === 'SMG' ? 0.48 : 1.02
    const start = pistol ? -0.055 : shotgun ? -0.42 : -0.27
    box(g, black, 0, -0.064, 0, 0.068, 0.2, 0.077).rotation.x = 0.28
    box(g, steel, 0, 0.041, 0.072, 0.082, 0.105, pistol ? 0.24 : 0.35, 0.015)
    box(g, 0x626064, 0, 0.097, 0.066, 0.05, 0.014, 0.205)
    rod(g, steel, [0, 0.043, 0.12], [0, 0.043, start + length], 0.025)
    if (!pistol) {
      rod(g, shotgun ? wood : black, [0, 0.02, -0.08], [0, -0.03, start], 0.035, 0.072)
      box(g, shotgun ? wood : steel, 0, 0.002, 0.29, 0.086, 0.07, 0.19)
      if (!shotgun) box(g, black, 0, -0.09, 0.155, 0.049, 0.27, 0.065).rotation.x = -0.15
      if (name === 'LMG') box(g, 0x565140, 0, -0.086, 0.14, 0.2, 0.2, 0.18)
      if (name === 'Carbine') rod(g, black, [0, 0.144, -0.06], [0, 0.144, 0.18], 0.04)
    } else if (name === 'Revolver') rod(g, 0x74716e, [0, 0.04, 0.02], [0, 0.04, 0.13], 0.063)
    box(g, black, 0, 0.078, start + length - 0.03, 0.017, 0.06, 0.03)
  }
  batch(g)
  models.set(name, g)
  return g
}
const jackets = [0x48424a, 0x2f3640, 0x675757, 0x8b8b84, 0x493c31, 0x3e4541]
const heads = [0x999084, 0x85766c, 0x63534b]
const rigs = new Map()
function makeRig(g, a, second) {
  const zombie = a.monster
  const jacket = zombie ? jackets[a.variant] : second ? 0x42729a : 0xcb7620
  const skin = zombie ? heads[a.variant % 3] : 0xb77951
  const trousers = zombie ? 0x29272a : 0x515555
  const glove = zombie ? skin : 0x2b2322
  const body = group(g)
  oval(body, jacket, 0, 0.33, 0, 0.241, 0.37, 0.163)
  oval(body, jacket, 0, 0.49, 0.01, 0.285, 0.19, 0.17)
  oval(body, trousers, 0, 0.024, 0, 0.185, 0.147, 0.15)
  cyl(body, skin, 0, 0.657, 0.048, 0.091, 0.16)
  oval(body, skin, 0, 0.816, 0.09, 0.139, 0.185, 0.16)
  oval(body, skin, 0, 0.756, 0.136, 0.122, 0.112, 0.116)
  oval(body, skin, 0, 0.794, 0.25, 0.03, 0.041, 0.028)
  for (const s of [-1, 1]) {
    oval(body, 0x241d1a, s * 0.062, 0.837, 0.226, 0.036, 0.018, 0.024)
    oval(body, skin, s * 0.137, 0.784, 0.093, 0.026, 0.046, 0.033)
  }
  if (zombie) {
    if (a.variant !== 3) oval(body, 0x312928, 0, 0.9, 0.068, 0.147, 0.121, 0.165)
    for (let i = 0; i < 6; i++)
      oval(body, 0x4b1217, 0.066 * Math.sin(i * 5), 0.56 - i * 0.043, 0.163, 0.046, 0.056, 0.02)
    box(body, 0x582324, 0, 0.712, 0.236, 0.089, 0.026, 0.015)
  } else {
    // Ribbed cap, hood, straps and field pack
    oval(body, 0x3e3632, 0, 0.74, 0.145, 0.136, 0.087, 0.107)
    oval(body, 0x4e4c49, 0, 0.921, 0.075, 0.158, 0.133, 0.176)
    const cuff = cyl(body, 0x414041, 0, 0.882, 0.075, 0.164, 0.069)
    cuff.scale.z *= 1.1
    cuff.rotation.x = -0.12
    oval(body, second ? 0x6e96a7 : 0xf4aa40, 0, 0.605, -0.042, 0.24, 0.102, 0.22)
    oval(body, 0x624a35, 0, 0.657, -0.058, 0.176, 0.061, 0.151)
    box(body, 0x363537, 0, 0.36, -0.222, 0.389, 0.554, 0.206, 0.058)
    box(body, 0x55514b, 0, 0.39, -0.328, 0.286, 0.269, 0.06, 0.028)
    box(body, 0x333030, 0, 0.233, -0.342, 0.33, 0.155, 0.068, 0.024)
    box(body, 0xaba495, 0, 0.385, -0.365, 0.094, 0.032, 0.012)
    for (const s of [-1, 1]) {
      rod(body, 0x2d2826, [s * 0.154, 0.56, -0.224], [s * 0.18, 0.616, 0.101], 0.042)
      rod(body, 0x362f28, [s * 0.18, 0.618, 0.098], [s * 0.157, 0.088, 0.111], 0.032)
      box(body, 0x282622, s * 0.115, 0.36, -0.36, 0.027, 0.473, 0.019)
      cyl(body, 0x858071, s * 0.2, 0.265, -0.236, 0.049, 0.222)
      cyl(body, black, s * 0.2, 0.39, -0.236, 0.043, 0.047)
    }
    box(body, 0x362414, 0, 0.339, 0.165, 0.013, 0.51, 0.012)
    for (let i = 0; i < 3; i++) box(body, 0x857762, 0, 0.242 + i * 0.069, -0.389, 0.275, 0.015, 0.009)
  }
  batch(body)

  for (const s of [-1, 1]) {
    const thigh = group(g, s * 0.115, 0, 0)
    cyl(thigh, trousers, 0, -0.185, 0, 0.081, 0.405, 0.112)
    oval(thigh, trousers, 0, -0.38, 0, 0.084, 0.089, 0.099)
    if (!zombie) box(thigh, 0x504c3f, s * 0.077, -0.239, 0, 0.06, 0.18, 0.17, 0.021)
    batch(thigh)
    const shin = group(thigh, 0, -0.38, 0)
    cyl(shin, trousers, 0, -0.16, 0, 0.068, 0.352, 0.082)
    cyl(shin, 0x392a25, 0, -0.297, 0, 0.084, 0.156, 0.076)
    box(shin, zombie ? black : 0x482b20, 0, -0.368, 0.047, 0.163, 0.131, 0.266, 0.045)
    box(shin, black, 0, -0.417, 0.047, 0.162, 0.031, 0.26)
    batch(shin)
    const arm = group(body, s * 0.26, 0.494, 0)
    oval(arm, jacket, 0, -0.041, 0, 0.103, 0.142, 0.108)
    cyl(arm, jacket, 0, -0.164, 0, 0.075, 0.295, 0.088)
    if (!zombie) cyl(arm, 0x65452c, 0, -0.251, 0, 0.082, 0.032)
    batch(arm)
    const fore = group(arm, 0, -0.3, 0)
    cyl(fore, jacket, 0, -0.122, 0, 0.062, 0.262, 0.077)
    cyl(fore, black, 0, -0.234, 0, 0.068, 0.052)
    oval(fore, glove, 0, -0.308, 0.014, 0.067, 0.087, 0.071)
    batch(fore)
  }
  const grip = group(body)
  grip.name = 'grip'
}
function rigParts(g) {
  const [body, ...legs] = g.children
  return {
    body,
    grip: g.getObjectByName('grip'),
    limbs: legs.map((thigh, i) => {
      const arm = body.children[i + 1]
      return { thigh, shin: thigh.children[1], arm, fore: arm.children[1], s: i ? 1 : -1 }
    }),
  }
}

export class Actor {
  constructor(scene, a, second) {
    this.root = group(scene)
    this.shadow = decal(this.root, cloud, 0x030208, 0, 0.015, 0, 1.35, 0.87, 0.87)
    this.pivot = group(this.root)
    const key = a.monster ? a.variant : second ? 'partner' : 'player'
    if (!rigs.has(key)) {
      const model = group(this.pivot)
      makeRig(model, a, second)
      model.removeFromParent()
      rigs.set(key, model)
    }
    this.model = rigs.get(key).clone()
    this.model.scale.setScalar(a.monster ? 1.055 : 1.09)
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
    this.pivot.rotation.x = fall * 1.55
    this.pivot.position.y = 0.226 * fall
    this.model.position.y = 0.877 + 0.044 * run * Math.cos(2 * phase) + 0.011 * Math.sin(t * 3 + a.x)
    this.shadow.scale.y = 1.33 + fall * 2
    const armed = !!a.weapon,
      melee = weapons[a.weapon]?.melee
    if (a.weapon !== this.weapon) {
      grip.clear()
      if (armed) firearm(grip, a.weapon)
      this.weapon = a.weapon
    }
    body.rotation.x =
      (a.monster ? 0.37 : 0.105) + 0.1 * run - 0.27 * a.hit - 0.08 * a.kick + 0.05 * Math.sin(t * 3)
    body.rotation.z = a.monster ? 0.13 * Math.sin(a.step / 2 + a.variant) : 0.03 * run * Math.cos(phase)
    body.rotation.y = melee ? a.kick * 2 - 0.5 : armed ? -0.21 : 0.16 * run * Math.sin(phase)
    if (a.hp <= 0) body.rotation.x = 0
    grip.position.set(-0.081, 0.51 - a.kick * 0.055, 0.488 - a.kick * 0.118)
    grip.rotation.set(melee ? 0.4 + a.kick : a.loading ? -0.85 : -0.174 - a.kick * 0.26, 0.21, 0)
    for (const { thigh, shin, arm, fore, s } of limbs) {
      const swing = s * Math.sin(phase) * run
      thigh.rotation.x = -0.17 - 0.6 * swing - 0.07 * run
      shin.rotation.x = 0.25 + Math.max(0, s * Math.cos(phase)) * 1.04 * run
      arm.rotation.z = s * 0.11
      arm.rotation.y = 0
      if (a.monster) {
        arm.rotation.x = -0.48 + swing * 0.49 - a.kick * 1.12 - (a.variant % 2) * 0.45
        arm.rotation.z = s * (0.24 + 0.14 * Math.sin(phase))
        fore.rotation.x = -0.414
      } else if (armed) {
        arm.rotation.y = -s * (s > 0 ? 0.67 : 0.36)
        arm.rotation.x = melee ? -0.71 - a.kick : -1.08 + (s < 0 ? 0.48 : 0.12) + a.kick * 0.37
        fore.rotation.x = melee ? -1.2 : (s < 0 ? -1.51 : -0.91) - (a.loading ? 0.65 : 0)
      } else {
        arm.rotation.x = 0.59 * swing
        fore.rotation.x = -0.32 - run * 0.8
      }
      if (a.hp <= 0) {
        arm.rotation.set(-0.14, 0, s * (1.1 + 0.34 * Math.sin(a.x)))
        fore.rotation.x = -0.1
        thigh.rotation.set(0, 0, s * 0.35)
        shin.rotation.x = 0.05
      }
    }
  }
}
