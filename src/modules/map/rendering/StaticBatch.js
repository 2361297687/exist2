import { BufferAttribute, BufferGeometry, Matrix3, Vector3 } from 'three'

// Build a single static draw directly from shared source buffers. No temporary
// meshes, geometry clones or vertex arrays per lamp, brick or vehicle part.
export function staticGeometry(parts) {
  let vertices = 0,
    indices = 0
  for (const { geometry } of parts) {
    vertices += geometry.attributes.position.count
    indices += geometry.index?.count ?? geometry.attributes.position.count
  }
  const positions = new Float32Array(vertices * 3)
  const normals = new Float32Array(vertices * 3)
  const colors = new Float32Array(vertices * 3)
  const surfaces = parts[0].surface ? new Float32Array(vertices * 3) : null
  const elements = vertices >= 65535 ? new Uint32Array(indices) : new Uint16Array(indices)
  let offset = 0,
    element = 0
  const normalMatrix = new Matrix3()
  const value = new Vector3()
  for (const { geometry, material, matrix, surface } of parts) {
    const { position, normal } = geometry.attributes
    const index = geometry.index
    normalMatrix.getNormalMatrix(matrix)
    const count = index?.count ?? position.count
    for (let i = 0; i < count; i++) elements[element++] = offset + (index ? index.getX(i) : i)
    for (let i = 0; i < position.count; i++) {
      const j = (offset + i) * 3
      value.fromBufferAttribute(position, i).applyMatrix4(matrix).toArray(positions, j)
      value.fromBufferAttribute(normal, i).applyNormalMatrix(normalMatrix).toArray(normals, j)
      material.color.toArray(colors, j)
      if (surfaces) {
        surfaces[j] = surface[0]
        surfaces[j + 1] = surface[1]
        surfaces[j + 2] = surface[2]
      }
    }
    offset += position.count
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new BufferAttribute(normals, 3))
  geometry.setAttribute('color', new BufferAttribute(colors, 3))
  if (surfaces) geometry.setAttribute('surface', new BufferAttribute(surfaces, 3))
  geometry.setIndex(new BufferAttribute(elements, 1))
  return geometry
}
