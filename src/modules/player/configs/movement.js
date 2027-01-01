// Defaults for a new profile and the pause menu reset action.
export const movementDefaults = Object.freeze({
  walk: Object.freeze({ speed: 2, step: 0.74, acceleration: 19, brake: 19 }),
  run: Object.freeze({ speed: 4.3, step: 1.43, acceleration: 19, brake: 19 }),
})

// Disjoint speed ranges keep the walk/run blend well defined.
export const movementLimits = {
  walk: { speed: [1.4, 2.8, 0.1], step: [0.65, 0.85, 0.01] },
  run: { speed: [3, 7.5, 0.1], step: [1.3, 1.7, 0.01] },
}
for (const limits of Object.values(movementLimits)) {
  limits.acceleration = [6, 40, 1]
  limits.brake = [10, 50, 1]
}

export function movementSettings(saved) {
  const settings = {}
  for (const mode of ['walk', 'run']) {
    const group = (settings[mode] = { ...movementDefaults[mode] })
    for (const [key, [min, max, step]] of Object.entries(movementLimits[mode])) {
      const value = saved?.[mode]?.[key]
      if (Number.isFinite(value) && value >= min && value <= max)
        group[key] = Number((Math.round(value / step) * step).toFixed(2))
    }
  }
  return settings
}
