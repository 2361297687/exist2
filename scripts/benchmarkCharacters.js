// Simulation only. No browser, WebGL context or texture decode.
import { readFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Game } from '../src/game.js'
import { CharacterAssets } from '../src/characters/model/characterAssets.js'
import { infectedSkins } from '../src/characters/configs/characterIds.js'

globalThis.self = globalThis
globalThis.createImageBitmap = async (blob) => ({ size: blob.size })
const loader = new GLTFLoader()
const files = [
  'src/modules/player/models/survivor.glb',
  ...infectedSkins.map((id) => `src/modules/zombie/types/${id}/${id}.glb`),
]
const library = new CharacterAssets(Object.fromEntries(files.map((path) => [path, path])), {
  async loadAsync(path) {
    return loader.parseAsync(Uint8Array.from(await readFile(path)).buffer, '')
  },
})
await Promise.all(['survivor', ...infectedSkins].map((id) => library.load(id)))
for (const count of [30, 100]) {
  const game = new Game(() => 0.5, { library })
  game.started = true
  game.holdTargets = true
  for (let i = 0; i < count; i++) game.spawn(19, 12, true, i % 6, i % 6, 0)
  const samples = []
  for (let batch = 0; batch < 6; batch++) {
    const start = performance.now()
    for (let i = 0; i < 240; i++) game.tick(1 / 120)
    if (batch) samples.push((performance.now() - start) / 240)
  }
  if (game.enemies.length !== count || game.enemies.some((a) => !a.rig)) throw new Error('Missing target')
  samples.sort((a, b) => a - b)
  console.log(count, 'idle targets, median ms/tick', samples[2].toFixed(3))
}
