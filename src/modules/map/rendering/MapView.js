import { Box3, Frustum, Group, Matrix4, Mesh, Sprite, Vector3 } from 'three'
import { staticGeometry } from './StaticBatch.js'
import { ChunkStream } from '../ChunkStream.js'

// Bound the viewing pyramid on the XZ plane, including the mirrored street.
// Each corner ray runs only as far as the lowest point in the reflection.
// For a nearly horizontal ray, the camera's far plane is the conservative limit.
function cameraRegion(camera, height) {
  const matrix = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  const frustum = new Frustum().setFromProjectionMatrix(matrix)
  const extent = new Box3(),
    point = new Vector3()
  for (const x of [-1, 1])
    for (const y of [-1, 1]) {
      point.set(x, y, 1).unproject(camera).sub(camera.position)
      if (point.y >= 0) extent.expandByPoint(camera.position)
      for (const plane of [-height, height]) {
        const t = point.y < 0 ? Math.min(1, Math.max(0, (plane - camera.position.y) / point.y)) : 1
        extent.expandByPoint(new Vector3().copy(camera.position).addScaledVector(point, t))
      }
    }
  const scratch = new Box3()
  return {
    bounds: [extent.min.x, extent.min.z, extent.max.x, extent.max.z],
    intersects: (chunk, margin) => frustum.intersectsBox(scratch.copy(chunk.box).expandByScalar(margin)),
  }
}

function meshBounds(node) {
  if (node.isSprite) {
    const center = new Vector3().setFromMatrixPosition(node.matrixWorld)
    const radius = new Vector3().setFromMatrixScale(node.matrixWorld).length() / 2
    return new Box3(center.clone(), center).expandByScalar(radius)
  }
  if (!node.geometry.boundingBox) node.geometry.computeBoundingBox()
  return node.geometry.boundingBox.clone().applyMatrix4(node.matrixWorld)
}

export class MapView {
  #height = 0
  #stream
  constructor(root, { size, style }) {
    this.root = root
    this.style = style
    this.#stream = new ChunkStream({
      size,
      margin: size * 0.75,
      load: (chunk) => this.#mount(chunk),
      unload: ({ group, owned }) => {
        group.removeFromParent()
        for (const geometry of owned) geometry.dispose()
      },
    })
  }

  get stats() {
    return this.#stream.stats
  }

  // Store compact draw recipes, not the temporary hierarchy or its parents.
  // The source buffers also back the persistent, independent cover index.
  layer(source, { visible, batch = true } = {}) {
    source.updateWorldMatrix(true, true)
    const chunks = new Map()
    const index = this.#stream.index
    source.traverse((node) => {
      if (!node.isMesh && !node.isSprite) return
      const matrix = node.matrixWorld.clone()
      const box = meshBounds(node)
      const key = index.key(matrix.elements[12], matrix.elements[14])
      if (!chunks.has(key)) chunks.set(key, { box: new Box3(), parts: [], visible, batches: new Map() })
      const chunk = chunks.get(key)
      chunk.box.union(box)
      const part = { geometry: node.geometry, material: node.material, matrix, sprite: node.isSprite }
      const style = batch && node.isMesh && this.style?.(node.material)
      if (!style) chunk.parts.push(part)
      else {
        if (!chunk.batches.has(style.material)) chunk.batches.set(style.material, [])
        part.surface = style.surface
        chunk.batches.get(style.material).push(part)
      }
    })
    for (const chunk of chunks.values()) {
      const { min, max } = chunk.box
      const height = Math.max(Math.abs(min.y), Math.abs(max.y))
      min.y = -height
      max.y = height
      this.#height = Math.max(this.#height, height)
      chunk.bounds = [min.x, min.z, max.x, max.z]
      index.add(chunk, chunk.bounds)
    }
  }

  #mount(chunk) {
    const group = new Group()
    const owned = []
    for (const { geometry, material, matrix, sprite } of chunk.parts) {
      const node = sprite ? new Sprite(material) : new Mesh(geometry, material)
      node.matrixAutoUpdate = false
      node.matrix.copy(matrix)
      group.add(node)
    }
    for (const [material, parts] of chunk.batches) {
      const geometry = staticGeometry(parts)
      owned.push(geometry)
      group.add(new Mesh(geometry, material))
    }
    this.root.add(group)
    return { group, owned, visible: chunk.visible }
  }

  sync(camera, players) {
    const regions = [cameraRegion(camera, this.#height)]
    const radius = this.#stream.index.size * 1.5
    for (const { x, z } of players) regions.push({ bounds: [x - radius, z - radius, x + radius, z + radius] })
    let changed = this.#stream.sync(regions)
    for (const { group, visible } of this.#stream.values()) {
      if (!visible) continue
      const show = visible(players)
      if (group.visible !== show) {
        changed = true
        group.visible = show
      }
    }
    return changed
  }

  clear() {
    this.#stream.clear()
  }
}
