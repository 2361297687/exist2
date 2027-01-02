import assert from 'node:assert/strict'
import { WorldSystem } from '../src/modules/world/WorldSystem.js'
import { level } from '../src/levels/nightService.js'

// Keep an indirect route on both sides of a door change. This includes
// occupancy refresh and the first new flood, not just invalidation.
const from = { x: 18, z: 4 }
const goal = { x: 45, z: 18 }
const world = new WorldSystem(level)
function toggleAndRoute() {
  world.setBarrier('safehouse', !world.isActive('safehouse'))
  const route = world.navigation(from, goal)
  assert.equal(route.clear, false)
  assert.deepEqual(route.target, { x: 18, z: 7 })
}

function measure(action, steps) {
  for (let i = 0; i < 10; i++) action()
  const samples = []
  for (let j = 0; j < 7; j++) {
    const start = performance.now()
    for (let i = 0; i < steps; i++) action()
    samples.push((performance.now() - start) / steps)
  }
  return samples.sort((a, b) => a - b)[3].toFixed(4)
}
console.log('7 轮平均耗时的中位数，单位为毫秒，不含绘制与角色模拟。')
console.log('切换安全屋门并立即绕路', measure(toggleAndRoute, 30))
console.log(
  '复用同一目标格的路径',
  measure(() => world.navigation(from, goal), 1000),
)
