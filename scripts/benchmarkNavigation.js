import assert from 'node:assert/strict'
import { WorldSystem } from '../src/modules/world/WorldSystem.js'
import { level } from '../src/levels/nightService.js'

// Keep sight blocked for the entire batch. Measure only path requests and
// advancing queued searches, without characters, perception or rendering.
function measure(name, layout, from, goals) {
  const world = new WorldSystem(layout)
  const { navigation } = world.services()
  const actors = Array.from({ length: 100 }, (_, i) => ({
    x: from.x + (i % 5) * 0.04,
    z: from.z + Math.floor(i / 5) * 0.02,
  }))
  const times = []
  let ready = 0,
    peak = 0,
    frames = 0
  for (let frame = 1; frame <= 300; frame++) {
    const start = performance.now()
    world.advance(1 / 60)
    let found = 0
    for (const [i, a] of actors.entries()) {
      const route = navigation(a, goals[i % goals.length])
      if (route && !route.clear) found++
    }
    const ms = performance.now() - start
    peak = Math.max(peak, world.navigator.stats.work)
    if (ready) times.push(ms)
    else {
      frames += ms
      if (found === actors.length) ready = frame
    }
    if (times.length >= 90) break
  }
  const stats = world.navigator.stats
  assert.ok(ready && !stats.pending && peak <= world.navigator.config.workPerFrame)
  assert.equal(stats.targets, goals.length)
  console.log(name, {
    framesUntilReady: ready,
    peakWork: peak,
    initialTotalMs: +frames.toFixed(3),
    cachedBatchMedianMs: +times.sort((a, b) => a - b)[45].toFixed(3),
    fullGridCells: layout.grid.columns * layout.grid.rows,
    ...stats,
  })
}
measure('街区单目标', level, { x: 18, z: 4 }, [{ x: 45, z: 18 }])
measure(
  '双目标，大地图局部绕行',
  {
    grid: { columns: 4096, rows: 4096, cellSize: 0.5 },
    blocks: [[510, 475, 512, 525]],
  },
  { x: 499, z: 500 },
  [
    { x: 520, z: 497 },
    { x: 520, z: 503 },
  ],
)
