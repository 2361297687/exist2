import { attackFrame } from './infected.js'

const blend = (a, b, u) => a + (b - a) * u
const neutral = { windup: 0, strike: 0, flight: 0, follow: 0, clampJaw: 0 }

// Gait beats follow planted feet. The slower sway and head movements
// continue while loitering, out of phase across the group.
export function infectedPose(a) {
  const g = a.pose,
    mode = a.style.name
  const action = a.action ?? a.interrupted
  const attack = action?.kind,
    hand = action?.hand ?? a.hand
  const frame = attack ? attackFrame(action) : neutral
  const w = a.interrupted?.weight ?? 1
  const fade = w * w * (3 - 2 * w)
  const pull = frame.windup * fade,
    hit = frame.strike * fade,
    flight = frame.flight * fade
  const follow = frame.follow * fade,
    clampJaw = frame.clampJaw * fade
  const shout = Math.sin(((a.interrupted?.roar ?? a.roar) / 0.53) * Math.PI) * fade
  const rush = a.runBlend
  const sign = a.variant % 2 ? 1 : -1
  const wave = Math.sin(a.clock * 3.5),
    sway = Math.sin(a.clock * 1.63 + 0.8 * a.variant)
  const beat = Math.sin(g.phase * 2 * Math.PI) * g.weight
  const plant = (1 - Math.min(1, g.stepLift * 2)) * g.weight
  const drag = mode === 'shambler' && a.variant % 2 === 0
  let lean = 0.25,
    twist = 0,
    bank = 0,
    crouch = 0,
    jump = 0,
    nod = 0
  let jaw = 0.105 + 0.045 * wave,
    tilt = 0.09 * sign + 0.055 * sway,
    reach = 0
  switch (mode) {
    case 'shambler':
      lean = (drag ? 0.47 : 0.32) + 0.066 * wave + 0.052 * plant
      twist = 0.34 * Math.sin(a.clock * 2.7) + 0.09 * g.drive
      bank = 0.157 * Math.cos(a.clock * 2.7) + 0.093 * beat
      crouch = 0.004 + 0.031 * plant
      nod = (drag ? 0.32 : 0.095) + 0.126 * wave
      tilt += 0.16 * sign
      break
    case 'runner':
      lean = 0.235 + 0.34 * rush - 0.52 * shout + 0.076 * plant
      twist = -0.31 * g.drive + 0.11 * sway * (1 - rush)
      bank = 0.127 * g.load
      nod = -0.54 * shout - 0.08 * rush + 0.075 * wave
      crouch = 0.035 * plant + 0.067 * rush
      jaw += 0.52 * shout + 0.28 * rush
      tilt *= 1 - rush
      break
    case 'limper':
      lean = 0.4 + 0.143 * beat + 0.046 * sway
      bank = sign * 0.224 + 0.161 * beat
      twist = 0.213 * wave + 0.092 * sign * beat
      crouch = 0.057 + 0.044 * sign * beat
      nod = 0.17 + 0.157 * sign * beat
      tilt += 0.205 * sign
      break
    case 'stalker':
      lean = 0.699 + 0.075 * g.drive + 0.037 * sway
      bank = -0.17 * g.load + 0.069 * sway
      twist = -0.24 * g.drive + 0.1 * wave
      crouch = 0.157 + 0.032 * plant
      nod = -0.227 + 0.068 * wave
      reach = 0.031
      break
    case 'brute':
      lean = 0.335 + 0.082 * plant + 0.043 * sway
      twist = -0.207 * g.drive + 0.118 * sway
      bank = -0.137 * beat + 0.075 * sway
      crouch = 0.012 + 0.037 * plant
      nod = 0.158 + 0.09 * wave
      break
    case 'weaver':
      lean = 0.36 + 0.083 * wave
      twist = 0.275 * Math.sin(a.clock * 4.1)
      bank = -0.216 * Math.cos(a.clock * 4.1)
      nod = 0.142 * wave
      tilt -= 0.16 * sway
      break
  }
  switch (attack) {
    case 'bite':
      // Rock back, open wide, thrust the head between the grabbing
      // hands, clamp at contact and pull to one side before letting go.
      lean = lean * (1 - pull - hit) + 0.105 * pull + 0.742 * hit - 0.154 * follow
      twist = twist * (1 - pull - hit) + hand * (0.178 * pull - 0.077 * hit - 0.29 * follow)
      nod = nod * (1 - pull - hit) - 0.42 * pull - 0.125 * hit + 0.23 * clampJaw - 0.19 * follow
      tilt = blend(tilt, -0.19 * hand, hit)
      jaw = blend(jaw, 0.69, pull + hit) * (1 - 0.96 * clampJaw)
      reach = 0.072 * hit - 0.021 * pull
      crouch += 0.057 * pull + 0.041 * follow
      break
    case 'tackle':
      lean += 0.135 * pull + 0.344 * hit - 0.14 * follow
      crouch += 0.155 * pull + 0.056 * hit
      twist += hand * (0.37 * pull - 0.397 * hit - 0.149 * follow)
      bank += hand * 0.221 * hit
      nod += 0.182 * pull - 0.141 * hit
      jaw = blend(jaw, 0.52, pull + hit)
      break
    case 'hook':
    case 'rake': {
      const high = attack === 'rake'
      twist = twist * (1 - pull - hit) + hand * ((high ? 0.5 : 0.676) * pull - 0.32 * hit - 0.41 * follow)
      bank += hand * (0.182 * pull - 0.119 * hit - 0.115 * follow)
      lean += -0.08 * pull + 0.23 * hit + 0.066 * follow
      nod += -0.2 * pull + 0.217 * hit
      jaw += 0.281 * pull + 0.156 * hit
      crouch += 0.058 * pull + 0.049 * follow
      break
    }
    case 'pounce':
      crouch += 0.145 * pull - 0.087 * flight + 0.061 * hit
      jump = 0.321 * flight
      lean += 0.073 * pull - 0.32 * flight + 0.16 * hit
      nod -= 0.168 * flight
      jaw += 0.42 * flight + 0.253 * hit
      reach += 0.019 * hit
      break
    case 'hammer':
      lean += -0.57 * pull + 0.642 * hit + 0.1 * follow
      crouch += 0.157 * hit
      nod += -0.29 * pull + 0.26 * hit
      jaw += 0.353 * pull
      break
  }
  return {
    mode,
    attack,
    hand,
    pull,
    hit,
    flight,
    follow,
    wave,
    sway,
    shout,
    rush,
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
  }
}

export function infectedArm(l, g, pose) {
  const { s, arm, fore, hand, knuckles } = l
  const { mode, attack, hand: lead, wave, sway, shout, rush, hit, pull, flight, follow, drag, sign } = pose
  const swing = -s * g.armDrive
  let pitch = -0.55,
    spread = 0.125,
    out = 0.173,
    elbow = -0.39,
    wrist = 0.28,
    curl = 0.27
  switch (mode) {
    case 'shambler':
      if (drag) {
        pitch = -0.4 + 0.217 * swing + 0.126 * s * sway
        elbow = -0.146 - 0.065 * wave
        wrist = 0.46 + 0.1 * sway
        out = 0.133
      } else {
        pitch = -1.68 + 0.184 * s * wave + 0.128 * swing
        elbow = -0.35 + 0.126 * wave
        wrist = 0.634 + 0.191 * s * wave
        spread = 0.131 + 0.111 * s * wave
      }
      break
    case 'runner':
      pitch = -0.36 + (0.69 + 0.62 * rush) * swing - 1.14 * shout - 0.216 * rush
      spread = 0.212 + 0.215 * rush + 0.512 * shout
      out = 0.22 + 0.22 * rush + 0.459 * shout
      elbow = -0.649 - 0.647 * rush + 0.26 * swing + 0.28 * shout
      wrist = 0.23 - 0.36 * rush
      curl += 0.21 * rush
      break
    case 'limper':
      pitch = s === sign ? -0.396 + 0.179 * swing : -1.11 + 0.211 * wave
      elbow = s === sign ? -0.178 : -0.691 + 0.2 * wave
      wrist = 0.465 * s
      break
    case 'stalker':
      pitch = -1.14 + 0.48 * swing + 0.08 * sway
      spread = 0.587
      elbow = -0.654 + 0.277 * swing
      out = 0.34
      curl = 0.55
      break
    case 'brute':
      pitch = -0.296 + 0.48 * swing + 0.1 * s * wave
      elbow = -0.178 - 0.099 * sway
      out = 0.291
      wrist = 0.314
      curl = 0.61
      break
    case 'weaver':
      pitch = -0.92 + 0.673 * swing + 0.156 * s * wave
      elbow = -0.832 + 0.315 * s * wave
      spread = 0.367 + 0.24 * s * wave
      out = 0.282
  }
  const amount = pull + hit,
    dominant = s === lead
  const target = (current, wind, strike) => current * (1 - amount) + pull * wind + hit * strike
  switch (attack) {
    case 'bite':
      pitch = target(pitch, -1.34, -2.31) + 0.26 * follow
      spread = target(spread, 0.69, -0.263) - 0.22 * follow
      out = target(out, 0.49, 0.128)
      elbow = target(elbow, -0.738, -0.431) - 0.42 * follow
      break
    case 'tackle':
      pitch = target(pitch, 0.17, dominant ? -1.63 : -1.32)
      spread = target(spread, 0.698, -0.134)
      elbow = target(elbow, -1.234, -0.789) - 0.215 * follow
      break
    case 'hook':
    case 'rake': {
      const high = attack === 'rake'
      pitch =
        target(pitch, dominant ? (high ? -2.52 : -1.375) : -0.51, dominant ? -2.074 : -0.544) +
        (high ? 0.84 : 0.234) * follow
      spread =
        target(spread, dominant ? 0.794 : 0.127, dominant ? -0.085 : 0.49) - (dominant ? 0.47 : 0) * follow
      out = target(out, dominant ? 0.605 : 0.18, dominant ? 0.118 : 0.295)
      elbow = target(elbow, dominant ? -0.996 : -0.543, dominant ? -0.185 : -0.87) - 0.557 * follow
      break
    }
    case 'pounce':
      pitch = target(pitch, 0.137, -2.225) - 1.031 * flight
      spread = target(spread, 0.865, -0.261)
      elbow = target(elbow, -0.696, -0.305) - 0.36 * follow
      break
    case 'hammer':
      pitch = target(pitch, -2.623, -1.988) + 0.549 * follow
      elbow = target(elbow, -0.895, -0.226)
      spread = target(spread, -0.125, -0.263)
      out = target(out, 0.072, 0.057)
      curl = 0.78
      break
  }
  arm.rotation.set(pitch, s * spread, s * out, 'YXZ')
  fore.rotation.set(elbow, 0, -s * 0.105)
  hand.rotation.set(target(wrist, 0.42, -0.294) - 0.252 * follow, s * (0.13 + 0.19 * hit), -s * 0.125)
  if (knuckles) knuckles.rotation.z = -s * target(curl, 0.08, 0.9)
}
