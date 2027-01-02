import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { readFileSync, globSync } from 'node:fs'
export const files = Object.fromEntries(
  globSync('src/modules/weapon/types/*/*.glb').map((path) => [path, path]),
)
export let reads = 0
export const loader = {
  loadAsync(path) {
    reads++
    return new GLTFLoader().parseAsync(Uint8Array.from(readFileSync(path)).buffer, '')
  },
}
