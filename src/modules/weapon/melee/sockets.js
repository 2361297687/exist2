import { bar, handles } from '../types/chainsaw/geometry.js'

// Unscaled coordinates relative to grip. The renderer and collision sampler
// apply the same Y scale when the tool is held.
export const tip = [0, 0.91, 0]
export const edge = [0, 0.84, 0.181]
export const pick = [0, 0.811, -0.18]

export function meleeSockets(spec) {
  if (spec.action === 'saw')
    return {
      frontHandle: handles[1],
      barStart: [0, bar.y, bar.start],
      barEnd: [0, bar.y, bar.end],
    }
  if (spec.tool) return spec.blunt ? { tip } : { tip, edge, pick }
  return {}
}
