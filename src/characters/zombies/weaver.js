export default {
  id: 'weaver',
  label: '变向型',
  name: 'weaver',
  speed: 1.79,
  attack: 'rake',
  clip: 'Rake',
  spec: {
    start: 1.18,
    reach: 1.21,
    arc: 1.07,
    wind: 0.21,
    drive: 0.16,
    rest: 0.33,
    travel: 0.26,
    damage: 15,
    cool: 0.36,
  },
  variants: [
    { clip: 'CrossRake', label: '交叉爪击', rate: 1.12, damage: 0.9 },
    { clip: 'Sweep', label: '转身横扫', rate: 0.89, damage: 1.14 },
  ],
  stride(a, phase, d, clear) {
    let v = a.pace,
      side = 0
    if (clear && d > 1.55) side = 0.81 * Math.sin(a.clock * 4.1)
    return { v, side }
  },
}
