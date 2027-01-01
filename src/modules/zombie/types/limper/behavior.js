export default {
  stride(a, phase, d, clear) {
    let v = a.pace,
      side = 0
    v *= 1 + 0.42 * Math.sin(phase) * (a.variant % 2 ? -1 : 1)
    return { v, side }
  },
}
