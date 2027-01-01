export default {
  id: 'limper',
  label: '跛行型',
  name: 'limper',
  speed: 1.08,
  attack: 'hook',
  clip: 'Claw',
  spec: {
    start: 1.26,
    reach: 1.27,
    arc: 1.21,
    wind: 0.28,
    drive: 0.18,
    rest: 0.39,
    travel: 0.25,
    damage: 17,
    cool: 0.41,
  },
  variants: [
    { clip: 'LowHook', label: '低位横抓', rate: 1.13, damage: 0.9 },
    { clip: 'Backhand', label: '反手爪击', rate: 0.9, damage: 1.14 },
  ],
  stride(a, phase, d, clear) {
    let v = a.pace,
      side = 0
    v *= 1 + 0.42 * Math.sin(phase) * (a.variant % 2 ? -1 : 1)
    return { v, side }
  },
}
