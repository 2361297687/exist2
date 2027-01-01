// Metres travelled per two footfalls. Shared by the GLB baker and the
// distance clock so the support foot cancels root translation.
export const walkSpeed = 2.2
export function walkingPace(front, side) {
  return walkSpeed * (1 - 0.14 * Math.max(0, -front) - 0.061 * Math.abs(side))
}
export const walkLengths = {
  forward: 1.68,
  back: 1.34,
  side: 1.31,
  diagonal: 1.64,
  retreat: 1.35,
}

const infectedLengths = {
  shambler: [1.33],
  runner: [1.56, 2.68],
  limper: [1.23],
  stalker: [1.52],
  brute: [1.47],
  weaver: [1.55],
}

export function infectedCycle(direction, run) {
  const [walk, sprint = walk] = infectedLengths[direction]
  return walk + (sprint - walk) * run
}

export function chargeWeight(runBlend) {
  const t = Math.max(0, Math.min(1, runBlend / 0.92))
  return t * t * (3 - 2 * t)
}

// Ordered by heading relative to the pelvis. Every clip starts on the
// same foot, so turning the aim never restarts a step.
export const headings = [
  ['forward', 'Walk'],
  ['diagonal', 'StepForwardLeft'],
  ['side', 'StepLeft'],
  ['retreat', 'StepBackLeft'],
  ['back', 'BackStep'],
  ['retreat', 'StepBackRight'],
  ['side', 'StepRight'],
  ['diagonal', 'StepForwardRight'],
]
export const sector = (g) => (8 + (Math.atan2(g.side, g.front) * 4) / Math.PI) % 8
export function playerCycle(g) {
  const angle = sector(g)
  const i = Math.floor(angle)
  const start = walkLengths[headings[i][0]]
  const end = walkLengths[headings[(i + 1) % 8][0]]
  return start + (end - start) * (angle - i)
}
