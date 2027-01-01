export default {
  id: 'stalker',
  label: '跃扑型',
  name: 'stalker',
  speed: 1.53,
  attack: 'pounce',
  clip: 'Pounce',
  spec: {
    start: 2.31,
    reach: 1.02,
    arc: 0.63,
    wind: 0.47,
    drive: 0.36,
    rest: 0.58,
    travel: 1.53,
    damage: 24,
    cool: 0.52,
  },
  variants: [
    { clip: 'Dive', label: '俯冲扑击', rate: 1.07, damage: 0.9 },
    { clip: 'Ambush', label: '蓄力跃扑', rate: 0.86, damage: 1.14 },
  ],
  choose(a) {
    return a.limp > 0.48 ? 'hook' : this.attack
  },
  stride(a, phase, d, clear) {
    let v = a.pace,
      side = 0
    v *= 1 + 0.13 * Math.sin(2 * phase)
    return { v, side }
  },
}
