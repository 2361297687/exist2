export default {
  id: 'brute',
  label: '重击型',
  name: 'brute',
  speed: 1.02,
  attack: 'hammer',
  clip: 'Hammer',
  spec: {
    start: 1.39,
    reach: 1.1,
    arc: 0.95,
    wind: 0.63,
    drive: 0.2,
    rest: 0.7,
    travel: 0.49,
    damage: 32,
    cool: 0.46,
  },
  variants: [
    { clip: 'Slam', label: '单侧重砸', rate: 1.14, damage: 0.9 },
    { clip: 'Crush', label: '双手下砸', rate: 0.84, damage: 1.14 },
  ],
  stride(a, phase, d, clear) {
    let v = a.pace,
      side = 0
    v *= 1 + 0.24 * Math.cos(phase * 2)
    return { v, side }
  },
}
