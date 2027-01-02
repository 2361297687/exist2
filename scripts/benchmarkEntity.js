// Pure JS scheduling + spatial queries. No AI, assets, physics or rendering.
import assert from 'node:assert/strict'
import { EntitySystem } from '../src/modules/entity/EntitySystem.js'

for (const count of [1000, 10000]) {
  const entities = new EntitySystem()
  const players = [
    { x: 0, z: -4 },
    { x: 0, z: 4 },
  ]
  const ranges = [28, 45]
  for (const p of players) entities.register('player', p)
  const actors = Array.from({ length: count }, (_, i) => {
    const angle = i * 2.399963
    const r = 8 + (i % 300)
    const a = { x: Math.sin(angle) * r, z: Math.cos(angle) * r }
    entities.register('zombie', a)
    return a
  })
  const samples = []
  const nearby = []
  let total = 0,
    peak = 0
  for (let frame = 0; frame < 360; frame++) {
    const start = performance.now()
    const center = players[frame % 2]
    center.x = 5 * Math.sin(frame / 90)
    entities.sync(center)
    entities.query(center, 12, 'zombie', nearby)
    let due = 0
    for (const a of actors) {
      if (entities.step(a, 1 / 90, players, false, ranges)) due++
    }
    const cost = performance.now() - start
    if (frame % 45 === 0) {
      const expected = actors.filter((a) => Math.hypot(a.x - center.x, a.z - center.z) <= 12)
      assert.deepEqual(new Set(nearby), new Set(expected))
    }
    if (frame < 90) continue
    samples.push(cost)
    total += due
    peak = Math.max(peak, due)
  }
  assert.ok(entities.stats.sleeping && peak < count)
  samples.sort((a, b) => a - b)
  console.log({
    count,
    sleeping: entities.stats.sleeping,
    averageDue: Math.round(total / samples.length),
    peakDue: peak,
    medianMs: +samples[135].toFixed(3),
    p95Ms: +samples[256].toFixed(3),
  })
  entities.clear()
  assert.equal(entities.stats.cells, 0)
}
