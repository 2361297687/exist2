import { applyMotion } from './characterAnimation.js'
import { reloadFrame } from './reload.js'
import { infectedPose, infectedArm } from './infectedPose.js'
import { impactFrame } from './impact.js'
import { CharacterBody } from './characterBody.js'
import { drawRagdoll } from './ragdoll.js'
import { capture } from './targeting.js'
import * as T from 'three'
import { group, decal, cloud, canvasMap, PI } from './art.js'
import { lamps } from './surfaces.js'
import { firearm } from './gear.js'
import { moveChain } from './sawModel.js'
import { weapons } from './game.js'
import { bindHuman } from './humanoid.js'
import { motionId } from './characterIds.js'
import { dress } from './people.js'
import { sawFrame } from './chainsaw.js'
import { meleeFrame, tools } from './melee.js'
import { gripBat } from './batGrip.js'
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

const hinge = new T.Vector3(),
  upperAxis = new T.Vector3(),
  forward = new T.Vector3()
const frame = new T.Matrix4()

// Keep the elbow/knee a hinge. Put the out-of-plane rotation on the
// shoulder/hip so the two halves bend in the same anatomical plane.
function solve(a, b, tip, length, lower, leg = false) {
  const sign = leg ? 1 : -1
  const d = clamp(aim.length(), leg ? 0.41 : 0.19, length + lower - 0.001)
  aim.normalize()
  const along = (length * length - lower * lower + d * d) / (2 * d)
  hinge.crossVectors(pole, aim).multiplyScalar(sign)
  if (hinge.lengthSq() < 1e-6) {
    hinge.set(1, 0, 0).addScaledVector(aim, -aim.x)
    if (hinge.lengthSq() < 1e-6) hinge.set(0, 0, 1)
  }
  hinge.normalize()
  pole.crossVectors(aim, hinge).multiplyScalar(sign)
  upperAxis
    .copy(aim)
    .multiplyScalar(-along)
    .addScaledVector(pole, -Math.sqrt(Math.max(0, length * length - along * along)))
    .normalize()
  forward.crossVectors(hinge, upperAxis)
  a.quaternion.setFromRotationMatrix(frame.makeBasis(hinge, upperAxis, forward))
  const cosine = (d * d - length * length - lower * lower) / (2 * length * lower)
  b.rotation.set(sign * Math.acos(clamp(cosine, -1, 1)), 0, 0)
  inverse.copy(a.quaternion).multiply(b.quaternion).invert()
  tip.quaternion.copy(inverse).multiply(end)
}

function limitRotation(bone, max) {
  const angle = bone.quaternion.angleTo(identity)
  if (angle > max) bone.quaternion.slerp(identity, 1 - max / angle)
}

// The support hand and the detachable part share one path, computed in
// weapon space. Transform the belt pickup from the chest into that frame.
const well = new T.Vector3(),
  pouch = new T.Vector3(),
  support = new T.Vector3()
function handleAmmo(grip, feed, weapon, frame) {
  feed.position.set(0, 0, 0)
  feed.rotation.z = 0
  const shell = weapon === 'Shotgun'
  feed.visible = !shell || !!frame?.shell
  if (!frame) return
  const { slide, belt, rack } = frame
  pouch.set(0.245, -0.031, 0.103).sub(grip.position).applyQuaternion(inverse.copy(grip.quaternion).invert())
  if (weapon === 'Revolver') {
    // Rotate about the cylinder axis, then swing it clear of the frame.
    const turn = frame.rotation
    feed.rotation.z = turn
    feed.position.set(0.11 * frame.cylinder + 0.044 * Math.sin(turn), 0.044 * (1 - Math.cos(turn)), 0)
    support.set(0.144, 0.042, -0.021 - slide)
  } else {
    if (shell) well.set(0, -0.031, 0.119)
    else if (weapon === 'Pistol') well.set(0, -0.136, -0.02)
    else well.set(0, -0.133, 0.139)
    support.copy(well)
    support.y -= slide
    support.lerp(pouch, belt)
    feed.position.copy(support)
    if (!shell) feed.position.sub(well)
    support.x += 0.027
    support.lerp(well.set(0.045, 0.057, 0.076 - 0.078 * rack), rack)
  }
}
function reach(limb, grip, offset, frame) {
  const { arm, fore, hand, s } = limb
  // Put the wrist behind the trigger or underneath the fore-end. The
  // fingers extend forward from this point to wrap around the grip.
  const supportHand = offset > 0.12
  const assist = s > 0 ? (frame?.assist ?? 0) : 0
  if (supportHand) aim.set(0.039, -0.042, offset - 0.019)
  else aim.set(0.04 * s, s < 0 ? -0.079 : -0.093, offset - 0.069)
  if (assist) aim.lerp(support, assist)
  aim.applyQuaternion(grip.quaternion).add(grip.position).sub(arm.position)
  pole.set(s * (supportHand ? 0.31 : 0.43), -1, -0.24)
  end.copy(grip.quaternion).multiply(basis.setFromEuler(angles.set(-1.47, supportHand ? -0.86 : 0, 0)))
  if (assist) end.slerp(basis.setFromEuler(angles.set(-0.51, 0.2, -0.32)), assist)
  solve(arm, fore, hand, 0.302, 0.324)
  limitRotation(hand, 0.58)
}

// The tool frame and collision capsules live in world coordinates. Convert
// back into the moving chest frame only once, then solve both arms to it.
function holdTool(actor, tool) {
  const { body, grip } = actor
  body.updateWorldMatrix(true, false)
  grip.position.copy(tool.base)
  body.worldToLocal(grip.position)
  body.getWorldQuaternion(inverse).invert()
  grip.quaternion.copy(inverse).multiply(tool.q)
  if (actor.weapon === 'Bat') return gripBat(actor.limbs, grip, tool)
  for (const { arm, fore, hand, knuckles, s } of actor.limbs) {
    if (tool.handles) {
      aim.fromArray(tool.handles[s < 0 ? 0 : 1])
      aim.y += 0.038
      aim.x += s * 0.012
    } else aim.set(s * 0.019, -0.047 + (s > 0 ? tool.gap : 0), -0.032)
    aim.applyQuaternion(grip.quaternion).add(grip.position).sub(arm.position)
    pole.set(s * (0.63 + 0.24 * tool.grip), -1, -0.39)
    // The handle can rotate in the fist. Following its entire rotation
    // would reverse the wrist on the return stroke or the saw's front grip.
    end.identity()
    solve(arm, fore, hand, 0.302, 0.324)
    const shaft = aim.set(0, 1, 0).applyQuaternion(grip.quaternion).applyQuaternion(inverse)
    if (tool.handles) hand.rotation.set(-0.16, s * 0.28, -s * 0.09)
    else hand.rotation.set(-0.4 * shaft.y, s * 0.35, -s * 0.11)
    knuckles.rotation.z = -s * (0.09 + 0.23 * tool.grip)
  }
}

function lowerBody(actor, a, g, t, fall, stance, response, tool) {
  const { pelvis, limbs, model } = actor
  const weight = g.weight,
    side = g.side
  const crouch = a.monster
    ? weight * (0.049 - 0.043 * g.stepLift) + 0.022 * Math.abs(g.bank)
    : weight * (0.04 - 0.032 * g.stepLift) + 0.015 * Math.abs(g.bank)
  const breath = 0.003 * Math.sin(t * 2.66)
  const load = 0.022 * g.brake + 0.017 * g.push + 0.024 * g.landing
  const drift = a.monster ? 0 : 0.009 * Math.sin(t * 1.86) * (1 - weight)
  // When stationary, plant the leading foot and roll the trailing heel.
  // During locomotion keep the actual step cycle instead of adding a kick.
  const brace = tool ? 1 - weight : 0
  const stride = tool?.plant ?? 0
  const heel = tool?.heel ?? 0
  const bat = a.weapon === 'Bat'
  const leadSide = bat && a.reverse ? -1 : 1
  const fold = (0.35 - 0.246 * (a.impact?.strength ?? 0)) * (response?.buckle ?? 0)
  // A crouched attacker is already low, so its knees have less travel.
  const crouched = stance?.crouch ?? 0
  let height =
    0.899 - load - (tool?.compress ?? 0) - crouch + breath - crouched - fold * (1 - 1.83 * crouched)
  // Keep a soft knee at rest, leaving room to sink into a planted hit.
  if (!a.monster) height += 0.022 * (1 - weight) * (1 - stride)
  const pivot = tool ? tool.heading - g.hips : 0
  const push = tool?.push ?? 0
  const shift = tool?.shift ?? 0
  pelvis.position.set(
    (push * Math.sin(pivot) -
      0.031 * g.load +
      (a.monster ? 0.022 : 0.041) * g.bank +
      drift +
      shift * (bat ? Math.cos(pivot) : 1) +
      (stance?.shift ?? 0)) *
      (1 - fall),
    0,
    push * Math.cos(pivot) - (bat ? shift * Math.sin(pivot) : 0),
  )
  // The hip on the reaching side leads, while the opposite shoulder follows.
  pelvis.rotation.set(
    0.021 * weight,
    0.093 * g.drive + 0.035 * g.passing * side + (tool?.hip ?? 0),
    0.034 * g.load + 0.018 * side,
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
    // On a backhand the other knee takes the weight. Let the trailing
    // heel pivot without overriding the feet during a running stride.
    const lead = l.s === leadSide
    const step = lead ? stride * brace : 0
    l.yaw = clamp(wrap(f.angle - g.hips), -0.57, 0.57)
    l.x = dx * c - dz * sn + (bat ? l.s * 0.087 * step : 0)
    l.z = dx * sn + dz * c + (bat ? 0.075 : 0.102) * step
    l.roll = lead ? 0 : 0.318 * heel * brace
    l.lift = lead ? 0.021 * 4 * stride * (1 - stride) * brace : 0.156 * l.roll
    if (bat && lead) l.yaw += l.s * 0.19 * step
    if (bat && l.roll) {
      // Pivot about the ball of the rear foot, 19 cm in front of the
      // ankle. As the heel turns out, keep this point on the ground.
      const open = l.yaw + leadSide * 0.365 * heel * brace
      const toe = 0.19 * Math.cos(l.roll) - 0.088 * Math.sin(l.roll)
      l.x += 0.19 * Math.sin(l.yaw) - toe * Math.sin(open)
      l.z += 0.19 * Math.cos(l.yaw) - toe * Math.cos(open)
      l.lift = 0.19 * Math.sin(l.roll) + 0.088 * (Math.cos(l.roll) - 1)
      l.yaw = open
    }
    const d = (l.x - hip.x) ** 2 + (l.z - hip.z) ** 2
    const ankle = 0.09 + f.height + l.lift
    height = Math.min(height, ankle - hip.y + Math.sqrt(Math.max(0.461, 0.856 ** 2 - d)))
  }
  // Smooth the hip response to short or asymmetric strides, especially
  // when the mouse swings through a large angle between two footfalls.
  const delta = clamp(t - (actor.lastPose ?? t), 0, 0.1)
  actor.lastPose = t
  const target = height
  height = actor.hipHeight ?? target
  height += (target - height) * (1 - Math.exp(-delta * (a.monster ? 28 : 48)))
  actor.hipHeight = height
  const rise = fall
  model.position.y = height * (1 - rise) + 0.882 * rise
  for (let i = 0; i < 2; i++) {
    const f = g.feet[i],
      l = limbs[i],
      { s, thigh, shin, foot } = l
    aim.set(l.x - pelvis.position.x, 0.09 + f.height + l.lift - height, l.z - pelvis.position.z)
    aim.applyQuaternion(basis).sub(thigh.position)
    // Follow the toe while leaving some rotation at the hip during a pivot.
    const yaw = 0.62 * l.yaw + 0.065 * s + 0.065 * side
    pole.set(Math.sin(yaw), 0, Math.cos(yaw)).applyQuaternion(basis)
    end.setFromEuler(angles.set(f.pitch + l.roll, l.yaw, 0, 'YXZ')).premultiply(basis)
    solve(thigh, shin, foot, 0.43, 0.43, true)
    const pose = response?.pose
    if (pose && pose['shin' + s]) {
      thigh.quaternion.premultiply(end.setFromEuler(angles.set(pose['thighX' + s], 0, pose['thighZ' + s])))
      shin.rotation.x = Math.min(2.14, shin.rotation.x + pose['shin' + s])
    }
    if (fall) {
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
export class CharacterController extends CharacterBody {
  constructor(scene, a, second, material, library, initialSkin) {
    super(a)
    this.library = library
    this.behavior = motionId(a, second)
    this.request = 0
    this.root = group(scene)
    this.shadow = decal(this.root, cloud, 0x030208, 0, 0.015, 0, 1.31, 0.86, 0.83)
    this.cast = decal(this.root, silhouette, 0x07050c, 0, 0.013, 0, 1, 1, 0.7)
    this.pivot = group(this.root)
    if (library) {
      const wanted = initialSkin ?? this.behavior
      const skin = library.get(wanted) ?? library.get(a.monster ? 'biter' : 'survivor')
      Object.assign(this, bindHuman(this.pivot, skin.material, skin.geometry))
      this.skin = skin.id
      if (this.skin !== wanted) this.setSkin(wanted).catch(console.error)
      if (wanted !== this.behavior) library.load(this.behavior).catch(console.error)
    } else {
      // The mesh generator is also used by offline pose tests.
      Object.assign(this, dress(this.pivot, material, a.monster ? a.variant : -1, second))
    }
    this.grip = group(this.body)
  }
  async setSkin(id) {
    const version = ++this.request
    const asset = await this.library.load(id)
    if (version !== this.request || this.disposed) return false
    // Keep this skeleton, grip, simulation and in-flight animation intact.
    this.geometry = asset.geometry
    this.model.geometry = this.geometry(this.distant)
    this.model.material = asset.material
    this.skin = asset.id
    this.nextPose = 0
    return true
  }
  barrel() {
    if (!this.muzzle) return
    const origin = this.muzzle.getWorldPosition(new T.Vector3())
    const direction = this.muzzle.getWorldDirection(new T.Vector3())
    return { origin, direction }
  }
  dispose() {
    this.disposed = true
    this.chain?.dispose()
    this.root.removeFromParent()
    this.shadow.material.dispose()
    this.cast.material.dispose()
    this.model.skeleton.dispose()
  }
  advance(t, distance) {
    const a = this.entity
    const distant = !!(
      a.monster &&
      distance > 5.5 &&
      a.hp > 0 &&
      !a.action &&
      !a.interrupted &&
      !a.impact &&
      !a.stumble &&
      !a.roar &&
      !a.tackleHit
    )
    this.model.geometry = this.geometry(distant)
    this.distant = distant
    if (distant && a.rig && t < this.nextPose) {
      // Game.move translates the live contact capsules on every simulation tick.
      this.root.position.set(a.x, 0, a.z)
      this.root.updateMatrixWorld(true)
      return
    }
    this.nextPose = distant ? t + 1 / (distance > 12 ? 12 : 24) : 0
    this.update(a, t)
  }
  update(a, t) {
    const { body, head, grip, limbs, pelvis } = this
    const g = a.pose,
      zombie = a.monster,
      weight = g.weight
    const stance = zombie ? infectedPose(a) : null
    const impact = a.impact
    if (impact?.lethal) {
      if (this.lastHit !== impact) {
        if (!a.rig) {
          // A distant enemy may cross into view only after it was hit.
          this.update({ ...a, x: impact.x, z: impact.z, impact: null, dead: 0 }, t)
          a.rig = capture(this)
        }
        this.lastHit = impact
        this.ragdoll = this.knockDown(impact)
      }
      this.ragdoll.advance(a.dead)
      drawRagdoll(this, a, this.ragdoll)
      // Fade the standing silhouette with the shoulders, including when
      // a hard hit brings the body to the ground in just a few frames.
      const height = this.ragdoll.targets.collar.y
      castShadow(this, a, clamp((1.22 - height) / 0.94, 0, 1))
      return
    }
    this.lastHit = null
    this.ragdoll = null
    this.pivot.position.set(0, 0, 0)
    this.model.position.set(0, 0, 0)
    const response = impact ? impactFrame(impact) : null
    const fall = response ? response.loose : Math.min(1, a.dead * 3.5)
    const pose = response?.pose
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
      (0.169 + 0.094 * side * side) * Math.sin(angle) +
      bounce * 0.056 +
      (response?.lift ?? 0)
    this.shadow.scale.y = 1.31 + tip * 2.19
    this.shadow.position.set(side * tip * 0.893, 0.015, front * tip * 0.893)
    this.shadow.rotation.set(-PI / 2, Math.atan2(side, front), 0, 'YXZ')
    castShadow(this, a, tip)

    const armed = !!a.weapon,
      w = weapons[a.weapon],
      melee = w?.melee
    const saw = a.weapon === 'Chainsaw'
    const tool = melee && !fall ? (saw ? sawFrame(a) : meleeFrame(a)) : null
    lowerBody(this, a, g, t, fall, stance, response, tool)
    if (a.weapon !== this.weapon) {
      this.chain?.dispose()
      grip.clear()
      const item = armed ? firearm(grip, a.weapon) : null
      if (melee && !saw) item.scale.y = tools[a.weapon].scale
      this.chain = saw ? item.getObjectByName('chain') : null
      this.feed = item?.getObjectByName('feed')
      this.muzzle = item?.getObjectByName('muzzle')
      this.weapon = a.weapon
    }
    if (this.chain) moveChain(this.chain, a.saw?.phase ?? 0)
    const cycle = reloadFrame(a)
    const reload = cycle?.raise ?? 0
    const rack = cycle?.rack ?? 0
    const pickup = cycle?.belt ?? 0
    const breath = Math.sin((zombie ? a.clock : t) * 2.6)
    // Pull the weapon back below the attacker's hands during a hold.
    // Keep the aiming direction and reload hand path independent.
    const struggle = g.struggle * (1 - reload)
    const yaw = wrap((a.swing?.heading ?? g.aim) - g.hips)
    let lean, twist, bank
    if (zombie) {
      lean = stance.lean
      twist = stance.twist
      bank = stance.bank
    } else {
      const forward = Math.max(0, g.front)
      lean =
        (armed ? 0.077 : 0.048) +
        0.066 * weight * forward +
        0.009 * breath +
        0.008 * g.stepLift -
        0.079 * a.kick
      lean +=
        0.087 * g.sprint * forward + 0.049 * g.push * g.front - 0.036 * g.brake * g.front + (tool?.lean ?? 0)
      twist = tool
        ? tool.twist
        : armed
          ? -0.174 - 0.054 * g.armDrive
          : -0.058 * (1 - weight) - 0.132 * g.armDrive
      bank = -0.061 * g.side * weight - 0.024 * g.load - 0.092 * g.bank - 0.014 * g.lag + (tool?.bank ?? 0)
      lean += (0.19 * a.hit - 0.071) * struggle
      twist -= 0.105 * struggle
      if (a.tackleHit) {
        // Recoil along the incoming charge without moving the player or aim.
        const { time, strength, angle } = a.tackleHit
        const pulse = strength * (1 - Math.exp(-time * 65)) * Math.max(0, 1 - time / 0.26) ** 2
        const direction = angle - g.aim - twist
        lean += 0.32 * pulse * Math.cos(direction)
        bank -= 0.29 * pulse * Math.sin(direction)
      } else if (a.hit && a.hp > 0) {
        // A side swipe loads the opposite foot instead of always pitching back.
        const direction = a.fall - g.aim - twist
        const flinch = 0.155 * (a.hit / 0.55) ** 2
        lean += flinch * Math.cos(direction)
        bank -= flinch * Math.sin(direction)
      }
    }
    twist += 0.315 * reload - 0.12 * pickup
    lean += 0.093 * reload + 0.051 * pickup
    body.quaternion
      .copy(pelvis.quaternion)
      .invert()
      .multiply(end.setFromEuler(angles.set(lean, yaw + twist, bank, 'YXZ')))
    if (pose)
      body.quaternion.premultiply(end.setFromEuler(angles.set(pose.lean, pose.twist, pose.bank, 'YXZ')))
    if (fall)
      body.quaternion.slerp(
        end.setFromEuler(angles.set(-0.032 * front, 0.23 * (impact?.spin ?? 0), 0.041 * side)),
        fall,
      )
    head.position.z = 0.044 + (stance?.reach ?? 0)
    this.jaw.rotation.x = stance?.jaw ?? 0
    head.rotation.set(
      -lean * (zombie ? 0.54 : 0.91) +
        0.014 * breath +
        0.371 * reload +
        (stance?.nod ?? 0) +
        (pose?.nod ?? 0),
      -twist * 0.74 + 0.14 * g.bank,
      -bank * 0.6 + (pose?.tilt ?? 0) + (stance?.tilt ?? 0),
      'YXZ',
    )
    limitRotation(head, zombie ? 0.79 : 0.68)
    if (fall) head.quaternion.slerp(end.setFromEuler(angles.set(0.042, 0.46 * Math.cos(a.x), -0.094)), fall)

    // Set unarmed arm poses before blending. Solve weapons after the torso
    // has settled so the barrel and melee collision path remain authoritative.
    for (const l of limbs) {
      const { s, arm, fore, hand } = l
      if (tool) continue
      l.knuckles.rotation.z = 0
      if (armed) continue
      if (zombie) {
        infectedArm(l, g, stance, this.model.position.y + body.position.y)
        const wound = a.wounds?.['arm' + s]
        if (wound) {
          arm.quaternion.slerp(end.setFromEuler(angles.set(-0.14 - stance.lean, 0, s * 0.14)), wound)
          fore.rotation.x += (-0.38 - fore.rotation.x) * wound
        }
        if (pose) {
          arm.quaternion.premultiply(end.setFromEuler(angles.set(pose['armX' + s], 0, pose['armZ' + s])))
        }
      } else {
        const swing = -s * g.armDrive
        const run = weight * g.sprint
        // Walk with relaxed elbows. At speed the forearm folds closer
        // to the ribs while the opposite leg drives the shoulder.
        arm.rotation.set(
          0.123 + 0.072 * weight + (0.43 + 0.094 * run) * swing + 0.045 * s * g.bank,
          s * 0.065 - 0.083 * g.bank,
          s * (0.13 + 0.052 * weight) + 0.045 * g.passing - 0.032 * g.bank,
          'YXZ',
        )
        fore.rotation.set(-0.316 - 0.257 * weight - 0.49 * run + 0.15 * swing, 0, 0)
        hand.rotation.set(-0.047 + 0.069 * swing, 0, -0.043 * g.bank)
      }
      if (fall) {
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
    applyMotion(this, a, t)
    const pistol = a.weapon === 'Pistol' || a.weapon === 'Revolver'
    grip.position.set(
      (pistol ? -0.03 : -0.088) - 0.052 * reload + 0.01 * g.load - 0.016 * g.bank - 0.059 * struggle,
      0.368 +
        0.008 * (g.stepLift - 0.48 * weight) -
        0.048 * a.kick -
        0.063 * reload +
        0.026 * rack -
        0.158 * struggle,
      (pistol ? 0.461 : 0.326) -
        0.109 * a.kick -
        (pistol ? 0.166 : 0.067) * reload -
        0.035 * rack -
        0.033 * Math.abs(g.bank) -
        0.093 * struggle,
    )
    if (tool) holdTool(this, tool)
    else if (armed) {
      // Orient the bore from the hands, including the offset above the
      // grip. Retain the wrist lag of a running turn and the recoil arc.
      let gunYaw = wrap(g.gun - g.hips)
      let pitch = a.aimPitch ?? 0
      if (a.aimPoint && this.muzzle && !reload) {
        const base = grip.getWorldPosition(joint)
        const dx = a.aimPoint.x - base.x,
          dz = a.aimPoint.z - base.z
        const horizontal = Math.hypot(dx, dz)
        if (horizontal > 0.08) {
          gunYaw += clamp(wrap(Math.atan2(dx, dz) - a.angle), -0.48, 0.48)
          const dy = a.aimPoint.y - base.y
          pitch =
            Math.atan2(dy, horizontal) -
            Math.asin(Math.min(1, this.muzzle.position.y / Math.hypot(horizontal, dy)))
        }
      }
      grip.quaternion
        .copy(body.quaternion)
        .invert()
        .multiply(inverse.copy(pelvis.quaternion).invert())
        .multiply(
          end.setFromEuler(
            angles.set(
              -0.552 * reload -
                0.138 * rack -
                0.116 * pickup -
                0.22 * a.kick ** 3 -
                (1 - reload) * clamp(pitch, -1.17, 0.82),
              gunYaw + 0.65 * reload - 0.182 * pickup,
              0.883 * reload - 0.06 * g.bank,
              'YXZ',
            ),
          ),
        )
    }
    if (this.feed) handleAmmo(grip, this.feed, a.weapon, cycle)
    if (armed && !tool)
      for (const l of limbs) {
        const offset = l.s < 0 ? 0 : pistol ? 0.046 : a.weapon === 'SMG' ? 0.19 : 0.221
        reach(l, grip, offset, cycle)
      }
    if (zombie) a.rig = capture(this, a.rig)
  }
}

export { CharacterController as Actor }
