import { Euler, Matrix4, Quaternion, Vector3 } from 'three'
import { attacks } from './infected.js'

const shoulder = new Vector3(),
  goal = new Vector3(),
  reach = new Vector3()
const pole = new Vector3(),
  xAxis = new Vector3(),
  yAxis = new Vector3(),
  zAxis = new Vector3()
const chest = new Quaternion(),
  rotation = new Euler(),
  basis = new Matrix4()
const mix = (a, b, u) => a + (b - a) * u
function ease(t, start, end) {
  const u = Math.max(0, Math.min(1, (t - start) / (end - start)))
  return u * u * (3 - 2 * u)
}

// Construct an elbow hinge in facing space. The pole lets the elbow flare
// away from the ribs. Keep a little bend at full reach to avoid elbow pops.
function solve(arm, fore, s, flare) {
  const upper = 0.302,
    lower = 0.324
  reach.subVectors(goal, shoulder)
  const length = reach.length()
  const distance =
    length < 0.56 ? Math.max(0.244, length) : 0.56 + 0.057 * (1 - Math.exp((0.56 - length) / 0.057))
  reach.normalize()
  const along = (upper * upper - lower * lower + distance * distance) / (2 * distance)
  const bend = Math.sqrt(Math.max(0, upper * upper - along * along))
  pole.set(s * (0.42 + 0.6 * flare), -0.28 - 0.64 * flare, -1 + 0.52 * flare)
  xAxis.crossVectors(reach, pole).normalize()
  pole.crossVectors(xAxis, reach)
  yAxis.copy(reach).multiplyScalar(-along).addScaledVector(pole, -bend).normalize()
  zAxis.crossVectors(xAxis, yAxis)
  arm.quaternion.setFromRotationMatrix(basis.makeBasis(xAxis, yAxis, zAxis)).premultiply(chest.invert())
  fore.rotation.set(
    -Math.acos((distance * distance - upper * upper - lower * lower) / (2 * upper * lower)),
    0,
    0,
  )
}

// Distances are metres from the chest pivot, independent of its roll.
// The wrist follows a curved path across the target instead of stopping
// when the damage event fires. The other arm trails as a counterweight.
export function infectedArm(l, g, pose, height = 0.97) {
  const { s, arm, fore, hand, knuckles } = l
  const { mode, attack, hand: lead, after: t, fade, sign, drag, grasp, shout, sway, wave } = pose
  chest.setFromEuler(rotation.set(pose.lean, pose.twist, pose.bank, 'YXZ'))
  shoulder.copy(arm.position).applyQuaternion(chest)
  const lag = Math.sin(2 * Math.PI * g.phase - 0.67) * g.weight
  const drift = s * (0.036 * sway + 0.027 * lag)
  let flare = 0.14,
    curl = 0.303 + 0.108 * s * wave,
    wrist = 0.232 + 0.082 * wave,
    roll = 0.077
  // Gravity keeps the relaxed hand below the shoulder even when the
  // head and ribs tilt. Slightly different lag on each side breaks symmetry.
  goal.copy(shoulder).add(reach.set(s * 0.041, -0.591, 0.063 + drift))
  switch (mode) {
    case 'shambler':
      if (!drag) {
        const lift = 0.41 + 0.19 * s * sway + 0.25 * g.weight
        goal.lerp(reach.set(0.285 * s, 0.226 + s * 0.065 * wave, 0.759 + drift), lift)
        flare += 0.29 * lift
        wrist += 0.22 * lift
      }
      break
    case 'runner': {
      // Hands lift on the roar and stay ahead at shoulder height. The
      // legs can sprint without pumping the hands with the stride.
      const reachWeight = Math.max(grasp, 0.55 * shout)
      goal.lerp(
        reach.set(
          s * (0.293 + 0.14 * shout + 0.026 * sway),
          1.303 - height + 0.032 * s,
          0.807 + 0.03 * s - 0.142 * shout,
        ),
        reachWeight,
      )
      flare = mix(flare, 0.71, reachWeight)
      curl = mix(curl, 0.387, reachWeight)
      wrist = mix(wrist, 0.144, reachWeight)
      roll += 0.321 * reachWeight
      break
    }
    case 'limper':
      if (s === sign) goal.z -= 0.047
      else {
        goal.y += 0.202 + 0.056 * sway
        goal.z += 0.259
        flare = 0.381
        wrist = 0.494
      }
      break
    case 'stalker':
      goal.y += 0.163 + 0.06 * s * wave
      goal.z += 0.307 + 0.062 * s * lag
      goal.x += s * 0.108
      flare = 0.76
      curl = 0.515
      break
    case 'brute':
      goal.x += s * 0.061
      goal.z += 0.041 * s * lag
      curl = 0.435
      break
    case 'weaver':
      goal.y += 0.197 + 0.116 * s * sway
      goal.z += 0.192 + 0.096 * s * wave
      goal.x += 0.069 * s
      flare = 0.471
      break
  }
  if (attack) {
    const { wind, drive, rest, grip } = attacks[attack]
    const leadArm = s === lead
    const delay = leadArm ? 0 : 0.052
    const toGrip = pose.elapsed - (grip ?? 0)
    const enter =
      attack === 'bite'
        ? ease(toGrip, -grip + delay, delay - 0.052)
        : ease(t, -wind - drive + delay, -drive + 0.025 + delay)
    const release = grip ? 0 : ease(t, Math.min(rest * 0.42, 0.176) - delay * 0.43, rest)
    const active = enter * (1 - release) * fade
    const close = ease(t, -0.061, 0.032) * (1 - ease(t, 0.123, rest * 0.9))
    const span = pose.span ?? 0.795
    let x,
      y,
      z,
      flex = 0.8,
      rotate = 0.44,
      fingers = close
    switch (attack) {
      case 'bite': {
        // Each hand closes just once. Let the elbows absorb the repeated
        // pull of the torso while the wrists stay on the shoulders.
        const catchHand = ease(toGrip, -0.25 + delay, -0.052 + delay)
        const tug = pose.follow
        x = 0.394 - 0.162 * catchHand - 0.018 * tug
        y = mix(0.127, 1.294 - height + (leadArm ? 0.074 : -0.035), catchHand) - 0.026 * tug
        // Counter the shoulder shift to keep the two hands on the victim.
        x += s * (pose.gripX - pose.shift) * catchHand
        z = mix(0.402, Math.max(0.49, (pose.gripZ ?? span) - 0.071), catchHand) - 0.018 * tug
        flex = 0.65 + 0.31 * catchHand - 0.14 * tug
        rotate = 0.226 + 0.5 * catchHand
        fingers = ease(toGrip, -0.119 + delay, -0.052 + delay)
        break
      }
      case 'tackle': {
        // Catch the shoulders just ahead of the jaw. The elbows absorb
        // the impact while the fingers tighten and draw the target in.
        const closeAt = leadArm ? -0.038 : -0.016
        const shoot = ease(t, -drive, -0.074)
        const gather = ease(t, -0.149, closeAt)
        const tug = pose.connected ? pose.follow : 0
        const slip = pose.connected ? 0 : pose.follow
        x = 0.493 - 0.256 * gather - 0.048 * tug + 0.093 * slip + s * (0.014 * shoot - pose.shift * gather)
        y = 1.234 - height + (leadArm ? 0.044 : -0.036) + 0.112 * shoot - 0.118 * tug - 0.268 * slip
        z = mix(0.48, 0.846, shoot)
        z = mix(z, Math.max(0.565, span - 0.015), ease(t, -0.078, 0.012)) - 0.123 * tug + 0.076 * slip
        fingers = ease(t, closeAt - 0.026, closeAt + 0.042) * (1 - ease(t, 0.138, 0.34))
        flex = 0.81 + 0.29 * gather
        rotate = 0.32 + 0.478 * gather
        break
      }
      case 'rake':
      case 'hook': {
        const high = attack === 'rake'
        if (leadArm) {
          const sweep = ease(t, -drive * 0.708, 0.098)
          const arc = Math.sin(Math.PI * sweep)
          x = mix(high ? 0.481 : 0.632, high ? -0.349 : -0.404, sweep)
          y = (high ? 0.691 : 0.373) - (high ? 0.696 : 0.301) * sweep + 0.085 * arc
          z = 0.135 + 0.181 * sweep + arc * Math.min(0.68, Math.max(0.536, span - 0.147))
          flex = 0.874 - 0.281 * arc
          rotate = 0.13 + 0.51 * sweep
        } else {
          const trail = ease(t, -drive * 0.61, 0.13)
          x = 0.239 + 0.173 * trail
          y = 0.096 - 0.278 * trail
          z = 0.447 - 0.443 * trail
          flex = 0.52
          fingers = 0.264
        }
        break
      }
      case 'pounce': {
        const launch = ease(t, -drive - 0.026 + delay, -0.103 + delay)
        const clamp = ease(t, -0.088, 0.096)
        x = 0.392 - 0.198 * clamp
        y = -0.097 + 0.455 * launch - 0.191 * clamp
        z = 0.065 + (span + 0.012) * launch - 0.122 * clamp
        fingers = ease(t, -0.059 + delay, 0.091 + delay)
        break
      }
      case 'hammer': {
        const slam = ease(t, -drive * 0.875 + delay * 0.32, 0.118)
        const arc = Math.sin(Math.PI * slam)
        x = 0.169 + 0.056 * arc
        y = 0.88 - 1.094 * slam
        z = 0.162 + 0.371 * slam + Math.min(0.43, Math.max(0.26, span - 0.41)) * arc
        flex = 0.47
        fingers = 0.87
        break
      }
    }
    goal.lerp(reach.set(s * x, y, z), active)
    // Bring raised hands around the shoulder rather than through it.
    if (attack === 'hammer') goal.z += 0.293 * Math.sin(Math.PI * active)
    if (attack === 'pounce') goal.x += s * 0.113 * Math.sin(Math.PI * enter) * active
    flare = mix(flare, flex, active)
    roll = mix(roll, rotate, active)
    curl = mix(curl, 0.065 + 0.928 * fingers, active)
    const claw = attack === 'rake' || attack === 'hook'
    const snap =
      claw && leadArm ? -0.09 + 0.62 * ease(t, -0.06, 0.072) : 0.344 - 0.622 * ease(t, -0.071, 0.086)
    wrist = mix(wrist, grip ? 0.18 - 0.15 * pose.hit : snap, active)
  }
  solve(arm, fore, s, flare)
  hand.rotation.set(wrist, s * roll, -s * (0.094 + 0.114 * curl), 'YXZ')
  if (knuckles) knuckles.rotation.z = -s * curl
}
