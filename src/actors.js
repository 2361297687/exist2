import * as T from 'three'
import { group, decal, cloud, canvasMap, PI } from './art.js'
import { lamps } from './surfaces.js'
import { firearm } from './gear.js'
import { weapons } from './game.js'
import { dress } from './people.js'
import { wrap } from './motion.js'

const down = new T.Vector3(0, -1, 0),
  aim = new T.Vector3(),
  pole = new T.Vector3(),
  joint = new T.Vector3()
const inverse = new T.Quaternion(),
  end = new T.Quaternion(),
  basis = new T.Quaternion(),
  angles = new T.Euler()
const tau = PI * 2
const clamp = (v, a, b) => Math.max(a, Math.min(v, b))

// Two-link inverse kinematics. The pole controls which way the joint bends.
// Orient the ankle or wrist separately so the sole or palm stays in contact.
function solve(a, b, tip, length, lower) {
  const d = clamp(aim.length(), Math.abs(length - lower) + 0.001, length + lower - 0.0001)
  aim.normalize()
  const along = (length * length - lower * lower + d * d) / (2 * d)
  pole.addScaledVector(aim, -pole.dot(aim)).normalize()
  joint
    .copy(aim)
    .multiplyScalar(along)
    .addScaledVector(pole, Math.sqrt(Math.max(0, length * length - along * along)))
  a.quaternion.setFromUnitVectors(down, joint.normalize())
  inverse.copy(a.quaternion).invert()
  aim.multiplyScalar(d).addScaledVector(joint, -length).applyQuaternion(inverse)
  b.quaternion.setFromUnitVectors(down, aim.normalize())
  tip.quaternion.copy(b.quaternion).invert().multiply(inverse).multiply(end)
}
function reach(limb, grip, melee, offset) {
  const { arm, fore, hand, s } = limb
  aim.set(0.021 * s, melee ? offset : -0.013, melee ? 0 : offset)
  aim.applyQuaternion(grip.quaternion).add(grip.position).sub(arm.position)
  pole.set(s * 0.47, -1, -0.24)
  end.copy(grip.quaternion)
  if (!melee && offset > 0.12) end.multiply(basis.setFromEuler(angles.set(0, 0, -s * 1.26)))
  solve(arm, fore, hand, 0.302, 0.324)
}

function lowerBody(actor, a, g, t, fall) {
  const { pelvis, limbs, model } = actor
  const phase = g.phase * tau,
    weight = g.weight
  const stride = Math.cos(phase),
    shift = Math.sin(phase),
    sway = weight * shift
  const side = g.side,
    front = g.front
  const limp = a.monster ? 0.025 * Math.sin(a.variant + phase) : 0
  const crouch = weight * (0.021 + 0.024 * Math.cos(2 * phase - 1.41))
  const breath = 0.003 * Math.sin(t * 2.66 + a.x)
  let height = 0.898 - crouch + breath + (limp - 0.025) * Number(!!a.monster)
  pelvis.position.set((-0.033 * sway + 0.018 * g.bank) * (1 - fall), 0, 0)
  pelvis.rotation.set(0.026 * weight, -0.122 * stride * weight * front, 0.052 * sway + 0.026 * side, 'YXZ')
  basis.copy(pelvis.quaternion).invert()
  const c = Math.cos(g.hips),
    sn = Math.sin(g.hips)
  for (let i = 0; i < 2; i++) {
    const f = g.feet[i],
      l = limbs[i]
    const dx = f.x - a.x,
      dz = f.z - a.z
    const hip = aim.copy(l.thigh.position).applyQuaternion(pelvis.quaternion).add(pelvis.position)
    l.x = dx * c - dz * sn
    l.z = dx * sn + dz * c
    const d = (l.x - hip.x) ** 2 + (l.z - hip.z) ** 2
    const ankle = 0.09 + f.height
    height = Math.min(height, ankle - hip.y + Math.sqrt(Math.max(0.461, 0.856 ** 2 - d)))
  }
  // Smooth the hip response to short or asymmetric strides, especially
  // when the mouse swings through a large angle between two footfalls.
  const delta = clamp(t - (actor.lastPose ?? t), 0, 0.1)
  actor.lastPose = t
  const target = height
  height = actor.hipHeight ?? target
  height += (target - height) * (1 - Math.exp(-delta * 28))
  actor.hipHeight = height
  model.position.y = height * (1 - fall) + 0.882 * fall
  for (let i = 0; i < 2; i++) {
    const f = g.feet[i],
      l = limbs[i],
      { s, thigh, shin, foot } = l
    aim.set(l.x - pelvis.position.x, 0.09 + f.height - height, l.z)
    aim.applyQuaternion(basis).sub(thigh.position)
    pole.set(0.164 * s + 0.31 * side, 0, 1)
    end.setFromEuler(angles.set(f.pitch, wrap(f.angle - g.hips), 0, 'YXZ')).premultiply(basis)
    solve(thigh, shin, foot, 0.43, 0.43)
    if (fall) {
      const bend = Math.sin(a.x * 2 + s * 1.6)
      thigh.quaternion.slerp(end.setFromEuler(angles.set(0.141, 0, s * (0.33 + 0.182 * bend))), fall)
      shin.quaternion.slerp(end.setFromEuler(angles.set(-0.12, 0, s * bend * 0.19)), fall)
      foot.quaternion.slerp(end.setFromEuler(angles.set(0.73, s * 0.56, 0)), fall)
    }
  }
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
  constructor(scene, a, second, material) {
    this.root = group(scene)
    this.shadow = decal(this.root, cloud, 0x030208, 0, 0.015, 0, 1.31, 0.86, 0.83)
    this.cast = decal(this.root, silhouette, 0x07050c, 0, 0.013, 0, 1, 1, 0.7)
    this.pivot = group(this.root)
    Object.assign(this, dress(this.pivot, material, a.monster ? a.variant : -1, second))
    this.grip = group(this.body)
  }
  dispose() {
    this.root.removeFromParent()
    this.shadow.material.dispose()
    this.cast.material.dispose()
    this.model.skeleton.dispose()
  }
  update(a, t) {
    const { body, head, grip, limbs, pelvis } = this
    const g = a.pose,
      zombie = a.monster,
      phase = g.phase * tau,
      weight = g.weight
    const sway = Math.sin(phase) * weight,
      bob = Math.cos(phase * 2) * weight
    const fall = Math.min(1, a.dead * 3.5)
    this.root.position.set(a.x, 0, a.z)
    this.root.rotation.y = g.hips + (a.hp <= 0 ? wrap(a.fall - g.hips) * fall : 0)
    this.pivot.rotation.x = fall * 1.596
    this.pivot.position.y = 0.188 * fall
    this.shadow.scale.y = 1.31 + fall * 2.2
    this.shadow.position.z = fall * 0.94
    castShadow(this, a, fall)
    lowerBody(this, a, g, t, fall)

    const armed = !!a.weapon,
      w = weapons[a.weapon],
      melee = w?.melee
    if (a.weapon !== this.weapon) {
      grip.clear()
      if (armed) firearm(grip, a.weapon)
      this.weapon = a.weapon
    }
    const reload = a.loading && w?.reload ? Math.sin((PI * a.loading) / w.reload) : 0
    const breath = Math.sin(t * 2.6 + 0.61 * a.x)
    const slouch = zombie ? 0.234 + 0.047 * a.variant + 0.063 * Math.cos(phase + a.variant) : 0.091
    const lean =
      slouch +
      0.119 * weight * g.front +
      0.013 * breath +
      0.013 * bob -
      0.26 * a.hit +
      (zombie ? 0.24 : -0.073) * a.kick
    const yaw = wrap(g.aim - g.hips)
    const twist = melee
      ? 2.08 * a.kick - 0.58
      : armed
        ? -0.166 + 0.048 * sway
        : -0.17 * weight * Math.cos(phase)
    const bank =
      -0.093 * g.side * weight +
      0.049 * sway -
      0.084 * g.bank +
      (zombie ? 0.093 * Math.sin(phase * 0.5 + a.variant) : 0)
    body.quaternion
      .copy(pelvis.quaternion)
      .invert()
      .multiply(end.setFromEuler(angles.set(lean, yaw + twist, bank, 'YXZ')))
    if (fall)
      body.quaternion.slerp(
        end.setFromEuler(angles.set(0, 0.29 * Math.sin(3 * a.z), 0.21 * Math.cos(a.x))),
        fall,
      )
    head.rotation.set(
      -lean * (zombie ? 0.52 : 0.91) + 0.016 * breath + 0.184 * reload,
      -twist * 0.78,
      -bank * 0.67 + (zombie ? 0.147 * Math.sin(2 + a.variant) + 0.092 * sway : 0),
      'YXZ',
    )
    const pistol = a.weapon === 'Pistol' || a.weapon === 'Revolver'
    grip.position.set(
      -0.061 - 0.031 * reload,
      (melee ? 0.293 : 0.382) + 0.012 * bob - 0.048 * a.kick - 0.051 * reload,
      (melee ? 0.338 : pistol ? 0.461 : 0.326) - 0.109 * a.kick - 0.068 * reload,
    )
    if (melee) grip.rotation.set(0.51 + a.kick * 1.26, 0, 0.33, 'YXZ')
    else {
      // Counter-rotate the weapon against torso lean and shoulder sway.
      grip.quaternion
        .copy(body.quaternion)
        .invert()
        .multiply(inverse.copy(pelvis.quaternion).invert())
        .multiply(end.setFromEuler(angles.set(-0.69 * reload - 0.244 * a.kick, yaw, 0.51 * reload, 'YXZ')))
    }
    for (const l of limbs) {
      const { s, arm, fore, hand } = l
      if (armed) {
        const offset = s < 0 ? 0 : melee ? 0.119 : pistol ? 0.046 : a.weapon === 'SMG' ? 0.19 : 0.221
        reach(l, grip, melee, offset)
      } else {
        const swing = -s * Math.cos(phase) * weight
        if (zombie) {
          const drift = 0.22 * Math.sin(t * 3.4 + s + a.variant)
          arm.rotation.set(
            -0.48 - 0.135 * (a.variant % 3) + 0.45 * swing + drift - 1.18 * a.kick,
            s * 0.118,
            s * (0.216 + drift * 0.58),
          )
          fore.rotation.set(-0.412 - 0.27 * drift - 0.13 * a.kick, 0, -s * 0.14)
          hand.rotation.set(0.38 + 0.23 * sway, s * 0.12, -s * 0.096)
        } else {
          arm.rotation.set(
            0.164 + 0.58 * swing * g.front,
            s * 0.05,
            s * (0.15 + 0.066 * weight) + 0.211 * g.side * swing,
          )
          fore.rotation.set(-0.39 - 0.81 * weight + 0.11 * swing, 0, -s * 0.104)
          hand.rotation.set(-0.057, 0, 0)
        }
      }
      if (fall) {
        const side = Math.sin(a.x * 2 + s * 1.6)
        arm.quaternion.slerp(end.setFromEuler(angles.set(-0.066, 0, s * (0.928 + 0.744 * side))), fall)
        fore.quaternion.slerp(end.setFromEuler(angles.set(0.17, 0, s * (0.82 - 0.32 * side))), fall)
      }
    }
  }
}
