import assert from 'node:assert/strict'
import { WeaponSystem } from '../src/modules/weapon/WeaponSystem.js'
import { weapons } from '../src/modules/weapon/registry.js'

// Fixed targets never die. Count damage dispatches without running AI or physics.
const system = new WeaponSystem()
const { world } = system
const hits = new Set()
world.enemies.push({ x: 0, z: 1.12, hp: 100 }, { x: 0, z: 6, hp: 100 })
world.damage = (_, amount, owner) => {
  if (amount > 0) hits.add(owner.id)
}
world.random = () => 0.5
const owners = Object.keys(weapons).map((name, id) => {
  const owner = { id, x: 0, z: 0, angle: 0, hp: 100, clock: 0 }
  system.equip(owner, name, { initial: true })
  return owner
})
const dt = 1 / 120
const input = { pressed: true, fire: true }
const steps = 600
function batch() {
  const start = performance.now()
  for (let i = 0; i < steps; i++) {
    for (const owner of owners) {
      owner.clock += dt
      system.update(owner, input, dt)
    }
    world.events.length = 0
  }
  return (performance.now() - start) / steps
}
batch()
const times = Array.from({ length: 7 }, batch).sort((a, b) => a - b)
assert.equal(system.manager.instances.size, owners.length)
assert.equal(hits.size, owners.length)
console.log(
  `${owners.length} 种武器、${world.enemies.length} 个固定目标，模拟步长 1/120 秒，` +
    `每轮 ${steps} 步，7 轮每步平均耗时的中位数为 ${times[3].toFixed(4)} 毫秒（不含渲染、AI 和受击物理）。`,
)
