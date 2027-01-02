import test from 'node:test'
import assert from 'node:assert/strict'
import { WorldSystem } from '../src/modules/world/WorldSystem.js'
import { level, door } from '../src/levels/nightService.js'
import { Game } from '../src/game.js'

const grid = { originX: -3, originZ: -2, columns: 7, rows: 5, cellSize: 1 }
const left = { x: -2, z: 0 },
  right = { x: 2, z: 0 }
const divider = [-0.2, -3, 0.2, 3]

test('two worlds receiving the same layout isolate geometry, clocks, events and glass', () => {
  const config = { blocks: [[...divider]], grid }
  const a = new WorldSystem(config),
    b = new WorldSystem(config)
  config.blocks[0][0] = 100
  assert.ok(a.solid(0, 0))
  assert.throws(() => {
    a.blocks[0][0] = 1
  })
  const local = a.services()
  a.replaceBlocks([])
  assert.equal(local.blocks().length, 0)
  assert.ok(b.solid(0, 0))
  const pane = {}
  local.brokenGlass.set(pane, [])
  assert.equal(b.brokenGlass.has(pane), false)
  local.events.push('A', 'B')
  assert.deepEqual(a.drainEvents(), ['A', 'B'])
  assert.deepEqual(a.drainEvents(), [])
  assert.equal(local.events, a.events)
  assert.notEqual(b.events, local.events)
  for (const dt of [0, -1, Infinity, NaN]) assert.equal(a.advance(dt), false)
  assert.ok(a.advance(0.5))
  assert.equal(a.elapsed, 0.5)
  assert.equal(b.elapsed, 0)
})

test('active barriers invalidate only their own world, occupied closures and no-ops are atomic', () => {
  const world = new WorldSystem({
    grid,
    barriers: [
      { id: 'gate', bounds: divider },
      { id: 'other', bounds: [2.4, -1, 2.6, 1], active: false },
    ],
  })
  const q = world.services()
  assert.ok(!world.grid.ready)
  assert.equal(q.navigation(left, right), undefined)
  assert.equal(world.grid.cachedTargets, 1)
  assert.ok(!world.setBarrier('gate', true))
  assert.equal(world.grid.cachedTargets, 1)
  assert.ok(world.setBarrier('gate', false))
  assert.equal(world.grid.cachedTargets, 0)
  assert.deepEqual(q.navigation(left, right), { target: right, clear: true })
  assert.ok(!world.grid.ready)
  const snapshot = q.blocks()
  assert.ok(!world.setBarrier('gate', true, [{ x: 0.4, z: 0 }]))
  assert.equal(q.blocks(), snapshot)
  assert.equal(world.revision, 1)
  assert.equal(q.obstructed(left, right), false)
  assert.ok(world.setBarrier('other', true))
  assert.ok(world.setBarrier('gate', true))
  assert.equal(q.blocks().length, 2)
  assert.equal(q.navigation(left, right), undefined)
  assert.equal(q.solid(0, 0), true)
})

test('routing handles negative coordinates, goal cell zero, row boundaries and unreachable destinations', () => {
  const world = new WorldSystem({ grid, blocks: [[-1.3, -2.2, -0.7, 0.1]] })
  const start = { x: 2, z: -2 },
    goal = { x: -3, z: -2 }
  const route = world.navigation(start, goal)
  assert.equal(route.clear, false)
  assert.ok(!world.obstructed(start, route.target, 0.29))
  world.replaceBlocks([divider])
  assert.equal(world.navigation(start, goal), undefined)
  assert.equal(world.navigation({ x: 5, z: -2 }, goal), undefined)
  world.replaceBlocks([[-4, -3, 4, 3]])
  assert.equal(world.navigation(start, goal), undefined)
})

test('geometry replacement invalidates cached routes, rejected changes preserve the current snapshot', () => {
  const world = new WorldSystem({ grid, blocks: [divider] })
  world.navigation(left, right)
  const snapshot = world.blocks
  assert.throws(() => world.replaceBlocks([[NaN, 0, 1, 1]]))
  assert.equal(world.blocks, snapshot)
  assert.equal(world.grid.cachedTargets, 1)
  world.replaceBlocks([[-0.2, -1, 0.2, 1]])
  assert.equal(world.grid.cachedTargets, 0)
  assert.ok(world.navigation(left, right)?.target)
  assert.throws(() => world.setBarrier('unknown', true))
  assert.throws(() => new WorldSystem({ grid: { ...grid, cellSize: 0 } }))
  assert.throws(
    () =>
      new WorldSystem({
        barriers: [
          { id: 'a', bounds: divider },
          { id: 'a', bounds: divider },
        ],
      }),
  )
})

test('goal fields are shared per cell, bounded to sixteen and allocated only behind obstacles', () => {
  const world = new WorldSystem({ grid: { columns: 64, rows: 12 }, blocks: [[2, -1, 2.4, 3]] })
  const a = { x: 0, z: 1 }
  assert.equal(world.navigation(a, { x: 1, z: 1 }).clear, true)
  assert.ok(!world.grid.ready)
  for (let i = 0; i < 20; i++) {
    const x = 5 + i
    assert.ok(world.navigation(a, { x, z: 1 })?.target)
    assert.ok(world.navigation(a, { x: x + 0.08, z: 1 })?.target)
    assert.equal(world.grid.cachedTargets, Math.min(i + 1, 16))
  }
})

test('live game shares the same world across both players, zombies and the weapon host', () => {
  const g = new Game(() => 0.5)
  g.join()
  const [a, b] = g.players
  Object.assign(a, { x: door.x - 1, z: door.z })
  const outside = { x: door.x + 1, z: door.z }
  assert.ok(g.playerSystem.obstructed(a, outside))
  assert.equal(g.zombies.navigation(outside, a), undefined)
  g.use(a)
  assert.ok(g.open && g.started)
  assert.equal(g.zombies.navigation(outside, a).clear, true)
  Object.assign(b, door)
  g.use(a)
  assert.ok(g.open)
  b.x -= 1
  g.use(a)
  assert.equal(g.open, false)
  assert.ok(g.zombies.obstructed(outside, a))
  assert.equal(g.playerSystem.weapons.world.blocks, g.world.blocks)
  assert.equal(g.zombies.events, g.world.events)
  assert.equal(g.world.drainEvents().filter((e) => e.type === 'door').length, 2)
  const range = new Game(() => 0.5, { rangeTest: true })
  assert.equal(range.world.blocks.length, level.blocks.length)
  assert.equal(range.world.grid.cachedTargets, 0)
  assert.equal(range.events.length, 0)
  assert.ok(range.open && !g.open)
})
