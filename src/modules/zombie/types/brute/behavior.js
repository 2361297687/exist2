export default {
  stride(a, phase, d, clear) {
    let v = a.pace,
      side = 0
    v *= 1 + 0.24 * Math.cos(phase * 2)
    return { v, side }
  },
}
