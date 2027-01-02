export function simulate(game, alive, dt) {
  const { entities, combatRange } = game
  const ranges = combatRange && alive.map(combatRange)
  for (const a of game.enemies) {
    if (a.hp <= 0) {
      if (a.ragdoll?.settled) a.dead += dt
      else game.pursue(a, alive, dt)
      continue
    }
    if (!alive.length) continue
    const urgent = a.alert || a.action || a.impact || a.recovery || a.stumble || a.roar || a.miss
    const step = entities.step(a, dt, alive, urgent, ranges)
    a.dormant = !step && entities.sleeping(a)
    if (a.dormant) a.clock += dt
    else if (step) game.pursue(a, alive, step)
  }
}
