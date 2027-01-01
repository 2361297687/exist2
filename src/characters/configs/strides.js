// Metres travelled per two footfalls. Shared by the GLB baker and the
// distance clock so the support foot cancels root translation.
export const jogSpeed = 2.75
export function jogPace(front, side) {
  return jogSpeed * (1 - 0.14 * Math.max(0, -front) - 0.061 * Math.abs(side))
}
export const jogLengths = {
  forward: 1.98,
  back: 1.7,
  side: 1.69,
  diagonal: 1.92,
  retreat: 1.72,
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
  ['forward', 'Jog'],
  ['diagonal', 'JogForwardLeft'],
  ['side', 'JogLeft'],
  ['retreat', 'JogBackLeft'],
  ['back', 'JogBack'],
  ['retreat', 'JogBackRight'],
  ['side', 'JogRight'],
  ['diagonal', 'JogForwardRight'],
]
export const sector = (g) => (8 + (Math.atan2(g.side, g.front) * 4) / Math.PI) % 8
export function playerCycle(g) {
  const angle = sector(g)
  const i = Math.floor(angle)
  const start = jogLengths[headings[i][0]]
  const end = jogLengths[headings[(i + 1) % 8][0]]
  return start + (end - start) * (angle - i)
}
