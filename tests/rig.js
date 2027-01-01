import { Group } from 'three'
import { readFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { CharacterAssets } from '../src/characters/model/characterAssets.js'
import { infectedSkins, skinNames } from '../src/characters/configs/characterIds.js'
import { bindHuman } from '../src/modules/character/humanoid.js'

globalThis.self = globalThis
globalThis.createImageBitmap = async (blob) => ({ size: blob.size })
const ctx = new Proxy({}, { get: () => () => ctx })
globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
const { CharacterRenderer } = await import('../src/characters/rendering/characterRenderer.js')
delete globalThis.document
const files = Object.keys(skinNames).map((id) =>
  infectedSkins.includes(id) ? `src/modules/zombie/types/${id}/${id}.glb` : `src/modules/player/models/${id}.glb`,
)
const loader = new GLTFLoader()
export const library = new CharacterAssets(Object.fromEntries(files.map((path) => [path, path])), {
  async loadAsync(path) {
    return loader.parseAsync(Uint8Array.from(await readFile(path)).buffer, '')
  },
})
await Promise.all(Object.keys(skinNames).map((id) => library.load(id)))
export function rigFor(parent, variant = -1, second = false) {
  const asset = library.get(infectedSkins[variant] ?? (second ? 'partner' : 'survivor'))
  return bindHuman(parent, asset)
}
export function actorFor(entity) {
  return new CharacterRenderer(new Group(), entity, false, library)
}
