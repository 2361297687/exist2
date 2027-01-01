export default {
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
