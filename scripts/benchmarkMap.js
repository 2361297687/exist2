import assert from 'node:assert/strict'
import { ChunkStream } from '../src/modules/map/ChunkStream.js'

// Exercise sparse lookups and residency without a browser or any real artwork.
const size = 7
const chunks = new ChunkStream({
  size,
  margin: size * 0.75,
  load: (chunk) => chunk,
  unload() {},
})
for (let x = -50; x < 50; x++)
  for (let z = -50; z < 50; z++) {
    const chunk = { bounds: [x * size, z * size, (x + 1) * size, (z + 1) * size] }
    chunks.index.add(chunk, chunk.bounds)
  }

const region = (x, z) => ({ bounds: [x - 14, z - 14, x + 14, z + 14] })
const samples = []
let peak = 0
for (let round = 0; round < 8; round++) {
  const start = performance.now()
  for (let step = 0; step < 1200; step++) {
    const x = (step - 600) * 0.5
    const z = 100 * Math.sin(step / 200)
    chunks.sync([region(x, z), region(x + 8, z + 6)])
    peak = Math.max(peak, chunks.stats.active)
  }
  if (round) samples.push((performance.now() - start) / 1200)
  chunks.clear()
}
assert.equal(chunks.stats.loaded, chunks.stats.unloaded)
assert.ok(peak > 0 && peak < 100)
console.log(
  `${chunks.stats.total} 个模拟区块，双人范围，峰值驻留 ${peak} 个，` +
    `7 轮每步平均耗时中位数 ${samples.sort((a, b) => a - b)[3].toFixed(4)} 毫秒（仅索引和调度）。`,
)
