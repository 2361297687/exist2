import { transition, advance } from './EntityLifecycle.js'

export class SimulationLOD {
  constructor(levels) {
    this.levels = levels
  }
  interval(actor, observers, ranges) {
    let nearest = Infinity
    for (let i = 0; i < observers.length; i++) {
      const p = observers[i]
      const d = (actor.x - p.x) ** 2 + (actor.z - p.z) ** 2
      if (ranges?.[i] > 0 && d <= ranges[i] ** 2) return 0
      if (d < nearest) nearest = d
    }
    for (const level of this.levels) {
      if (nearest <= level.squared) return level.interval
    }
    return Infinity
  }
  step(record, dt, observers, priority, ranges) {
    transition(record, priority ? 0 : this.interval(record.actor, observers, ranges))
    return advance(record, dt)
  }
}
