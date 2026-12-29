import { attackFrame } from './infected.js'

const blend = (a, b, u) => a + (b - a) * u
const neutral = { windup: 0, strike: 0, flight: 0 }
// Offsets in torso space. Every attack blends from the actual walking posture
// into an anticipation, a strike matching the damage frame, then back to gait.
export function infectedPose(a) {
  const g = a.pose
  const mode = a.style.name
  const action = a.action ?? a.interrupted
  const attack = action?.kind
  const hand = action?.hand ?? a.hand
  const frame = attack ? attackFrame(action) : neutral
  const w = a.interrupted?.weight ?? 1
  const fade = w * w * (3 - 2 * w)
  const pull = frame.windup * fade,
    hit = frame.strike * fade,
    flight = frame.flight * fade
  const wave = Math.sin(a.clock * 3.5)
  const shout = Math.sin(((a.interrupted?.roar ?? a.roar) / 0.53) * Math.PI) * fade
  const rush = a.runBlend
  let lean = 0.25,
    twist = 0,
    bank = 0,
    crouch = 0,
    jump = 0,
    nod = 0
  switch (mode) {
    case 'shambler':
      lean = 0.32 + 0.046 * wave
      twist = 0.33 * Math.sin(a.clock * 2.7) + 0.16 * g.drive
      bank = 0.16 * Math.cos(a.clock * 2.7) + 0.074 * g.load
      nod = 0.12 * wave
      break
    case 'runner':
      lean = 0.204 + 0.247 * rush - 0.44 * shout
      twist = -0.23 * g.drive
      bank = 0.12 * g.load
      nod = -0.48 * shout - 0.11 * rush
      break
    case 'limper':
      lean = 0.394 + 0.124 * g.load
      bank = (a.variant % 2 ? 1 : -1) * 0.204 + 0.18 * g.load
      twist = 0.215 * wave
      crouch = 0.086 + 0.054 * g.load
      break
    case 'stalker':
      lean = 0.69 + 0.075 * g.drive
      bank = -0.17 * g.load
      twist = -0.24 * g.drive
      crouch = 0.152 + 0.031 * g.load
      nod = -0.224
      break
    case 'brute':
      lean = 0.236 + 0.055 * g.stepLift
      twist = -0.144 * g.drive
      bank = -0.115 * g.load
      crouch = 0.032
      break
    case 'weaver':
      lean = 0.33 + 0.073 * wave
      twist = 0.283 * Math.sin(a.clock * 4.1)
      bank = -0.249 * Math.cos(a.clock * 4.1)
      nod = 0.115 * wave
  }
  switch (attack) {
    case 'bite':
      lean += -0.19 * pull + 0.54 * hit
      twist += 0.13 * hand * (pull - hit)
      nod += -0.39 * pull + 0.37 * hit
      break
    case 'tackle':
      lean += 0.19 * pull + 0.33 * hit
      crouch += 0.163 * pull
      twist += hand * (0.29 * pull - 0.34 * hit)
      break
    case 'hook':
      twist += hand * (0.68 * pull - 0.87 * hit)
      bank += hand * (0.21 * pull - 0.24 * hit)
      break
    case 'pounce':
      crouch += 0.167 * pull - 0.065 * flight
      jump = 0.288 * flight
      lean += 0.11 * pull - 0.342 * flight + 0.177 * hit
      break
    case 'hammer':
      lean += -0.49 * pull + 0.672 * hit
      crouch += 0.166 * hit
      nod += -0.211 * pull + 0.277 * hit
      break
    case 'rake':
      twist += hand * (0.394 * pull - 0.558 * hit)
      lean += 0.235 * hit
      break
  }
  return { mode, attack, hand, pull, hit, flight, wave, shout, rush, lean, twist, bank, nod, crouch, jump }
}

export function infectedArm(l, g, pose) {
  const { s, arm, fore, hand } = l
  const { mode, attack, hand: lead, wave, shout, rush, hit, pull } = pose
  const swing = -s * g.armDrive
  let pitch = -0.55,
    spread = 0.13,
    out = 0.19,
    elbow = -0.39,
    wrist = 0.23
  switch (mode) {
    case 'shambler':
      pitch = -1.674 + 0.154 * s * wave + 0.119 * swing
      elbow = -0.397 + 0.125 * wave
      wrist = 0.64 + 0.26 * s * wave
      spread = 0.135 + 0.103 * s * wave
      break
    case 'runner':
      pitch = -0.25 + 0.79 * swing - 0.83 * shout - 0.32 * rush
      spread = 0.25 + 0.28 * rush + 0.35 * shout
      out = 0.26 + 0.22 * rush + 0.54 * shout
      elbow = -0.99 + 0.214 * swing
      break
    case 'limper':
      pitch = s > 0 ? -0.285 + 0.17 * swing : -1.17 + 0.18 * wave
      elbow = s > 0 ? -0.19 : -0.679 + 0.28 * wave
      wrist = 0.43 * s
      break
    case 'stalker':
      pitch = -1.06 + 0.48 * swing
      spread = 0.574
      elbow = -0.627 + 0.29 * swing
      out = 0.319
      break
    case 'brute':
      pitch = -0.13 + 0.42 * swing
      elbow = -0.237
      out = 0.36
      break
    case 'weaver':
      pitch = -0.88 + 0.655 * swing + 0.174 * s * wave
      elbow = -0.854 + 0.343 * s * wave
      spread = 0.354 + 0.273 * s * wave
      out = 0.274
  }
  const amount = pull + hit
  const dominant = s === lead
  // Each channel contains the angles at full anticipation and at contact.
  function target(current, wind, strike) {
    return current * (1 - amount) + pull * wind + hit * strike
  }
  switch (attack) {
    case 'bite':
      pitch = target(pitch, -1.34, -2.14)
      spread = target(spread, 0.76, -0.387)
      elbow = target(elbow, -0.72, -0.61)
      break
    case 'tackle':
      pitch = target(pitch, 0.23, dominant ? -1.68 : -1.29)
      spread = target(spread, 0.74, -0.151)
      elbow = target(elbow, -1.26, -0.829)
      break
    case 'hook':
      pitch = target(pitch, dominant ? -1.12 : -0.17, dominant ? -1.88 : -0.66)
      spread = target(spread, dominant ? 1.233 : 0.2, dominant ? -0.78 : 0.52)
      elbow = target(elbow, -1.31, dominant ? -0.45 : -0.75)
      break
    case 'pounce':
      pitch = target(pitch, 0.26, -2.28)
      spread = target(spread, 0.85, -0.21)
      elbow = target(elbow, -0.72, -0.24)
      break
    case 'hammer':
      pitch = target(pitch, -2.708, -1.82)
      elbow = target(elbow, -0.94, -0.18)
      spread = target(spread, -0.1, -0.284)
      out = target(out, 0.05, 0.01)
      break
    case 'rake':
      pitch = target(pitch, dominant ? -2.21 : -1.04, dominant ? -1.48 : -2.03)
      spread = target(spread, dominant ? 0.84 : 0.131, dominant ? -0.612 : 0.024)
      elbow = target(elbow, -0.52, -0.16)
      break
  }
  arm.rotation.set(pitch, s * spread, s * out, 'YXZ')
  fore.rotation.set(elbow, 0, -s * 0.105)
  hand.rotation.set(blend(wrist, -0.14, amount), s * 0.13, -s * 0.125)
}
