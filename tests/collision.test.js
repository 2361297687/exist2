import assert from 'node:assert/strict'
import test from 'node:test'
import { Ray, Vector3 } from 'three'
import { CollisionSystem } from '../src/modules/collision/CollisionSystem.js'
import { DynamicCollider } from '../src/modules/collision/DynamicCollider.js'
import { layers } from '../src/modules/collision/CollisionLayers.js'
import { surfaceContacts } from '../src/modules/collision/SurfaceContacts.js'
import { EntitySystem } from '../src/modules/entity/EntitySystem.js'
import { ZombieSystem } from '../src/modules/zombie/ZombieSystem.js'
import { PlayerSystem } from '../src/modules/player/PlayerSystem.js'
import { Game, door } from '../src/game.js'
import { startPose } from '../src/modules/player/movement/motion.js'
import { level } from '../src/levels/nightService.js'

// Independent reference, following the previous flat XZ slab semantics.
function flat(boxes, x, z, dx, dz, limit, r) {
  const ix = 1 / (dx || 1e-10),
    iz = 1 / (dz || 1e-10)
  for (const [l, t, h, b] of boxes) {
    const left = (l - x - r) * ix,
      right = (h - x + r) * ix
    const top = (t - z - r) * iz,
      bottom = (b - z + r) * iz
    const near = Math.max(0, Math.min(left, right), Math.min(top, bottom))
    if (near <= Math.min(Math.max(left, right), Math.max(top, bottom))) limit = Math.min(limit, near)
  }
  return limit
}

test('indexed points, rays and ordered windows match flat queries for both door states', () => {
  const c = new CollisionSystem(level)
  for (const active of [true, false]) {
    c.setBarrier('safehouse', active)
    const boxes = c.blocks
    for (let i = 0; i < 3000; i++) {
      const x = ((i * 7.713) % 92) - 10,
        z = ((i * 2.17) % 64) - 32
      const dx = i % 7 ? Math.sin(i) : 0,
        dz = i % 3 ? Math.cos(i) : 0
      const r = [0, 0.044, 0.08, 0.28, 0.29, 0.32][i % 6]
      assert.equal(c.ray(x, z, dx, dz, 50, r), flat(boxes, x, z, dx, dz, 50, r))
      assert.equal(
        c.solid(x, z, r),
        boxes.some(([l, t, h, b]) => x > l - r && x < h + r && z > t - r && z < b + r),
      )
      assert.deepEqual(
        c.query([x - 9, z - 9, x + 9, z + 9]),
        boxes.filter(([l, t, h, b]) => x + 9 >= l && x - 9 <= h && z + 9 >= t && z - 9 <= b),
      )
    }
  }
})

test('layer selection, tangency, zero-length rays and long walls remain deterministic', () => {
  const c = new CollisionSystem({
    blocks: [[-1e6, 3, 1e6, 4]],
    barriers: [{ id: 'A', bounds: [-1, -1, 1, 1] }],
  })
  assert.equal(c.solid(1.25, 0, 0.25), false)
  assert.ok(c.solid(1.249, 0, 0.25))
  assert.ok(!c.solid(0, 0, 0, layers.static))
  assert.equal(c.ray(0, 0, 0, 0, 1), 0)
  assert.equal(c.ray(0, -2, 0, 1, 12, 0, layers.barrier), 1)
  assert.equal(c.ray(0, -2, 0, 1, 12, 0, layers.static), 5)
  assert.equal(c.ray(0, 6, 0, -1, 12), 2)
  assert.equal(c.query([-5, -5, 5, 5], 0).length, 0)
  assert.ok(!c.obstructed({ x: 0, z: 2 }, { x: 0, z: 3 }, 0))
  assert.equal(c.query([-5, 3, 5, 3]).length, 1)
})

test('changing a barrier invalidates routing once and does not alter static geometry', () => {
  const g = new Game()
  const c = g.collision
  const before = c.blocks
  assert.equal(c, g.zombies.collision)
  assert.equal(c, g.playerSystem.collision)
  g.world.navigation({ x: 12, z: 4 }, { x: 16, z: 4 })
  assert.ok(g.world.grid.ready)
  c.setBarrier('safehouse', false)
  assert.ok(!g.world.grid.ready)
  assert.equal(c.blocks[0], before[0])
  const snapshot = c.blocks
  assert.ok(!c.setBarrier('safehouse', true, [door]))
  assert.throws(() => c.replaceBlocks([[2, 0, 1, 1]]))
  assert.equal(c.blocks, snapshot)
  assert.equal(c.revision, 1)
})

test('a live zombie in the doorway prevents closure until it moves, dies or is removed', () => {
  const g = new Game()
  g.setDoor(true)
  const p = g.players[0]
  Object.assign(p, { x: door.x - 1, z: door.z })
  const a = g.spawn(door.x, door.z)
  g.use(p)
  assert.ok(g.open)
  g.move(a, 1, 0, 1)
  g.use(p)
  assert.ok(!g.open)
  g.setDoor(true)
  g.move(a, -1, 0, 1)
  a.hp = 0
  g.use(p)
  assert.ok(!g.open)
})

test('both roles slide along blocked X and follow mutable standalone obstacle providers', () => {
  const blocks = [[1, -5, 2, 5]]
  const sim = new ZombieSystem({ blocks: () => blocks })
  const player = new PlayerSystem({ collision: new CollisionSystem({ blocks }) })
  for (const [host, a] of [
    [sim, sim.spawn('runner', { x: 0, z: 0 })],
    [player, player.spawn({ x: 0, z: 0 })],
  ]) {
    host.move(a, 1, 0.5, 0.1)
    assert.equal(a.x, 0)
    assert.equal(a.z, 0.5)
  }
  blocks.length = 0
  assert.ok(!sim.solid(1.5, 0))
  assert.ok(player.solid(1.5, 0))
})

test('moving targets stay ordered across cells, including leaning limbs and falling actors', () => {
  const e = new EntitySystem({ cellSize: 2 })
  const q = new DynamicCollider(e, 'npc')
  const a = { x: 2, z: 4 },
    b = { x: -1, z: -1 },
    c = { x: 3.01, z: 6 }
  for (const actor of [a, b, c]) e.register('npc', actor)
  e.register('other', { x: 0, z: 3 })
  const ray = new Ray(new Vector3(), new Vector3(0, 0, 1))
  assert.deepEqual(q.along(ray, 8, 3), [a, b])
  a.z = 10
  e.sync(a)
  assert.deepEqual(q.along(ray, 8, 3), [a, b])
  assert.deepEqual(q.nearby({ x: 0, z: 0 }, 2), [b])
  assert.deepEqual(q.along(new Ray(new Vector3(), new Vector3(0, 1, 0)), 8, 3), [b])
  e.remove(b)
  assert.deepEqual(q.along(ray, 8, 3), [a])
})

test('3D fallback selects only local blocks and still tests their exact heights', () => {
  const collision = new CollisionSystem({
    blocks: [
      [-1, 2, 1, 3],
      [-1, 9, 1, 10],
    ],
  })
  const world = {
    collision,
    get blocks() {
      throw new Error('unexpected global scan')
    },
  }
  const ray = new Ray(new Vector3(0, 1, 0), new Vector3(0, 0, 1))
  assert.deepEqual(
    surfaceContacts(world, ray, 6).map((hit) => hit.depth),
    [2],
  )
  ray.origin.y = 4
  assert.deepEqual(surfaceContacts(world, ray, 6), [])
})

test('gunfire, melee and knockback do not fall back to full obstacle or target lists', () => {
  const g = new Game(() => 0.5)
  g.blocks = []
  const p = g.players[0]
  Object.assign(p, { x: 0, z: 0, angle: 0 })
  p.pose = startPose(p)
  const a = g.spawn(0, 1.12)
  g.playerSystem.targets = () => {
    throw new Error('global target scan')
  }
  g.playerSystem.obstacles = g.zombies.obstacles = () => {
    throw new Error('global wall scan')
  }
  p.weapon = 'Pistol'
  g.shoot(p, g.playerSystem.weapons.specs.Pistol, { slope: 0 })
  assert.ok(a.hp < a.tuning.health)
  const before = a.hp
  p.weapon = 'Chainsaw'
  g.shoot(p, g.playerSystem.weapons.specs.Chainsaw)
  assert.ok(a.hp < before)
  g.damage(a, 1000, p)
  assert.equal(a.impact.walls.length, 0)
})
