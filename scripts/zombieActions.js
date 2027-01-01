import { behaviours } from '../src/characters/zombies/registry.js'
import { MathUtils, Quaternion, Euler, Vector3 } from 'three'
const { sin, cos, PI } = Math
const smooth = (t, a, b) => MathUtils.smoothstep(t, a, b)
const pulse = (t, a, b, c) => smooth(t, a, b) - smooth(t, b, c)
const pose = (bone, u, x, y = 0, z = 0) =>
  bone.quaternion.slerp(new Quaternion().setFromEuler(new Euler(x, y, z, 'YXZ')), u)

export function zombieActions(type, sources) {
  const style = behaviours.find((b) => b.name === type)
  const walk = sources.get('Walk').duration
  const durations = {
    IdleSway: 2.9,
    IdleHang: 3.2,
    IdleTwitch: 2.1,
    WalkDrag: walk,
    WalkReach: walk,
    WalkSlack: walk,
    Alert: 0.38,
    Search: 2.6,
    Turn: 0.58,
    Stumble: 0.9,
    Miss: 0.34,
    Fall: 0.46,
    Rise: 1.22,
    Crawl: 1.65,
    GroundStrike: 0.85,
  }
  for (const v of style.variants) durations[v.clip] = sources.get(style.clip).duration / v.rate
  return { style, durations }
}

// Keep the feet on the original stride timeline. The shoulder swing lags
// behind the hips, while the head leads a change of attention.
// Ground contact is solved while baking, not on every game frame.
function floorContact({ pelvis, limbs }) {
  pelvis.updateWorldMatrix(true, true)
  let lift = 0
  for (const { shin, foot, fore, hand } of limbs) {
    for (const [bone, y, z, clearance] of [
      [shin, 0, 0, 0.082],
      [foot, 0, 0, 0.075],
      [foot, -0.045, 0.144, 0.029],
      [fore, 0, 0, 0.045],
      [hand, -0.1, 0, 0.022],
    ]) {
      lift = Math.max(lift, clearance - new Vector3(0, y, z).applyMatrix4(bone.matrixWorld).y)
    }
  }
  pelvis.position.y += lift
}

export function zombieFrame(r, name, t, style, sample) {
  const { pelvis, body, head, jaw, limbs } = r
  const wave = 2 * PI * t,
    sway = sin(wave),
    breath = 1 - cos(wave)
  const alt = style.variants.findIndex((v) => v.clip === name)
  if (alt >= 0) {
    sample(style.clip, t)
    const { wind, drive, rest } = style.spec
    const contact = style.attack === 'bite' ? 0.47 : (wind + drive) / (wind + drive + rest)
    const load = pulse(t, 0, contact * 0.61, contact)
    const snap = pulse(t, contact * 0.63, contact, 1)
    const side = alt ? 1 : -1
    const yaw = { bite: 0.12, tackle: 0.23, pounce: 0.16, hammer: 0.29, rake: 0.4, hook: 0.34 }[style.attack]
    const twist = side * yaw * (snap - 0.83 * load)
    body
      .rotateY(twist)
      .rotateX((alt ? 0.13 : -0.055) * (snap - load))
      .rotateZ(side * 0.09 * snap)
    head.rotateY(-0.55 * twist).rotateZ(-side * 0.18 * snap)
    jaw.rotateX(0.12 * load)
    for (const { arm, fore, s } of limbs) {
      if (style.attack === 'bite') {
        arm.rotateY(-twist)
        continue
      }
      arm.rotateX((side === s ? -0.19 : 0.21) * snap + 0.17 * load).rotateZ(s * (alt ? -0.13 : 0.21) * load)
      fore.rotateX(-0.29 * load + 0.1 * snap)
    }
    return
  }
  sample(name.startsWith('Walk') ? 'Walk' : 'Idle', t)
  if (['Fall', 'Rise', 'Crawl', 'GroundStrike'].includes(name)) {
    // Blend towards the same supported pose at the boundaries of all
    // ground actions. Bring the knees under the hips before standing.
    const rising = name === 'Rise',
      falling = name === 'Fall'
    const u = rising ? 1 - smooth(t, 0.22, 1) : falling ? smooth(t, 0, 0.93) : 1
    const knee = rising ? pulse(t, 0, 0.46, 0.94) : falling ? pulse(t, 0, 0.57, 1) : 0
    const pull = name === 'Crawl' ? sway : 0,
      reach = name === 'GroundStrike' ? pulse(t, 0.12, 0.435, 0.87) : 0
    pelvis.position.y = MathUtils.lerp(pelvis.position.y, 0.19, u) + 0.053 * knee + 0.022 * pull * pull
    pelvis.position.z *= 1 - u
    pose(pelvis, u, 1.46 - 0.12 * knee, 0.075 * pull)
    pose(body, u, -0.21 - 0.25 * knee - 0.13 * reach, -0.15 * pull - 0.18 * reach)
    pose(head, u, -0.69 - 0.09 * reach)
    for (const { arm, fore, thigh, shin, foot, s } of limbs) {
      const forward = s * pull
      pose(thigh, u, -0.04 - 0.6 * knee - 0.12 * forward, 0, 0.12 * s)
      pose(shin, u, 0.32 + 1.09 * knee + 0.13 * forward)
      pose(foot, u, 0.31)
      pose(arm, u, -1.48 - 0.38 * forward - (s < 0 ? 0.7 * reach : 0), 0, 0.24 * s)
      pose(fore, u, -1.38 + 0.28 * forward + (s < 0 ? 1.02 * reach : 0))
    }
    floorContact(r)
    return
  }
  const twitch = pulse(t, 0.3, 0.36, 0.49) - 0.5 * pulse(t, 0.5, 0.56, 0.8)
  const lurch = pulse(t, 0, 0.32, 1)
  switch (name) {
    case 'IdleSway':
      body.rotateZ(0.13 * sway).rotateY(0.09 * breath)
      head.rotateZ(-0.07 * sway)
      break
    case 'IdleHang':
      body.rotateX(0.13 + 0.045 * breath)
      head.rotateX(0.18 + 0.04 * sway)
      break
    case 'IdleTwitch':
      head.rotateZ(0.26 * twitch).rotateY(-0.23 * twitch)
      jaw.rotateX(0.18 * twitch)
      body.rotateZ(-0.071 * twitch)
      break
    case 'WalkDrag':
      body.rotateZ(0.1 + 0.061 * sway)
      head.rotateZ(0.09)
      break
    case 'WalkReach':
      body.rotateX(0.09 + 0.03 * sway)
      head.rotateX(-0.14)
      break
    case 'WalkSlack':
      body.rotateY(0.13 * sway).rotateZ(0.05 * sway)
      break
    case 'Alert':
      head.rotateX(-0.28 * lurch)
      body.rotateX(-0.16 * lurch)
      jaw.rotateX(0.24 * lurch)
      break
    case 'Search':
      head.rotateY(0.69 * sway)
      body.rotateY(0.21 * sin(wave * 2))
      break
    case 'Turn':
      head.rotateY(0.43 * lurch)
      body.rotateY(0.19 * lurch)
      break
    case 'Stumble':
      body.rotateX(0.48 * lurch).rotateZ(-0.24 * lurch)
      head.rotateX(0.21 * pulse(t, 0.12, 0.39, 0.85))
      break
    case 'Miss':
      body.rotateX(0.19 * lurch).rotateY(-0.26 * lurch)
      break
  }
  for (const { s, arm, fore } of limbs) {
    if (name === 'IdleHang' || name === 'WalkSlack' || (name === 'WalkDrag' && s < 0)) {
      pose(arm, 0.85, -0.24 + s * 0.15 * sway, 0, s * 0.13)
      pose(fore, 0.83, -0.19 - 0.08 * s * sway)
    } else if (name === 'WalkReach') {
      pose(arm, 0.86, -1.56 + s * (0.23 + 0.14 * sway), s * 0.11, s * 0.21)
      pose(fore, 0.8, -0.3 + 0.12 * s * sway)
    } else if (name === 'Stumble' || name === 'Miss') arm.rotateZ(s * 0.48 * lurch).rotateX(-0.25 * lurch)
  }
}
