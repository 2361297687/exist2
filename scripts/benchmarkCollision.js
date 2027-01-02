import assert from 'node:assert/strict'
import { CollisionSystem } from '../src/modules/collision/CollisionSystem.js'
import { entry, overlap } from '../src/modules/collision/Raycast.js'
import { level } from '../src/levels/nightService.js'

// Same exact tests for both passes. Only the indexed pass prunes subtrees.
function run(config, span, offset) {
  const start = performance.now()
  const scene = new CollisionSystem(config)
  const setup = performance.now() - start
  const blocks = scene.blocks
  const probes = Array.from({ length: 512 }, (_, i) => {
    const angle = i * 1.732
    return { x: (i * 61.7) % span, z: ((i * 17.3) % span) + offset, dx: Math.sin(angle), dz: Math.cos(angle) }
  })
  function linear({ x, z, dx, dz }) {
    let hit = false,
      depth = 38
    const ix = 1 / (dx || 1e-10),
      iz = 1 / (dz || 1e-10)
    for (const b of blocks) {
      hit ||= overlap(x, z, 0.29, b)
      depth = entry(b, x, z, ix, iz, depth, 0.044)
      if (hit && !depth) break
    }
    return hit ? -1 : depth
  }
  function indexed({ x, z, dx, dz }) {
    const hit = scene.solid(x, z)
    const depth = scene.ray(x, z, dx, dz, 38, 0.044)
    return hit ? -1 : depth
  }
  assert.deepEqual(probes.map(indexed), probes.map(linear))
  function measure(query) {
    const times = []
    for (let i = 0; i < (blocks.length < 100 ? 50 : 1); i++) for (const q of probes) query(q)
    let result = 0
    for (let n = 0; n < 9; n++) {
      const before = performance.now()
      for (const q of probes) result += query(q)
      times.push(performance.now() - before)
    }
    assert.ok(Number.isFinite(result))
    return +times.sort((a, b) => a - b)[4].toFixed(3)
  }
  console.log({
    obstacles: blocks.length,
    buildMs: +setup.toFixed(3),
    linearMs: measure(linear),
    indexedMs: measure(indexed),
  })
}

console.log('每轮 512 次移动检测和 512 条 38 米射线，9 轮耗时中位数（毫秒），不含渲染及 AI。')
run(level, 70, -25)
const blocks = Array.from({ length: 10000 }, (_, i) => {
  const x = (i % 100) * 10,
    z = Math.floor(i / 100) * 10
  return [x, z, x + 4, z + 5]
})
run({ blocks }, 1000, 0)
