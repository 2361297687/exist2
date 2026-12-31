// Author in metres, +Z forward. Positive X is the character's left.
// These in-place clips are independent of game input and simulation speed.
import {
  AnimationClip,
  Euler,
  Matrix4,
  Quaternion,
  QuaternionKeyframeTrack,
  Vector3,
  VectorKeyframeTrack,
  MathUtils,
} from 'three'

import { behaviours, attacks } from '../src/infected.js'
import { infectedPose, infectedArm } from '../src/infectedPose.js'
import { attackClip } from '../src/characterIds.js'

const tau = 2 * Math.PI
const { sin, cos, PI } = Math
const vec = (...v) => new Vector3(...v)
const rot = (pitch = 0, yaw = 0, roll = 0) =>
  new Quaternion().setFromEuler(new Euler(pitch, yaw, roll, 'YXZ'))
const ease = (t, a, b) => MathUtils.smoothstep(t, a, b)
const pulse = (t, a, b, c) => ease(t, a, b) - ease(t, b, c)
const mix = MathUtils.lerp

// Two-link reach with a prescribed bend plane. The upper bone carries
// rotation and the knee/elbow remains a hinge, even across the midline.
function reach(upper, lower, parent, target, pole, leg = false, palm = 0) {
  const sign = leg ? 1 : -1
  const a = -lower.position.y,
    b = leg ? 0.43 : 0.324 + palm
  const dir = target.clone().sub(upper.getWorldPosition(vec()))
  const limit = a + b - 0.002
  const distance = dir.length()
  const soft = leg ? 0 : 0.079 * (1 - palm / 0.064)
  const d =
    soft && distance > limit - soft
      ? limit - soft * Math.exp(-(distance - limit + soft) / soft)
      : MathUtils.clamp(distance, 0.21, limit)
  dir.normalize()
  const x = pole.cross(dir).normalize().multiplyScalar(sign)
  const bend = dir.clone().cross(x).multiplyScalar(sign)
  const along = (a * a + d * d - b * b) / (2 * d)
  const up = dir
    .multiplyScalar(-along)
    .addScaledVector(bend, -Math.sqrt(Math.max(0, a * a - along * along)))
    .normalize()
  const q = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, up, x.clone().cross(up)))
  upper.quaternion.copy(parent.clone().invert()).multiply(q)
  lower.rotation.set(sign * Math.acos((d * d - a * a - b * b) / (2 * a * b)), 0, 0)
  return q.multiply(lower.quaternion)
}

function placeFoot(s, x, z, yaw, pitch = 0, lift = 0) {
  // Rotate the boot about the heel on touchdown and the toe on push-off.
  const pivot = pitch < 0 ? -0.076 : 0.198
  const dz = pivot * (1 - cos(pitch)) + 0.088 * sin(pitch)
  return {
    s,
    yaw,
    pitch,
    ankle: vec(x + sin(yaw) * dz, 0.088 * cos(pitch) + pivot * sin(pitch) + lift, z + cos(yaw) * dz),
  }
}

// Horizontal swing of a running foot, with backward velocity at each contact.
function recovery(t, start, end) {
  const keys = [
    [0.335, start, -2.58],
    [0.454, -0.677, 0],
    [0.62, -0.352, 3.47],
    [0.786, 0.118, 2.16],
    [0.934, 0.328, 0],
    [1, end, -2.58],
  ]
  const i = keys.findIndex((key) => key[0] >= t)
  const [a, x, v] = keys[i - 1],
    [b, y, w] = keys[i]
  const u = (t - a) / (b - a)
  return mix(x, y, u * u * (3 - 2 * u)) + (b - a) * u * (1 - u) * ((1 - u) * v - u * w)
}

function gait(p, s, run, infected) {
  const phase = (p + (s < 0 ? 0.5 : 0)) % 1
  const support = run ? 0.335 : infected ? 0.68 : 0.61
  const stride = run ? 2.58 : infected ? 0.89 : 1.34
  const lead = run ? 0.274 : infected ? 0.226 : 0.321
  const drag = infected && s < 0
  const width = run ? 0.079 : infected ? 0.128 : 0.097
  const u = Math.max(0, (phase - support) / (1 - support))
  // Quintic swing catches the ground at the same backward speed as stance.
  const travel = u * u * u * (10 + u * (-15 + 6 * u))
  const z =
    run && u
      ? recovery(phase, lead - stride * support, lead)
      : lead + stride * (travel - phase) + (infected ? 0.044 * s : 0)
  const heel = drag ? 0.025 : run ? 0.09 : 0.185
  const toe = drag ? 0.18 : run ? 1.093 : infected ? 0.37 : 0.52
  const pitch =
    toe * pulse(phase, support * (run ? 0.47 : 0.64), support + 0.042, run ? 0.918 : 0.934) -
    heel * (1 - ease(phase, 0, 0.093) + ease(phase, 0.868, 0.985))
  const clearance =
    (drag ? 0.017 : infected ? 0.06 : run ? 0.259 : 0.08) *
    sin(PI * (u + (run ? 0.088 : 0.032) * sin(PI * u))) ** 2
  return placeFoot(
    s,
    s * (width + 0.024 * sin(PI * u) ** 2),
    z,
    s * (infected ? 0.155 : 0.064),
    pitch,
    clearance,
  )
}

function balance(rig, pos, hip, chest, head, feet, jaw = 0) {
  const { pelvis, body } = rig
  // Limit pelvic rise using both actual ankle targets before solving knees.
  for (const f of feet) {
    const joint = vec(f.s * 0.094, 0, 0).applyQuaternion(hip)
    const dx = pos.x + joint.x - f.ankle.x,
      dz = pos.z + joint.z - f.ankle.z
    const bound = f.ankle.y - joint.y + Math.sqrt(0.854 ** 2 - dx * dx - dz * dz)
    const margin = Math.max(0, 0.038 - Math.abs(pos.y - bound))
    pos.y = Math.min(pos.y, bound) - (margin * margin) / (4 * 0.038)
  }
  pelvis.position.copy(pos)
  pelvis.quaternion.copy(hip)
  body.quaternion.copy(hip).invert().multiply(chest)
  rig.head.quaternion.copy(chest).invert().multiply(head)
  rig.jaw.rotation.x = jaw
  for (const [i, l] of rig.limbs.entries()) {
    const { yaw, pitch, ankle } = feet[i]
    const shin = reach(l.thigh, l.shin, hip, ankle, vec(sin(yaw), 0, cos(yaw)), true)
    l.foot.quaternion.copy(shin).invert().multiply(rot(pitch, yaw))
  }
  return chest
}

function relax(l, chest, pitch, bend, out, twist = 0, wrist = 0.035, curl = 0.18) {
  const { s, arm, fore, hand, knuckles } = l
  arm.quaternion
    .copy(chest)
    .invert()
    .multiply(rot(pitch, -s * twist, s * out))
  fore.rotation.set(-bend, 0, 0)
  hand.rotation.set(wrist, -s * 0.08, -s * 0.04)
  knuckles.rotation.z = -s * curl
}

function walk(rig, p, infected, run) {
  const wave = p * tau,
    stride = cos(wave),
    shift = sin(wave)
  const weight = cos(2 * wave - (run ? 1.87 : 0.58))
  const lean = run ? 0.202 : infected ? 0.375 : 0.066
  const yaw = (run ? 0.205 : infected ? 0.186 : 0.119) * cos(wave - 0.39)
  const height = run
    ? 0.883 - 0.041 * weight
    : infected
      ? 0.855 - 0.024 * weight + 0.013 * shift
      : 0.907 - 0.021 * weight
  const chest = balance(
    rig,
    vec((run ? 0.017 : infected ? 0.053 : 0.038) * shift, height, 0),
    rot(0.03, -(run ? 0.178 : 0.115) * stride, 0.045 * shift),
    rot(lean + 0.023 * weight, yaw, (infected ? 0.112 : 0.044) * shift),
    rot(
      infected ? 0.46 + 0.07 * cos(wave - 0.7) : 0.045 + 0.012 * weight,
      0.025 * stride,
      infected ? -0.154 + 0.072 * shift : -0.016 * shift,
    ),
    [-1, 1].map((s) => gait(p, s, run, infected)),
    infected ? 0.21 + 0.061 * sin(wave - 0.6) : 0,
  )
  for (const l of rig.limbs) {
    const swing = l.s * cos(wave - 0.22)
    if (infected) {
      const heavy = l.s < 0
      relax(
        l,
        chest,
        -0.03 + (heavy ? 0.156 : 0.265) * swing,
        heavy ? 0.235 : 0.54 - 0.134 * swing,
        0.136 + 0.046 * l.s * shift,
        0.22,
        0.253 + 0.092 * sin(wave),
        0.4,
      )
    } else {
      const bend = run ? 1.37 - 0.23 * swing : 0.37 - 0.155 * swing
      relax(
        l,
        chest,
        (run ? 0.53 : 0.147) + (run ? 0.767 : 0.34) * swing,
        bend,
        run ? 0.195 : 0.124,
        run ? 0.29 : 0.117,
      )
    }
  }
}

function player(rig, p, name, socket) {
  const t = p * tau,
    breath = sin(t)
  const aim = name === 'PistolAim'
  const hit = name === 'Hit'
  const shock = hit ? pulse(p, 0, 0.126, 0.61) : 0
  const recoil = hit ? pulse(p, 0.06, 0.206, 0.58) : 0
  const brace = hit ? pulse(p, 0.08, 0.34, 0.97) : 0
  const rebound = hit ? pulse(p, 0.27, 0.58, 1) : 0
  const sway = aim ? 0.006 : 0.021
  const chest = balance(
    rig,
    vec(
      -0.014 + sway * sin(t - 0.36) + 0.03 * brace,
      (aim ? 0.878 : 0.918) + 0.004 * breath - 0.068 * brace,
      (aim ? 0.042 : 0) - 0.066 * brace,
    ),
    rot(0.01, (aim ? 0.114 : -0.066) + 0.024 * breath + 0.12 * brace, 0.017 * sin(t - 0.4)),
    rot(
      (aim ? 0.146 : 0.046) + 0.012 * breath - 0.246 * shock + 0.122 * rebound,
      (aim ? 0.155 : -0.089) + 0.024 * sin(t - 0.4) + 0.279 * shock,
      -0.022 - 0.097 * shock,
    ),
    rot(
      0.04 + 0.014 * breath - 0.255 * recoil + 0.092 * rebound,
      aim ? 0.012 : 0.092 * sin(t - 0.46) + 0.21 * recoil,
      0.024 - 0.11 * recoil,
    ),
    [-1, 1].map((s) =>
      placeFoot(s, s * (aim ? 0.165 : 0.127), s * (aim ? 0.154 : 0.058), s * (aim ? 0.18 : 0.124)),
    ),
  )
  if (aim) {
    socket.position.set(-0.012 + 0.005 * sin(t + 0.32), 1.456 + 0.006 * breath, 0.654 + 0.003 * breath)
    socket.quaternion.copy(rot(-0.018 + 0.007 * breath, 0.006 * sin(t - 0.2)))
  }
  for (const l of rig.limbs) {
    const s = l.s
    if (aim) {
      const goal = vec(s * 0.039, s < 0 ? -0.058 : -0.096, s < 0 ? -0.016 : 0.014)
        .applyQuaternion(socket.quaternion)
        .add(socket.position)
      reach(l.arm, l.fore, chest, goal, vec(0.82 * s, -1, -0.1), false, 0.064)
      l.hand.rotation.set(0, -s * 0.23, 0)
      l.knuckles.rotation.z = -s * 0.39
    } else {
      relax(
        l,
        chest,
        0.102 + 0.05 * s + 0.034 * sin(t - 0.72) + 0.32 * recoil - 0.23 * rebound,
        0.26 + 0.08 * s + 0.38 * brace,
        0.117 + 0.017 * sin(t) + 0.235 * recoil,
        0.159,
      )
    }
  }
}

// The defending hands meet the attacker's upper chest. On contact the
// defender absorbs the push through the elbows, then straightens to resist.
function resist(rig, p) {
  const press = pulse(p, 0, 0.239, 0.436)
  const close = pulse(p, 0.213, 0.476, 0.867)
  const flinch = pulse(p, 0.434, 0.553, 0.823)
  const shove = pulse(p, 0.542, 0.767, 1)
  const chest = balance(
    rig,
    vec(
      -0.022 - 0.019 * flinch,
      0.875 - 0.04 * flinch + 0.018 * press,
      -0.021 - 0.038 * flinch + 0.017 * shove,
    ),
    rot(0, -0.121 - 0.076 * flinch, 0.012),
    rot(
      0.036 - 0.13 * flinch + 0.051 * press,
      -0.094 - 0.106 * flinch + 0.077 * shove,
      0.023 + 0.091 * flinch,
    ),
    rot(0.002 - 0.191 * flinch - 0.059 * close, 0.14 + 0.21 * close + 0.103 * flinch, 0.062 + 0.119 * close),
    [placeFoot(-1, -0.148, -0.154, -0.207), placeFoot(1, 0.148, 0.118, 0.124)],
  )
  for (const l of rig.limbs) {
    const s = l.s
    const contact = vec(
      0.157 * s,
      1.215 + 0.053 * s - 0.039 * close + 0.039 * shove,
      0.468 + 0.079 * press - 0.145 * close + 0.047 * shove,
    )
    reach(l.arm, l.fore, chest, contact, vec(s * 0.54, -1, -0.54), false, 0.064)
    l.hand.rotation.set(0.184 - 0.142 * flinch, -s * 0.216, -s * 0.081)
    l.knuckles.rotation.z = -s * 0.192
  }
}

function swing(rig, p, socket) {
  // Coil onto the rear leg. Hips initiate, then ribs, hands and finally
  // the barrel. Delay the reset until the weight has settled over the lead foot.
  const load = pulse(p, 0, 0.19, 0.39)
  const hips = pulse(p, 0.155, 0.421, 0.925)
  const drive = pulse(p, 0.211, 0.455, 0.94)
  const hands = pulse(p, 0.254, 0.488, 0.96)
  const barrel = pulse(p, 0.309, 0.515, 1)
  const extension = pulse(p, 0.22, 0.387, 0.59)
  const settle = pulse(p, 0.38, 0.541, 0.89)
  const pivot = pulse(p, 0.214, 0.462, 0.878)
  const chest = balance(
    rig,
    vec(-0.058 * load + 0.085 * hips, 0.875 - 0.045 * load - 0.044 * settle, 0.092 * hips - 0.04 * load),
    rot(0.025, -0.245 - 0.24 * load + 0.74 * hips, 0.056 * hips),
    rot(
      0.102 + 0.12 * extension + 0.136 * settle,
      -0.416 - 0.369 * load + 1.158 * drive,
      -0.048 * load - 0.129 * drive,
    ),
    rot(0.046 + 0.096 * settle, -0.09 - 0.075 * load + 0.345 * drive, -0.045 * drive),
    [placeFoot(-1, -0.204, -0.193, -0.21 + 0.53 * pivot, 0.43 * pivot), placeFoot(1, 0.198, 0.168, 0.26)],
  )
  // Anchor both fists to the same rigid handle.
  const yaw = -1.29 - 0.68 * load + 2.748 * barrel
  const pitch =
    0.859 + 0.184 * load - 0.986 * ease(p, 0.24, 0.42) + 0.986 * ease(p, 0.642, 0.951) - 0.182 * settle
  const axis = vec(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch))
  socket.position.set(
    -0.244 - 0.084 * load + 0.549 * hands,
    1.284 + 0.089 * load - 0.246 * hands,
    0.312 - 0.148 * load + 0.282 * extension + 0.096 * drive,
  )
  socket.quaternion.setFromUnitVectors(vec(0, 1, 0), axis)
  for (const l of rig.limbs) {
    const s = l.s
    const palm = socket.position.clone().addScaledVector(axis, s < 0 ? 0.079 : -0.034)
    const goal = palm.add(vec(s * 0.028, 0, 0))
    reach(
      l.arm,
      l.fore,
      chest,
      goal,
      vec(s * (0.68 + 0.22 * load), -0.82 + 0.48 * (s < 0 ? load : drive), -0.46),
      false,
      0.064,
    )
    l.hand.rotation.set(0, -s * (0.223 + 0.256 * hands), 0)
    l.knuckles.rotation.z = -s * 0.39
  }
}

function biter(rig, p, name) {
  const t = name === 'Idle' ? p * tau : 0
  const claw = name === 'Claw'
  const draw = claw ? pulse(p, 0, 0.265, 0.475) : 0
  const slash = claw ? pulse(p, 0.263, 0.571, 0.964) : 0
  const sweep = claw ? pulse(p, 0.376, 0.612, 0.964) : 0
  const raise = claw ? pulse(p, 0.03, 0.357, 0.748) : 0
  const bite = name === 'Bite'
  const hold = bite ? 1 : name === 'Grab' ? ease(p, 0.05, 1) : 0
  const reachOut = name === 'Grab' ? pulse(p, 0, 0.58, 1) : 0
  const lift = name === 'Grab' ? ease(p, 0.012, 0.807) : hold
  // Keep palms on the same two shoulder contacts through every jaw cycle.
  const pull = bite ? pulse(p, 0, 0.255, 0.431) : 0
  const strike = bite ? pulse(p, 0.207, 0.47, 0.852) : 0
  const snap = bite ? pulse(p, 0.337, 0.496, 0.68) : 0
  const tug = bite ? pulse(p, 0.506, 0.705, 0.976) : 0
  const open = bite ? pulse(p, 0.026, 0.341, 0.533) : 0
  const sway = sin(t) + 0.27 * sin(2 * t)
  const slump = pulse(t / tau, 0.185, 0.375, 0.702)
  const bodyYaw = 0.105 + 0.133 * sway - 0.674 * draw + 0.635 * slash - 0.158 * hold + 0.102 * tug
  const chest = balance(
    rig,
    vec(
      0.022 * sway + 0.021 + 0.058 * slash - 0.052 * draw,
      0.862 - 0.012 * sway - 0.019 * slump - 0.042 * draw - 0.032 * slash - 0.03 * hold + 0.038 * strike,
      0.012 - 0.041 * draw + 0.088 * slash + 0.06 * hold - 0.036 * pull + 0.089 * strike,
    ),
    rot(0.058, 0.077 - 0.273 * draw + 0.303 * slash, 0.047 * sway),
    rot(
      0.354 +
        0.047 * sway +
        0.046 * slump -
        0.173 * draw +
        0.159 * slash +
        0.046 * hold -
        0.132 * pull +
        0.277 * strike -
        0.089 * tug,
      bodyYaw,
      0.042 + 0.073 * sway - 0.137 * draw + 0.084 * slash - 0.067 * strike,
    ),
    rot(
      0.494 +
        0.094 * sin(t * 2) +
        0.113 * slump -
        0.179 * draw -
        0.215 * hold -
        0.141 * open +
        0.21 * snap -
        0.103 * tug,
      0.06 + 0.169 * sin(t) - 0.161 * draw + 0.146 * slash - 0.132 * hold + 0.146 * tug,
      -0.135 + 0.127 * sin(t) - 0.15 * slump + 0.184 * hold + 0.201 * strike - 0.225 * tug,
    ),
    [
      placeFoot(-1, -0.135, -0.148, -0.207 + 0.24 * slash, 0.23 * slash + 0.153 * strike),
      placeFoot(1, 0.147, 0.157, 0.134),
    ],
    0.202 + 0.057 * sin(2 * t) + 0.173 * raise + 0.473 * open - 0.157 * snap + 0.063 * tug,
  )
  for (const l of rig.limbs) {
    const s = l.s
    const shoulder = l.arm.getWorldPosition(vec())
    const goal = shoulder.add(
      vec(s * 0.068, -0.592 + (s > 0 ? 0.058 : 0), 0.082 + 0.042 * s + 0.027 * sin(t * 2)),
    )
    if (claw) {
      if (s < 0) {
        goal.lerp(vec(-0.473, 1.437, 0.28), raise)
        goal.lerp(vec(-0.624, 1.36, 0.376), draw)
        // Carry the hand through the target before bending the elbow to recover.
        const cross = ease(p, 0.304, 0.568)
        const arc = vec(
          mix(-0.595, 0.353, cross),
          1.39 - 0.259 * cross,
          0.366 + 0.285 * cross + 0.201 * sin(PI * cross),
        )
        goal.lerp(arc, ease(p, 0.219, 0.308) - ease(p, 0.589, 0.941))
      } else goal.lerp(vec(0.487, 0.958, 0.011), slash).lerp(vec(0.308, 1.115, 0.586), draw)
    } else {
      goal.lerp(vec(s * 0.357, 1.335 + 0.037 * s, 0.665), lift)
      goal.x += s * 0.073 * reachOut
      goal.lerp(vec(s * 0.247, 1.351 + 0.026 * s, 0.739), hold)
    }
    reach(
      l.arm,
      l.fore,
      chest,
      goal,
      vec(s * (0.46 + 0.41 * raise + 0.48 * hold), -0.61, -0.93),
      false,
      0.064 * lift,
    )
    const curl = 0.213 + 0.348 * hold + 0.193 * sweep
    l.hand.rotation.set(0.206 - 0.314 * raise - 0.191 * lift, 0.106 * s, -s * 0.089)
    if (hold) l.hand.quaternion.slerp(rot(0, -s * 0.236, 0), hold)
    l.knuckles.rotation.z = -s * curl
  }
}

const biteDuration = 1.18
const clipSets = [
  { Idle: 4.2, Walk: 1.04, Run: 0.69, PistolAim: 3.55, BatSwing: 1.24, Hit: 0.74, Resist: biteDuration },
  { Idle: 5.13, Walk: 1.54, Claw: 1.1, Grab: 0.61, Bite: biteDuration },
]

// Sample the same attack envelope that schedules game contact. World travel
// stays on the actor, never on an animation root.
function stylePose(rig, variant, name, phase, duration) {
  const style = behaviours[variant]
  const action =
    name === attackClip[style.attack]
      ? {
          kind: style.attack,
          time: phase * duration,
          hand: 1,
          span: 0.73,
          travel: attacks[style.attack].travel,
          connected: true,
        }
      : null
  const running = name === 'Run',
    moving = running || name === 'Walk'
  const swing = sin(phase * tau)
  const pose = {
    phase,
    weight: +moving,
    front: +moving,
    bank: 0,
    load: swing,
    drive: cos(phase * tau) * Number(moving),
    stepLift: 0,
  }
  const frame = infectedPose({
    style,
    variant,
    clock: swing * 0.62,
    runBlend: +running,
    grasp: +running,
    roar: 0,
    pose,
    action,
    hand: 1,
  })
  const { lean, twist, bank, nod, tilt, jaw, crouch, shift, jump } = frame
  if (moving) walk(rig, phase, !running, running)
  else
    balance(
      rig,
      vec(shift, 0.887 - crouch, 0.055 * frame.hit),
      rot(0, 0.38 * twist),
      rot(),
      rot(),
      [-1, 1].map((s) => placeFoot(s, s * 0.148, s * 0.113, s * 0.147, s < 0 ? 0.22 * frame.hit : 0)),
    )
  rig.pelvis.position.y += jump
  rig.body.quaternion
    .copy(rig.pelvis.quaternion)
    .invert()
    .multiply(rot(lean, twist, bank))
  rig.head.quaternion.copy(rot(-0.54 * lean + nod, -0.74 * twist, tilt - 0.6 * bank))
  const angle = rig.head.quaternion.angleTo(rot())
  if (angle > 0.78) rig.head.quaternion.slerp(rot(), 1 - 0.78 / angle)
  rig.jaw.rotation.x = jaw
  for (const limb of rig.limbs) infectedArm(limb, pose, frame, rig.pelvis.position.y + 0.092)
}

export function motions(rig, variant, socket) {
  const infected = variant >= 0
  let clips = clipSets[+infected]
  if (variant > 0) {
    const { attack, speed } = behaviours[variant]
    const { wind, drive, rest } = attacks[attack]
    clips = {
      Idle: 4.5,
      Walk: 1.48 / speed,
      ...(variant === 1 ? { Run: 0.67 } : {}),
      [attackClip[attack]]: wind + drive + rest,
    }
  }
  const channels = rig.model.skeleton.bones.map((b) => [b, 'quaternion', QuaternionKeyframeTrack])
  channels.push([rig.pelvis, 'position', VectorKeyframeTrack])
  return Object.entries(clips).map(([name, duration]) => {
    const tracks = channels.slice()
    if (name === 'BatSwing' || name === 'PistolAim') {
      tracks.push([socket, 'position', VectorKeyframeTrack], [socket, 'quaternion', QuaternionKeyframeTrack])
    }
    const count = Math.ceil(duration * 60)
    const times = [],
      data = tracks.map(() => [])
    for (let frame = 0; frame <= count; frame++) {
      const phase = frame / count
      times.push(duration * phase)
      if (variant > 0) stylePose(rig, variant, name, phase, duration)
      else if (name === 'Walk' || name === 'Run') walk(rig, phase, infected, name === 'Run')
      else if (infected) biter(rig, phase, name)
      else if (name === 'Resist') resist(rig, phase)
      else if (name === 'BatSwing') swing(rig, phase, socket)
      else player(rig, phase, name, socket)
      tracks.forEach(([object, prop], i) => {
        const value = object[prop],
          out = data[i]
        // Keep adjacent rotations on the same quaternion hemisphere.
        if (
          value.isQuaternion &&
          out.length &&
          value.dot(new Quaternion().fromArray(out, out.length - 4)) < 0
        )
          out.push(-value.x, -value.y, -value.z, -value.w)
        else out.push(...value.toArray())
      })
    }
    return new AnimationClip(
      name,
      duration,
      tracks.map(([object, prop, Track], i) => new Track(object.name + '.' + prop, times, data[i])),
    ).optimize()
  })
}
