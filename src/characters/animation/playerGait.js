// The pose and the swept weapon test must use the same stride and weights.
// A normalized running total lets us accumulate rotations with slerp.
export function playerGait(g, sample) {
  const phase = (g.phase + 0.5) % 1
  const stride = g.stride ?? 1
  const side = g.side ** 2 / (g.front ** 2 + g.side ** 2 || 1)
  const run = g.sprint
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
  add(g.front < 0 ? 'BackStep' : 'Walk', stride * (1 - run) * (1 - side))
  add(g.side > 0 ? 'StepLeft' : 'StepRight', stride * (1 - run) * side)
  add(g.front < 0 ? 'RunBack' : 'Run', stride * run * (1 - side))
  add(g.side > 0 ? 'RunLeft' : 'RunRight', stride * run * side)
  return name
}
