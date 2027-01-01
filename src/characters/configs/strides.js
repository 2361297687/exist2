// Metres travelled per two footfalls. Shared by the GLB baker and the
// distance clock so the support foot cancels root translation.
export const strides = {
  forward: [1.56, 3.36],
  back: [1.24, 2.82],
  side: [1.23, 2.91],
  diagonal: [1.52, 3.12],
  retreat: [1.25, 2.86],
  shambler: [1.33],
  runner: [1.56, 2.68],
  limper: [1.23],
  stalker: [1.52],
  brute: [1.47],
  weaver: [1.55],
}

export function cycleLength(direction, run) {
  const [walk, sprint = walk] = strides[direction]
  return walk + (sprint - walk) * run
}

export function chargeWeight(runBlend) {
  const t = Math.max(0, Math.min(1, runBlend / 0.92))
  return t * t * (3 - 2 * t)
}

// Ordered by heading relative to the pelvis. Each pair starts on the
// same foot, so turning the aim never restarts a step.
export const headings = [
  ['forward', 'Walk', 'Run'],
  ['diagonal', 'StepForwardLeft', 'RunForwardLeft'],
  ['side', 'StepLeft', 'RunLeft'],
  ['retreat', 'StepBackLeft', 'RunBackLeft'],
  ['back', 'BackStep', 'RunBack'],
  ['retreat', 'StepBackRight', 'RunBackRight'],
  ['side', 'StepRight', 'RunRight'],
  ['diagonal', 'StepForwardRight', 'RunForwardRight'],
]
export const sector = (g) => (8 + (Math.atan2(g.side, g.front) * 4) / Math.PI) % 8
export function playerCycle(g) {
  const angle = sector(g)
  const i = Math.floor(angle)
  const start = cycleLength(headings[i][0], g.sprint)
  const end = cycleLength(headings[(i + 1) % 8][0], g.sprint)
  return start + (end - start) * (angle - i)
}
