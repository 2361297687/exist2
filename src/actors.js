import { infectedPose, infectedArm } from './infectedPose.js'
import { impactFrame } from './impact.js'
import { landingPose, release, restingHeight } from './fallPose.js'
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
const identity = new T.Quaternion()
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

function lowerBody(actor, a, g, t, fall, stance, response) {
  const { pelvis, limbs, model } = actor
  const weight = g.weight,
    side = g.side
  const crouch = weight * (0.049 - 0.043 * g.stepLift) + 0.022 * Math.abs(g.bank)
  const breath = 0.003 * Math.sin(t * 2.66)
  const fold = (0.35 - 0.246 * (a.impact?.strength ?? 0)) * (response?.buckle ?? 0)
  // A crouched attacker is already low, so its knees have less travel.
  const crouched = stance?.crouch ?? 0
  let height = 0.899 - crouch + breath - crouched - fold * (1 - 1.83 * crouched)
  pelvis.position.set((-0.031 * g.load + 0.022 * g.bank) * (1 - fall), 0, 0)
  // The hip on the reaching side leads, while the opposite shoulder follows.
  pelvis.rotation.set(
    0.021 * weight,
    0.144 * g.drive + 0.056 * g.passing * side,
    0.047 * g.load + 0.025 * side,
    'YXZ',
  )
  if (fall) pelvis.quaternion.slerp(identity, fall)
  basis.copy(pelvis.quaternion).invert()
  const c = Math.cos(g.hips),
    sn = Math.sin(g.hips)
  for (let i = 0; i < 2; i++) {
    const f = g.feet[i],
      l = limbs[i]
    const dx = f.x - (a.impact?.lethal ? a.impact.x : a.x),
      dz = f.z - (a.impact?.lethal ? a.impact.z : a.z)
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
  const rise = actor.landing ? release(response.t, -0.024) : fall
  model.position.y = height * (1 - rise) + 0.882 * rise
  for (let i = 0; i < 2; i++) {
    const f = g.feet[i],
      l = limbs[i],
      { s, thigh, shin, foot } = l
    aim.set(l.x - pelvis.position.x, 0.09 + f.height - height, l.z)
    aim.applyQuaternion(basis).sub(thigh.position)
    pole.set(0.164 * s + 0.31 * side, 0, 1)
    end.setFromEuler(angles.set(f.pitch, wrap(f.angle - g.hips), 0, 'YXZ')).premultiply(basis)
    solve(thigh, shin, foot, 0.43, 0.43)
    if (actor.landing) {
      const target = actor.landing.limbs[i]
      const delay = target.legDelay
      thigh.quaternion.slerp(target.thigh, release(response.t, delay))
      shin.quaternion.slerp(target.shin, release(response.t, delay + 0.041))
      foot.quaternion.slerp(target.foot, release(response.t, delay + 0.094))
      // A hard hit lifts the feet as the hips are driven backwards.
      const kick = response.sweep * a.impact.strength * (delay < 0 ? 0.47 : 0.23)
      thigh.quaternion.premultiply(
        end.setFromEuler(angles.set(kick * response.front, 0, -kick * response.side)),
      )
      shin.rotation.x -= 0.39 * kick + 0.13 * response.bounce
      // As the legs unfold, keep the sole and knee above the floor.
      // Evaluate the short bone chain locally without traversing the scene.
      if (response.t < 1) {
        const q = inverse.copy(actor.pivot.quaternion).multiply(pelvis.quaternion)
        const origin = aim.copy(pelvis.position).add(model.position).applyQuaternion(actor.pivot.quaternion).y
        const hip = origin + aim.copy(thigh.position).applyQuaternion(q).y
        const knee = hip + aim.copy(shin.position).applyQuaternion(q.multiply(thigh.quaternion)).y
        const ankle = knee + aim.copy(foot.position).applyQuaternion(q.multiply(shin.quaternion)).y
        actor.pivot.position.y = Math.max(actor.pivot.position.y, 0.087 - knee, 0.091 - ankle)
      }
    } else if (fall) {
      const bend = Math.sin(a.x) + s * 0.6
      const lateral = s * (0.21 + 0.074 * bend)
      // Separate the legs along the ground plane after a side impact.
      const across = response?.front ?? 1,
        offset = response?.side ?? 0
      joint.set(lateral * across, -1, -lateral * offset).normalize()
      thigh.quaternion.slerp(end.setFromUnitVectors(down, joint), fall)
      shin.quaternion.slerp(end.setFromEuler(angles.set(-0.075 * across, 0, -0.123 * offset)), fall)
      foot.quaternion.slerp(end.setFromEuler(angles.set(0.65, s * 0.56, 0)), fall)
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
      weight = g.weight
    const stance = zombie ? infectedPose(a) : null
    const impact = a.impact
    if (impact !== this.lastHit) {
      this.lastHit = impact
      this.landing = impact?.lethal ? landingPose(impact) : null
    }
    const response = impact ? impactFrame(impact) : null
    const fall = response ? response.loose : Math.min(1, a.dead * 3.5)
    const recoil = response ? response.recoil * Math.min(1.48, impact.power) : 0
    const front = response?.front ?? 1,
      side = response?.side ?? 0
    const tip = response ? response.tip : fall
    const bounce = response?.bounce ?? 0
    this.root.position.set(a.x, 0, a.z)
    this.root.rotation.y = g.hips + (!zombie && a.hp <= 0 ? wrap(a.fall - g.hips) * fall : 0)
    // Rotate around the axis perpendicular to the incoming projectile.
    // Keep the original facing, so a frontal hit really throws the body back.
    const angle = tip * PI * 0.5 - 0.125 * bounce
    this.pivot.quaternion.setFromAxisAngle(joint.set(front, 0, -side), angle)
    this.pivot.position.y =
      (stance?.jump ?? 0) * (1 - fall) +
      restingHeight(side) * Math.sin(angle) +
      bounce * 0.056 +
      (response?.lift ?? 0)
    this.shadow.scale.y = 1.31 + tip * 2.19
    this.shadow.position.set(side * tip * 0.893, 0.015, front * tip * 0.893)
    this.shadow.rotation.set(-PI / 2, Math.atan2(side, front), 0, 'YXZ')
    castShadow(this, a, tip)
    lowerBody(this, a, g, t, fall, stance, response)

    const armed = !!a.weapon,
      w = weapons[a.weapon],
      melee = w?.melee
    if (a.weapon !== this.weapon) {
      grip.clear()
      if (armed) firearm(grip, a.weapon)
      this.weapon = a.weapon
    }
    const reload = a.loading && w?.reload ? Math.sin((PI * a.loading) / w.reload) : 0
    const breath = Math.sin((zombie ? a.clock : t) * 2.6)
    const yaw = wrap(g.aim - g.hips)
    let lean, twist, bank
    if (zombie) {
      lean = stance.lean + 0.052 * g.front * weight + 0.022 * breath
      twist = stance.twist + 0.062 * g.bank
      bank = stance.bank - 0.067 * g.bank
    } else {
      lean =
        0.089 + 0.106 * weight * g.front + 0.013 * breath + 0.016 * g.stepLift - 0.26 * a.hit - 0.079 * a.kick
      twist = melee ? 2.08 * a.kick - 0.58 : armed ? -0.165 - 0.091 * g.armDrive : -0.199 * g.armDrive
      bank = -0.081 * g.side * weight - 0.037 * g.load - 0.092 * g.bank
    }
    body.quaternion
      .copy(pelvis.quaternion)
      .invert()
      .multiply(end.setFromEuler(angles.set(lean, yaw + twist, bank, 'YXZ')))
    if (impact) {
      const force = recoil * (impact.lethal ? 0.46 : 0.33)
      body.quaternion.premultiply(
        end.setFromEuler(angles.set(front * force, impact.spin * recoil, -side * force, 'YXZ')),
      )
    }
    if (this.landing) {
      body.quaternion.slerp(this.landing.body, fall)
      const lag = response.sweep * (1 - fall) * (0.27 - 0.49 * impact.strength)
      body.quaternion.premultiply(
        end.setFromEuler(angles.set(lag * front, impact.spin * response.sweep * 0.44, -lag * side)),
      )
    } else if (fall)
      body.quaternion.slerp(
        end.setFromEuler(angles.set(-0.032 * front, 0.23 * (impact?.spin ?? 0), 0.041 * side)),
        fall,
      )
    head.rotation.set(
      -lean * (zombie ? 0.54 : 0.91) +
        0.014 * breath +
        0.17 * reload +
        (stance?.nod ?? 0) +
        0.21 * front * recoil,
      -twist * 0.74 + 0.14 * g.bank,
      -bank * 0.6 - 0.19 * side * recoil + (zombie ? 0.124 * Math.sin(2 + a.variant) : 0),
      'YXZ',
    )
    if (this.landing) {
      head.quaternion.slerp(this.landing.head, release(response.t, 0.093))
      head.rotation.x += 0.17 * front * bounce
      head.rotation.z -= 0.17 * side * bounce
    } else if (fall)
      head.quaternion.slerp(end.setFromEuler(angles.set(0.042, 0.46 * Math.cos(a.x), -0.094)), fall)

    const pistol = a.weapon === 'Pistol' || a.weapon === 'Revolver'
    grip.position.set(
      -0.061 - 0.029 * reload + 0.016 * g.load - 0.023 * g.bank,
      (melee ? 0.293 : 0.382) + 0.019 * (g.stepLift - 0.48 * weight) - 0.048 * a.kick - 0.051 * reload,
      (melee ? 0.338 : pistol ? 0.461 : 0.326) - 0.109 * a.kick - 0.068 * reload - 0.033 * Math.abs(g.bank),
    )
    if (melee) grip.rotation.set(0.51 + a.kick * 1.26, 0, 0.33, 'YXZ')
    else if (armed) {
      // The hands share a grip frame. Body sway does not move the aim ray.
      const gunYaw = wrap(g.gun - g.hips)
      grip.quaternion
        .copy(body.quaternion)
        .invert()
        .multiply(inverse.copy(pelvis.quaternion).invert())
        .multiply(
          end.setFromEuler(
            angles.set(-0.69 * reload - 0.244 * a.kick, gunYaw, 0.51 * reload - 0.06 * g.bank, 'YXZ'),
          ),
        )
    }
    for (const l of limbs) {
      const { s, arm, fore, hand } = l
      if (armed) {
        const offset = s < 0 ? 0 : melee ? 0.119 : pistol ? 0.046 : a.weapon === 'SMG' ? 0.19 : 0.221
        reach(l, grip, melee, offset)
      } else if (zombie) {
        infectedArm(l, g, stance)
        if (this.landing) {
          const target = this.landing.limbs[s < 0 ? 0 : 1]
          const delay = target.armDelay
          const weight = release(response.t, delay)
          arm.quaternion.slerp(target.arm, weight)
          fore.quaternion.slerp(target.fore, release(response.t, delay + 0.049))
          hand.quaternion.slerp(target.hand, release(response.t, delay + 0.106))
          // The wrists trail the shoulder and relax after contact.
          const flare = (0.32 + 0.63 * impact.strength) * response.sweep * (1 - weight)
          arm.quaternion.premultiply(
            end.setFromEuler(angles.set(-0.44 * front * recoil, 0, s * flare - 0.39 * side * recoil)),
          )
          fore.quaternion.multiply(end.setFromEuler(angles.set(-0.34 * flare, 0, s * 0.16 * bounce)))
        } else {
          arm.rotation.x -= 0.39 * recoil * front
          arm.rotation.z -= 0.365 * side * recoil
        }
      } else {
        const swing = -s * g.armDrive
        arm.rotation.set(
          0.167 + 0.715 * swing + 0.086 * s * g.bank,
          s * 0.054 - 0.18 * g.bank,
          s * (0.146 + 0.083 * weight) + 0.207 * g.passing - 0.071 * g.bank,
          'YXZ',
        )
        fore.rotation.set(-0.352 - 0.751 * weight + 0.217 * swing, 0, -s * 0.106)
        hand.rotation.set(-0.063 + 0.11 * swing, 0, -0.067 * g.bank)
      }
      if (fall && !this.landing) {
        // At rest the impact axis points into the ground. The higher
        // shoulder needs more reach down than the one under the body.
        const spread = 0.41 * Math.sin(a.x + s * 2.37) - 0.32
        basis.copy(pelvis.quaternion).multiply(body.quaternion)
        const normal = pole.set(side, 0, front)
        const y = this.pivot.position.y - aim.copy(arm.position).applyQuaternion(basis).dot(normal)
        const drop = clamp((y - 0.074) / 0.626, -0.36, 0.78)
        joint
          .set(s * front, spread, -s * side)
          .setLength(Math.sqrt(1 - drop * drop))
          .addScaledVector(normal, drop)
          .applyQuaternion(basis.invert())
        arm.quaternion.slerp(end.setFromUnitVectors(down, joint), fall)
        fore.quaternion.slerp(end.setFromEuler(angles.set(-0.072, 0, s * 0.16)), fall)
        hand.quaternion.slerp(identity, fall)
      }
    }
  }
}
