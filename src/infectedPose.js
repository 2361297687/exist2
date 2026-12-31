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
  const hand = action?.hand ?? a.hand
  const frame = attack ? attackFrame(action) : neutral
  const w = action?.weight ?? 1
  const fade = w * w * (3 - 2 * w)
  const pull = frame.windup * fade,
    hit = frame.strike * fade,
    flight = frame.flight * fade
  const follow = frame.follow * fade,
    clampJaw = frame.clampJaw * fade
  const after = frame.after ?? 0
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
    tilt = sign * 0.104 + 0.044 * sway
  switch (mode) {
    case 'shambler':
      lean = (drag ? 0.48 : 0.428) + 0.059 * wave + 0.055 * plant
      twist = 0.278 * Math.sin(a.clock * 2.7) + 0.09 * g.drive
      bank = 0.091 * Math.cos(a.clock * 2.7) + 0.112 * beat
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
      twist = 0.19 * Math.sin(a.clock * 4.1)
      bank = -0.125 * Math.cos(a.clock * 4.1)
      nod = 0.101 + 0.151 * wave
      crouch = 0.039 + 0.034 * plant
      tilt -= 0.151 * sway
      break
  }
  const active = pull + hit
  switch (attack) {
    case 'bite': {
      // Rock back into the hold after each bite, keeping the chest
      // forward and the chin down until the next jaw opening.
      lean = lean * (1 - active) + (0.438 - 0.112 * frame.gape) * pull + 0.786 * hit - 0.157 * follow
      twist = twist * (1 - active) + hand * (0.178 * pull - 0.056 * hit - 0.235 * follow)
      nod =
        nod * (1 - active) -
        (0.174 + 0.232 * frame.gape) * pull -
        0.227 * hit +
        0.29 * clampJaw -
        0.194 * follow
      tilt = blend(tilt, -0.237 * hand, hit)
      // Hold the mouth almost closed until both hands have made contact.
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
    case 'tackle': {
      // Coil low, drive the shoulders first, then snap the chin shut.
      // A missed lunge overbalances instead of pulling against the victim.
      const yank = action.connected ? follow : 0
      const stumble = action.connected ? 0 : follow
      const stride = Math.min(1, (action.travel ?? 1) / attacks.tackle.travel)
      const bite = Math.max(0, Math.min(1, ((action.span ?? 0.72) - 0.57) / 0.15))
      lean =
        lean * (1 - active) +
        0.452 * pull +
        (0.718 + 0.061 * bite) * hit +
        0.104 * flight -
        0.266 * yank +
        0.205 * stumble
      crouch = crouch * (1 - active) + 0.169 * pull - 0.018 * hit - 0.04 * flight + 0.053 * follow
      jump = 0.062 * stride * flight
      twist = twist * (1 - active) + hand * (0.19 * pull - 0.244 * hit - 0.136 * yank + 0.076 * stumble)
      bank = bank * (1 - active) + hand * (0.08 * pull - 0.087 * hit - 0.122 * follow)
      shift += hand * (0.038 * pull - 0.068 * hit - 0.014 * yank)
      nod =
        nod * (1 - active) -
        0.303 * pull -
        0.347 * hit -
        0.126 * flight +
        0.376 * clampJaw -
        0.226 * yank +
        0.124 * stumble
      tilt = blend(tilt, -hand * 0.199, hit)
      reach = -0.036 * pull + (0.066 + 0.084 * bite) * hit - 0.069 * yank
      jaw = blend(jaw, 0.484, pull)
      jaw = blend(jaw, 0.795, hit) + 0.139 * flight
      jaw *= 1 - 0.965 * clampJaw
      break
    }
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
  if (a.limp) {
    const side = (a.wounds.leg1 || 0) - (a.wounds['leg-1'] || 0)
    crouch += 0.045 * a.limp
    bank += side * (0.125 + 0.07 * beat)
  }
  if (a.stumble) {
    const dip = Math.sin((Math.PI * a.stumble) / 0.9) ** 2
    crouch += 0.25 * dip
    lean += 0.39 * dip
    nod += 0.25 * dip
    reach += 0.068 * dip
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
    connected: action?.connected,
    elapsed: action?.time,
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
