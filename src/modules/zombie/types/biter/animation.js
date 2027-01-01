export default {
  yaw: 0.12,
  attackPose(act, clips, spec, state) {
    if (act.time < spec.grip) return state(clips.get('Grab'), act.time / spec.grip)
    return state(clips.get(act.clip) ?? clips.get('Bite'), bitePhase(act.time, spec))
  },
  clip: 'Bite',
  additional: ['Claw', 'Grab'],
  cycle: [1.33],
  gait: [0.56, 0.063, 0.046, 0.863],
  variants: [
    { clip: 'SideBite', label: '侧头撕咬', rate: 1, damage: 0.9 },
    { clip: 'DeepBite', label: '俯身撕扯', rate: 1, damage: 1.14 },
  ],
}

export function bitePhase(time, spec) {
  const { wind, drive, grip, rest } = spec
  const contact = wind + drive - grip
  const t = Math.max(0, time - grip) % (contact + rest)
  return t < contact ? (0.47 * t) / contact : 0.47 + (0.53 * (t - contact)) / rest
}
