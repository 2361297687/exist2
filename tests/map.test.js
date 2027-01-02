import test from 'node:test'
import assert from 'node:assert/strict'
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, Ray, Vector3 } from 'three'
import { staticGeometry } from '../src/modules/map/rendering/StaticBatch.js'
import { ChunkIndex } from '../src/modules/map/ChunkIndex.js'
import { ChunkStream } from '../src/modules/map/ChunkStream.js'
import { MapSystem } from '../src/modules/map/MapSystem.js'
import { MapView } from '../src/modules/map/rendering/MapView.js'
import { layout } from '../src/levels/nightService.js'
import { CoverSystem } from '../src/modules/collision/CoverSystem.js'
import { WorldSystem } from '../src/modules/world/WorldSystem.js'

test('negative keys and extended objects work across exact chunk boundaries with no duplicates', () => {
  const index = new ChunkIndex(7)
  assert.equal(index.key(-0.1, -7), '-1,-1')
  assert.equal(index.key(7, -7.01), '1,-2')
  index.add('wire', [-18, 0, 21, 0])
  index.add('car', [7, 4, 11, 6])
  assert.deepEqual([...index.query([20, -1, 22, 1])], ['wire'])
  assert.deepEqual([...index.query([1, 0, 7, 5])], ['wire', 'car'])
  assert.deepEqual([...index.query([-1e8, -1e8, 1e8, 1e8])], ['wire', 'car'])
  assert.equal(index.query([0, 1, 1, 2]).size, 0)
  assert.throws(() => index.add('wire', [0, 0, 0, 0]))
  assert.throws(() => new ChunkIndex(0))
  assert.throws(() => index.query([0, 0, Infinity, 0]))
})

test('a second focus keeps resources alive, crossing the same seam does not churn and clear is idempotent', () => {
  const loads = [],
    unloads = []
  const stream = new ChunkStream({
    size: 7,
    margin: 2,
    load: (c) => {
      loads.push(c)
      return c.id
    },
    unload: (id) => unloads.push(id),
  })
  for (let i = 0; i < 1000; i++) {
    const chunk = { id: i, bounds: [i * 10, 0, i * 10 + 1, 1] }
    stream.index.add(chunk, chunk.bounds)
  }
  const at = (x) => ({ bounds: [x, 0, x, 0] })
  assert.ok(stream.sync([at(0), at(0), at(90)]))
  assert.equal(loads.length, 2)
  assert.equal(stream.sync([at(2.9), at(90)]), false)
  stream.sync([at(10), at(91)])
  assert.deepEqual(unloads, [0])
  assert.equal(stream.stats.active, 2)
  stream.clear()
  stream.clear()
  assert.equal(stream.stats.active, 0)
  assert.equal(stream.stats.unloaded, 3)
  stream.sync([at(0)])
  assert.equal(stream.stats.loaded, 4)
})

test('level-specific waypoints and pickup queries stay independent of view residency', () => {
  const map = new MapSystem(layout)
  assert.equal(map.district(layout.entry), '安全屋')
  assert.equal(map.district(layout.stop), '士巴丹拿大道')
  assert.deepEqual(map.waypoint({ x: 42, z: 21 }), { x: 43.9, z: 18.8 })
  assert.deepEqual(map.waypoint({ x: 14, z: 4 }), { x: 22, z: 19 })
  assert.equal(map.nearestPickup(layout.entry, 2.12).name, 'SMG')
  const alt = new MapSystem({
    chunkSize: 7,
    pickups: [
      { name: 'other', x: -0.3, z: 0 },
      { name: 'close', x: 0.1, z: 0 },
    ],
  })
  assert.equal(alt.nearestPickup({ x: 0, z: 0 }, 1).name, 'close')
  assert.equal(alt.nearestPickup({ x: 0, z: 0 }, 1, (r) => r.name !== 'close').name, 'other')
  assert.equal(alt.nearestPickup({ x: 0, z: 0 }, 0.1), undefined)
})

function cameraAt(x) {
  const camera = new PerspectiveCamera(25, 1, 0.1, 150)
  camera.position.set(x, 12, 10)
  camera.lookAt(x, 0, 0)
  camera.updateMatrixWorld()
  return camera
}

test('unloading releases only private geometry and preserves bullet cover, broken panes and navigation', () => {
  const scene = new Group(),
    source = new Group(),
    cover = new CoverSystem()
  const original = new BoxGeometry(2, 3, 0.2)
  const pane = new Mesh(original, new MeshBasicMaterial())
  pane.position.set(1, 1, 0)
  source.add(pane)
  cover.add(pane, 'glass')
  const world = new WorldSystem({ cover, blocks: [[0, -0.1, 2, 0.1]] })
  const ray = new Ray(new Vector3(1, 1, -5), new Vector3(0, 0, 1))
  const hit = cover.contacts(ray, 10)[0]
  world.brokenGlass.set(hit.surface, [hit.point])
  let released = 0
  original.addEventListener('dispose', () => assert.fail('disposed shared geometry'))
  const view = new MapView(scene, { size: 7, style: (material) => ({ material }) })
  view.layer(source)
  view.sync(cameraAt(1), [])
  assert.equal(scene.children.length, 1)
  scene.children[0].children[0].geometry.addEventListener('dispose', () => released++)
  view.sync(cameraAt(80), [])
  assert.equal(scene.children.length, 0)
  assert.equal(released, 1)
  assert.ok(world.solid(1, 0))
  assert.equal(world.navigation({ x: 1, z: -5 }, { x: 1, z: 4 }), undefined)
  assert.equal(world.brokenGlass.get(cover.contacts(ray, 10)[0].surface)[0], hit.point)
  view.sync(cameraAt(1), [])
  const combined = scene.children[0].children[0].geometry
  combined.addEventListener('dispose', () => released++)
  combined.computeBoundingBox()
  assert.equal(combined.boundingBox.min.x, 0)
  assert.equal(combined.boundingBox.max.x, 2)
  view.clear()
  assert.equal(released, 2)
})

test('the second player can keep a distant pickup mounted and returning respects current inventory', () => {
  const scene = new Group(),
    rack = new Group()
  const gun = new Mesh(new BoxGeometry(), new MeshBasicMaterial())
  gun.position.x = 80
  rack.add(gun)
  const view = new MapView(scene, { size: 7 })
  view.layer(rack, { batch: false, visible: (players) => !players.some((p) => p.weapon === 'Pistol') })
  const other = { x: 80, z: 0 },
    camera = cameraAt(0)
  view.sync(camera, [{ x: 0, z: 0 }, other])
  assert.equal(view.stats.active, 1)
  view.sync(camera, [])
  assert.equal(view.stats.active, 0)
  other.weapon = 'Pistol'
  view.sync(camera, [other])
  assert.equal(scene.children[0].visible, false)
  other.weapon = null
  assert.ok(view.sync(camera, [other]))
  assert.equal(scene.children[0].visible, true)
})

test('oversize structures spanning many empty cells stay queryable from both ends', () => {
  const grid = new ChunkIndex(7)
  grid.add('bridge', [-10000000, 0, 10000000, 3])
  grid.add('lamp', [9, 2, 10, 4])
  assert.deepEqual([...grid.query([9, 2, 9, 2])], ['bridge', 'lamp'])
  assert.deepEqual([...grid.query([9999998, 0, 9999999, 2])], ['bridge'])
  assert.equal(grid.query([-9, 5, 9, 7]).size, 0)
})

test('static packing preserves world-space vertices, normals, surface channels and mixed indices', () => {
  const mesh = new Mesh(new BoxGeometry(), new MeshBasicMaterial())
  mesh.scale.set(3, 1, 2)
  mesh.rotation.y = 1.3
  mesh.position.set(7, 1.2, -4)
  mesh.updateMatrixWorld()
  const parts = [mesh.geometry, mesh.geometry.toNonIndexed()].map((geometry) => ({
    geometry,
    material: mesh.material,
    matrix: mesh.matrixWorld,
    surface: [1, 0.25, 0.75],
  }))
  const merged = staticGeometry(parts)
  const expected = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld)
  assert.equal(merged.index.count, 72)
  assert.equal(merged.index.getX(36), 24)
  for (const key of ['position', 'normal']) {
    const data = expected.attributes[key].array
    assert.deepEqual(merged.attributes[key].array.slice(0, data.length), data)
  }
  assert.deepEqual([...merged.attributes.surface.array.slice(-3)], [1, 0.25, 0.75])
})

test('the reflected street includes a high object whose ordinary projection falls outside the camera', () => {
  const group = new Group(),
    src = new Group(),
    camera = cameraAt(0)
  const object = new Mesh(new BoxGeometry(0.1, 0.1, 0.1), new MeshBasicMaterial())
  object.position.set(0, 7, -6)
  assert.ok(object.position.clone().project(camera).y > 1)
  assert.ok(Math.abs(new Vector3(0, -7, -6).project(camera).y) < 1)
  src.add(object)
  const view = new MapView(group, { size: 7 })
  view.layer(src, { batch: false })
  view.sync(camera, [])
  assert.equal(view.stats.active, 1)
})
