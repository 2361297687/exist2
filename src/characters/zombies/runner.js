export default {
  id: 'runner',
  label: '冲锋型',
  name: 'runner',
  speed: 1.66,
  attack: 'tackle',
  clip: 'Tackle',
  spec: {
    start: 1.78,
    reach: 1.08,
    arc: 0.58,
    // Faster launch, same complete attack cycle and time between hits.
    wind: 0.18,
    drive: 0.2,
    rest: 0.61,
    travel: 1.06,
    damage: 21,
    cool: 0.51,
  },
  variants: [
    { clip: 'Shoulder', label: '侧肩冲撞', rate: 1.12, damage: 0.9 },
    { clip: 'Snatch', label: '前扑抓击', rate: 0.93, damage: 1.14 },
  ],
  choose(a) {
    return a.limp > 0.48 ? 'hook' : this.attack
  },
  begin(a) {
    a.action.carry = 0.14 * a.runBlend
    a.action.origin = { x: a.x, z: a.z }
  },
  travelFraction(act, u) {
    const spec = this.spec
    const carry = act.carry ?? 0
    if (u < 0) return carry * (1 - (1 - act.time / spec.wind) ** 4)
    if (u >= 1) return 1
    return carry + (1 - carry) * u * u * (2 - u)
  },
  onContact(a, act, p) {
    const distance = Math.hypot(a.x - act.origin.x, a.z - act.origin.z)
    const strength = 0.48 + 0.52 * Math.min(1, distance / this.spec.travel)
    p.tackleHit = { strength, time: 0, angle: act.angle }
    return { strength }
  },
  prepare(a, d, clear, events) {
    if (!(a.limp > 0.48) && clear && d > 2.4 && d < 8.3 && !a.rush && !a.hit && !a.cool) {
      a.roar = 0.53
      a.rush = 5.6
      events.push({ type: 'roar', strength: Math.min(1, 3.5 / d) })
    }
  },
  stride(a, phase, d, clear) {
    let v = a.pace,
      side = 0
    v += a.runBlend * (2.28 + 0.26 * Math.sin(2 * phase))
    return { v, side }
  },
}
