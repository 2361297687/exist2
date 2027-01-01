import { headings, sector } from '../configs/strides.js'
// The pose and the swept weapon test must use the same stride and weights.
// A normalized running total lets us accumulate rotations with slerp.
export function playerGait(g, sample) {
  const phase = (g.phase + 0.5) % 1
  const stride = g.stride ?? 1
  const running = g.runWeight ?? 0
  const angle = sector(g)
  const first = Math.floor(angle)
  const fraction = angle - first
  let total = 0
  let dominant = 0
  let name
  function add(clip, weight, u = phase) {
    if (weight < 0.0001) return
    total += weight
    sample(clip, u, weight / total)
    if (weight > dominant) {
      dominant = weight
      name = clip
    }
  }
  add('Idle', 1 - stride, 0)
  for (let k = 0; k < 2; k++) {
    const [, walk, run] = headings[(first + k) % 8]
    const w = stride * (k ? fraction : 1 - fraction)
    add(walk, w * (1 - running))
    add(run, w * running)
  }
  return name
}
