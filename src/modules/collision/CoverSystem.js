import { Box3, DoubleSide, Matrix3, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three'

// Save the original geometry and transforms before the street is batched.
// A small AABB tree rejects entire blocks before testing individual triangles.
function tree(items) {
  const box = new Box3()
  for (const item of items) box.union(item.box)
  if (items.length <= 6) return { box, items }
  const axis = box.max.x - box.min.x > box.max.z - box.min.z ? 'x' : 'z'
  items.sort((a, b) => a.box.min[axis] + a.box.max[axis] - b.box.min[axis] - b.box.max[axis])
  const mid = items.length >> 1
  return { box, left: tree(items.slice(0, mid)), right: tree(items.slice(mid)) }
}

const probe = new Mesh(undefined, new MeshBasicMaterial({ side: DoubleSide }))
const cast = new Raycaster()
const corner = new Vector3(),
  normals = new Matrix3()

export class CoverSystem {
  items = []
  moving = []
  add(mesh, material, moving = false) {
    mesh.updateWorldMatrix(true, false)
    const geometry = mesh.geometry
    if (!geometry.boundingBox) geometry.computeBoundingBox()
    const matrix = moving ? mesh.matrixWorld : mesh.matrixWorld.clone()
    const box = geometry.boundingBox.clone().applyMatrix4(matrix)
    const item = { geometry, matrix, material, box }
    if (moving) this.moving.push({ ...item, mesh })
    else this.items.push(item)
    this.root = null
  }
  collect(group) {
    group.traverse((o) => {
      if (!o.isMesh || o.material.transparent) return
      const kind = o.material.userData.surface?.[0]
      const material =
        o.userData.cover ??
        { 1: 'metal', 2: 'metal', 3: 'glass', 11: 'wood', 12: 'concrete', 13: 'concrete' }[kind]
      this.add(o, material ?? (o.material.map ? 'concrete' : 'metal'))
    })
  }
  contacts(ray, limit) {
    this.root ??= tree(this.items)
    const hits = []
    cast.ray.copy(ray)
    cast.far = limit
    const visible = (box) =>
      box.containsPoint(ray.origin) ||
      (ray.intersectBox(box, corner) && corner.distanceToSquared(ray.origin) <= limit * limit)
    function test(item) {
      if (!visible(item.box)) return
      probe.geometry = item.geometry
      probe.matrixWorld.copy(item.matrix)
      const intersections = []
      probe.raycast(cast, intersections)
      if (!intersections.length) return
      // One loss per object, even on a seam or a double-sided pane.
      const hit = intersections.reduce((a, b) => (a.distance < b.distance ? a : b))
      const normal = hit.face.normal.clone().applyNormalMatrix(normals.getNormalMatrix(item.matrix))
      if (normal.dot(ray.direction) > 0) normal.negate()
      hits.push({
        surface: item,
        point: hit.point,
        depth: hit.distance,
        material: item.material,
        normal,
        mesh: item.mesh,
      })
    }
    function visit(node) {
      if (!visible(node.box)) return
      if (node.items) node.items.forEach(test)
      else {
        visit(node.left)
        visit(node.right)
      }
    }
    if (this.items.length) visit(this.root)
    for (const item of this.moving) {
      item.mesh.updateWorldMatrix(true, false)
      item.box.copy(item.geometry.boundingBox).applyMatrix4(item.matrix)
      test(item)
    }
    return hits
  }
}
