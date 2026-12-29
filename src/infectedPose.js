import { attackFrame, attacks } from './infected.js'
export { infectedArm } from './infectedArms.js'

const blend = (a, b, t) => a + (b - a) * t
const neutral = { windup: 0, strike: 0, flight: 0, follow: 0, clampJaw: 0 }

// The chin lags the ribs and the head lists to one side, even at rest.
// Foot load drives the larger weight shifts without resetting idle motion.
export function infectedPose(a) {
  const g = a.pose,
    mode = a.style.name
  const action = a.action ?? a.interrupted
  const attack = action?.kind
  const spec = attacks[attack]
  const hand = action?.hand ?? a.hand
  const frame = attack ? attackFrame(action) : neutral
  const w = action?.weight ?? 1
  const fade = w * w * (3 - 2 * w)
  const pull = frame.windup * fade,
    hit = frame.strike * fade,
    flight = frame.flight * fade
  const follow = frame.follow * fade,
    clampJaw = frame.clampJaw * fade
  const after = spec ? action.time - spec.wind - spec.drive : 0
  const shout = Math.sin(((a.interrupted?.roar ?? a.roar) / 0.53) * Math.PI) * fade
  const rush = a.runBlend,
    grasp = Math.max(a.grasp ?? 0, rush)
  const sign = a.variant % 2 ? 1 : -1
  const time = a.clock * (0.93 + 0.034 * a.variant)
  const wave = Math.sin(time * 2.83),
    sway = Math.sin(time * 1.51 + 0.8 * a.variant)
  const beat = Math.sin(g.phase * 2 * Math.PI) * g.weight
  const plant = (1 - Math.min(1, g.stepLift * 2)) * g.weight
  const drag = mode === 'shambler' && a.variant % 2 === 0
  let lean, twist, bank, crouch, nod
  let jump = 0,
    shift = 0,
    reach = 0
  let jaw = 0.15 + 0.047 * wave,
    tilt = sign * 0.146 + 0.073 * sway
  switch (mode) {
    case 'shambler':
      lean = (drag ? 0.48 : 0.428) + 0.059 * wave + 0.055 * plant
      twist = 0.337 * Math.sin(a.clock * 2.7) + 0.09 * g.drive
      bank = 0.141 * Math.cos(a.clock * 2.7) + 0.112 * beat
      crouch = 0.013 + 0.038 * plant
      nod = 0.242 + 0.112 * sway - 0.095 * g.weight
      tilt += 0.108 * sign
      break
    case 'runner':
      lean = 0.422 + 0.213 * rush - 0.56 * shout + 0.051 * plant
      twist = -0.16 * g.drive + 0.122 * sway * (1 - rush)
      bank = 0.084 * g.load + 0.09 * sign * (1 - grasp)
      nod = 0.153 - 0.68 * shout - 0.26 * grasp + 0.063 * wave
      crouch = 0.028 + 0.025 * plant + 0.031 * rush
      jaw += 0.5 * shout + 0.215 * rush
      tilt *= 1 - grasp
      break
    case 'limper':
      lean = 0.482 + 0.092 * beat + 0.036 * sway
      bank = sign * 0.214 + 0.13 * beat
      twist = 0.208 * wave + 0.102 * sign * beat
      crouch = 0.064 + 0.044 * sign * beat
      nod = 0.175 + 0.109 * sign * beat
      tilt += 0.137 * sign
      shift = -0.031 * sign
      break
    case 'stalker':
      lean = 0.667 + 0.077 * g.drive + 0.054 * sway
      bank = -0.133 * g.load + 0.096 * sway
      twist = -0.19 * g.drive + 0.131 * wave
      crouch = 0.143 + 0.029 * plant
      nod = -0.126 + 0.081 * wave
      tilt += 0.088 * sway
      break
    case 'brute':
      lean = 0.418 + 0.105 * plant + 0.054 * sway
      twist = -0.182 * g.drive + 0.127 * sway
      bank = -0.158 * beat + 0.092 * sway
      crouch = 0.02 + 0.052 * plant
      nod = 0.216 + 0.058 * wave - 0.062 * g.weight
      jaw += 0.044
      break
    case 'weaver':
      lean = 0.477 + 0.068 * wave
      twist = 0.254 * Math.sin(a.clock * 4.1)
      bank = -0.185 * Math.cos(a.clock * 4.1)
      nod = 0.101 + 0.151 * wave
      crouch = 0.039 + 0.034 * plant
      tilt -= 0.151 * sway
      break
  }
  const active = pull + hit
  switch (attack) {
    case 'bite': {
      // The hands arrive first. Clamp the jaw at contact, pull the
      // shoulders back with the bite, then let the grip slip away.
      lean = lean * (1 - active) + 0.326 * pull + 0.786 * hit - 0.157 * follow
      twist = twist * (1 - active) + hand * (0.178 * pull - 0.056 * hit - 0.235 * follow)
      nod = nod * (1 - active) - 0.406 * pull - 0.227 * hit + 0.29 * clampJaw - 0.194 * follow
      tilt = blend(tilt, -0.237 * hand, hit)
      // Hold the mouth almost closed until both hands have made contact.
      // On release the jaw relaxes to idle without opening a second time.
      jaw = blend(jaw, 0.07, active)
      jaw = blend(jaw, 0.7, frame.gape * fade) * (1 - 0.96 * clampJaw)
      reach =
        Math.max(0.015, 0.091 - 0.46 * Math.max(0, 0.76 - (action.span ?? 0.76))) * hit -
        0.018 * pull -
        0.027 * follow
      crouch += 0.048 * pull + 0.037 * follow
      shift += hand * (0.033 * pull - 0.043 * hit)
      break
    }
    case 'tackle':
      lean = lean * (1 - active) + 0.617 * pull + 0.826 * hit - 0.126 * follow
      crouch += 0.078 * pull + 0.043 * hit
      twist = twist * (1 - active) + hand * (0.169 * pull - 0.286 * hit - 0.136 * follow)
      bank += hand * 0.168 * hit
      shift += hand * (0.031 * pull - 0.055 * hit)
      nod -= 0.126 * hit
      jaw = blend(jaw, 0.533, active)
      break
    case 'hook':
    case 'rake': {
      const high = attack === 'rake'
      // Hips lead the sweep. The wrist is still accelerating when the
      // torso starts braking, and travels past the centre after impact.
      twist = twist * (1 - active) + hand * ((high ? 0.482 : 0.664) * pull - 0.372 * hit - 0.306 * follow)
      bank = bank * (1 - active) + hand * (0.146 * pull - 0.137 * hit - 0.087 * follow)
      lean += -0.177 * pull + 0.177 * hit + 0.051 * follow
      nod += -0.201 * pull + 0.092 * hit - 0.145 * follow
      jaw += 0.307 * pull + 0.174 * hit
      crouch += 0.042 * pull + 0.054 * follow
      shift = shift * (1 - active) + hand * (0.06 * pull - 0.061 * hit - 0.018 * follow)
      break
    }
    case 'pounce':
      crouch += 0.132 * pull - 0.109 * flight + 0.084 * hit
      jump = 0.302 * flight
      lean += 0.116 * pull - 0.31 * flight + 0.143 * hit
      nod -= 0.195 * flight
      jaw += 0.379 * flight + 0.228 * hit
      reach += 0.036 * hit
      break
    case 'hammer':
      lean += -0.616 * pull + 0.513 * hit + 0.11 * follow
      twist += hand * (0.144 * pull - 0.133 * hit)
      crouch += 0.152 * hit
      nod += -0.279 * pull + 0.156 * hit
      jaw += 0.358 * pull
      break
  }
  // Work in facing space. The torso and the IK solver share this frame.
  lean += 0.052 * g.front * g.weight + 0.021 * Math.sin(2.6 * a.clock)
  twist += 0.062 * g.bank
  bank -= 0.067 * g.bank
  return {
    mode,
    attack,
    hand,
    pull,
    hit,
    flight,
    follow,
    after,
    fade,
    span: action?.span,
    gripX: action?.gripX ?? 0,
    gripZ: action?.gripZ,
    wave,
    sway,
    shout,
    rush,
    grasp,
    drag,
    sign,
    lean,
    twist,
    bank,
    nod,
    crouch,
    jump,
    jaw,
    tilt,
    reach,
    shift,
  }
}
