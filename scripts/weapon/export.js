// Rebuild the original procedural artwork on demand. Runtime loads finished
// models only. Do not run this when supplying a hand-authored replacement.
import { writeFile } from 'node:fs/promises'
import { MeshStandardMaterial, Object3D } from 'three'
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { weapons } from '../../src/modules/weapon/registry.js'
import { meleeSockets } from '../../src/modules/weapon/melee/sockets.js'
import { buildModel } from './gear.js'

// GLTFExporter only needs this browser method for the two binary blobs.
globalThis.FileReader ??= class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer()
    this.onloadend()
  }
}

for (const spec of Object.values(weapons)) {
  const root = buildModel(spec.id)
  root.name = 'grip'
  root.userData.weaponId = spec.id
  function anchor(name, coordinates) {
    const node = new Object3D()
    node.name = name
    node.position.fromArray(coordinates)
    root.add(node)
  }
  for (const [name, point] of Object.entries(meleeSockets(spec))) anchor(name, point)
  root.traverse((node) => {
    if (!node.isMesh) return
    if (node.isInstancedMesh) {
      node.material = new MeshStandardMaterial({
        color: node.material.color,
        metalness: 0.8,
        roughness: 0.27,
      })
      return
    }
    // Keep the per-vertex finish in _SURFACE alongside standard glTF colors.
    node.geometry.deleteAttribute('uv')
    node.geometry = mergeVertices(node.geometry, 1e-6)
    node.material = new MeshStandardMaterial({ vertexColors: true, metalness: 0.35, roughness: 0.48 })
  })
  const bytes = await new GLTFExporter().parseAsync(root, { binary: true, onlyVisible: false })
  const folder = spec.id.toLowerCase().replace(/ (.)/g, (_, c) => c.toUpperCase())
  await writeFile(
    new URL('../../src/modules/weapon/types/' + folder + '/' + spec.id + '.glb', import.meta.url),
    new Uint8Array(bytes),
  )
  console.log(spec.id, bytes.byteLength)
}
