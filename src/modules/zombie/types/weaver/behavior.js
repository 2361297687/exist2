export default {
  stride(a, phase, d, clear) {
    let v = a.pace,
      side = 0
    if (clear && d > 1.55) side = 0.81 * Math.sin(a.clock * 4.1)
    return { v, side }
  },
}
