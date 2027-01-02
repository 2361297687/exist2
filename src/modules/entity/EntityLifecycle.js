// A transition drops unsimulated time: never apply a half-second idle slice
// to a newly started hit, attack or wake-up.
export function transition(record, interval) {
  if (record.interval === interval) return
  record.interval = interval
  record.sleeping = interval === Infinity
  record.elapsed = 0
  // Spread a batch over 64 phases without consuming gameplay RNG. Phase
  // affects the deadline only, never the elapsed time passed to physics.
  record.credit = record.sleeping ? 0 : ((((record.id - 1) * 17) % 64) * interval) / 64
}

export function advance(record, dt) {
  if (record.sleeping) return 0
  if (!record.interval) return dt
  record.elapsed += dt
  record.credit += dt
  if (record.credit + 1e-9 < record.interval) return 0
  record.credit = Math.max(0, record.credit - record.interval) % record.interval
  const elapsed = record.elapsed
  record.elapsed = 0
  return elapsed
}
