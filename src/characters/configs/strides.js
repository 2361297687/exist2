import { movementDefaults } from './movement.js'

// Keep clip reference values independent of menu presets. The same settings
// must produce the same pose before and after a change to the defaults.
export const authoredGait = {
  walk: { speed: 1.8, step: 0.78 },
  run: { speed: 5.5, step: 1.55 },
}

export function directionFactor(front, side) {
  return 1 - 0.14 * Math.max(0, -front) - 0.061 * Math.abs(side)
}
export function playerPace(front, side, run, settings = movementDefaults) {
  return (run ? settings.run : settings.walk).speed * directionFactor(front, side)
}
export const walkLengths = {
  forward: authoredGait.walk.step * 2,
  back: 1.29,
  side: 1.26,
  diagonal: 1.5,
  retreat: 1.31,
}
export const runLengths = {
  forward: authoredGait.run.step * 2,
  back: 2.67,
  side: 2.72,
  diagonal: 3,
  retreat: 2.66,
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
  ['forward', 'Walk', 'Run'],
  ['diagonal', 'WalkForwardLeft', 'RunForwardLeft'],
  ['side', 'WalkLeft', 'RunLeft'],
  ['retreat', 'WalkBackLeft', 'RunBackLeft'],
  ['back', 'WalkBack', 'RunBack'],
  ['retreat', 'WalkBackRight', 'RunBackRight'],
  ['side', 'WalkRight', 'RunRight'],
  ['diagonal', 'WalkForwardRight', 'RunForwardRight'],
]
export const sector = (g) => (8 + (Math.atan2(g.side, g.front) * 4) / Math.PI) % 8
function cycleLength(direction, run) {
  return walkLengths[direction] + (runLengths[direction] - walkLengths[direction]) * run
}
export function playerCycle(g) {
  const angle = sector(g)
  const i = Math.floor(angle)
  const start = cycleLength(headings[i][0], g.runWeight)
  const end = cycleLength(headings[(i + 1) % 8][0], g.runWeight)
  return (start + (end - start) * (angle - i)) * (g.stepScale ?? 1)
}
