import test from 'node:test'
import assert from 'node:assert/strict'
import { NavigationSystem } from '../src/modules/navigation/NavigationSystem.js'
import { steer } from '../src/modules/navigation/LocalAvoidance.js'
import { WorldSystem } from '../src/modules/world/WorldSystem.js'
import { Game } from '../src/game.js'
import { level } from '../src/levels/nightService.js'

const grid = { columns: 68, rows: 40, cellSize: 0.5 }
const wall = [14, -1, 15, 14]
const from = { x: 2, z: 3 },
  goal = { x: 30, z: 3 }

function walk(world, start, goal) {
  const actor = { ...start }
  const points = []
  for (let i = 0; i < 6000; i++) {
    const result = world.navigation(actor, goal)
    assert.ok(result, JSON.stringify({ actor, goal }))
    if (result.clear) return points
    const p = result.target
    assert.ok(!world.obstructed(actor, p, 0.29), JSON.stringify({ actor, p }))
    const d = Math.hypot(actor.x - p.x, actor.z - p.z)
    assert.ok(d > 1e-6)
    const fraction = Math.min(1, 0.08 / d)
    actor.x += (p.x - actor.x) * fraction
    actor.z += (p.z - actor.z) * fraction
    assert.ok(!world.solid(actor.x, actor.z))
    points.push({ ...actor })
  }
  assert.fail('pursuer did not reach the final straight section')
}

test('pure navigation takes injected geometry and an unobstructed route allocates no tiles', () => {
  let blocked = false
  const nav = new NavigationSystem({
    grid,
    query: (_bounds, active) => (active ? [] : [wall]),
    obstructed: () => blocked,
  })
  assert.deepEqual(nav.route(from, goal), { target: goal, clear: true })
  assert.equal(nav.stats.chunks, 0)
  blocked = true
  assert.equal(nav.route(from, goal).clear, false)
  assert.ok(nav.stats.chunks > 1)
  for (const options of [{ chunkCells: 0 }, { cacheSize: 0 }, { workPerFrame: -1 }, { lookAhead: 0.5 }])
    assert.throws(() => new NavigationSystem({ grid, options, query: () => [], obstructed: () => false }))
})

test('a wall inside one tile forces a route out through another tile and back', () => {
  const world = new WorldSystem({ grid, blocks: [[3, -1, 3.5, 8.5]] })
  const a = { x: 1, z: 2 },
    b = { x: 5, z: 2 }
  for (const path of [walk(world, a, b), walk(world, b, a)]) assert.ok(path.some((p) => p.z > 8.5))
  world.replaceBlocks([[3, -1, 3.5, 21]])
  assert.equal(world.navigation(a, b), undefined)
})

test('cross-town routes work in both directions, smoothing around the kiosk and the streetcar', () => {
  const world = new WorldSystem(level)
  world.setBarrier('safehouse', false)
  const a = { x: 10, z: 4 },
    b = { x: 66, z: -11 }
  assert.ok(walk(world, a, b).length > 500)
  assert.ok(walk(world, b, a).length > 500)
  walk(world, { x: 56.3, z: 18 }, { x: 62.2, z: -0.1 })
})

test('negative origins and partial edge chunks keep the same reachability as a full four-neighbor search', () => {
  // Random blocked cells surrounded by a narrow clearance, including empty borders.
  let seed = 672
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32
  const columns = 23,
    rows = 17
  const point = (i) => ({ x: (i % columns) * 0.5 - 5, z: Math.floor(i / columns) * 0.5 - 4 })
  for (let pass = 0; pass < 8; pass++) {
    const blocks = [],
      free = []
    for (let i = 0; i < rows * columns; i++) {
      const { x, z } = point(i)
      if (rand() < 0.33) blocks.push([x - 0.04, z - 0.04, x + 0.04, z + 0.04])
      else free.push(i)
    }
    const world = new WorldSystem({
      grid: { columns, rows, originX: -5, originZ: -4 },
      navigation: { chunkCells: 5 },
      blocks,
    })
    const open = new Set(free)
    const id = free[free.length - 1]
    const seen = new Set([id])
    for (const i of seen) {
      for (const k of [
        i + columns,
        i - columns,
        i % columns ? i - 1 : -1,
        (i % columns) + 1 < columns ? i + 1 : -1,
      ])
        if (open.has(k)) seen.add(k)
    }
    for (const i of free) {
      if (!world.obstructed(point(i), point(id), 0.28)) continue
      assert.equal(!!world.navigation(point(i), point(id)), seen.has(i), JSON.stringify({ i, id, pass }))
    }
  }
})

test('two goals share a frame budget, requests coalesce and continuous pursuit reaches both', () => {
  const world = new WorldSystem({ grid, blocks: [wall], navigation: { workPerFrame: 1 } })
  const nav = world.navigator,
    query = world.services().navigation
  const b = { x: 30, z: 9 }
  const actor = { ...from }
  let ready = false
  for (let frame = 0; frame < 150; frame++) {
    world.advance(1 / 120)
    for (let sub = 0; sub < 3; sub++) {
      world.advance(1 / 120, false)
      for (let i = 0; i < 12; i++) query(actor, { x: goal.x, z: goal.z + 0.01 * i })
      query(actor, b)
    }
    assert.ok(nav.stats.work <= 1)
    assert.equal(nav.stats.targets, 2)
    if (query(actor, goal) && query(actor, b)) {
      ready = true
      break
    }
  }
  assert.ok(ready)
  assert.equal(nav.stats.pending, 0)
  assert.equal(nav.stats.misses, 2)
  assert.ok(nav.stats.hits > 100)
  const expanded = nav.stats.expanded
  for (let i = 0; i < 50; i++) assert.ok(query({ ...from }, goal))
  assert.equal(nav.stats.expanded, expanded)
})

test('a moving goal can reuse a safe prior corner while a new job is queued, never after a barrier change', () => {
  const w = new WorldSystem({
    grid,
    blocks: [wall],
    navigation: { workPerFrame: 1 },
    barriers: [{ id: 'gate', bounds: [1, 3.5, 3, 4], active: false }],
  })
  const q = w.services().navigation
  const a = { ...from }
  let route
  for (let i = 0; i < 100 && !route; i++) {
    w.advance(0.01)
    route = q(a, goal)
  }
  assert.ok(route)
  const next = { x: goal.x + 0.5, z: goal.z }
  assert.deepEqual(q(a, next), route)
  assert.equal(w.navigator.stats.pending, 1)
  assert.ok(w.setBarrier('gate', true))
  assert.equal(w.navigator.stats.pending, 0)
  assert.equal(w.navigator.stats.targets, 0)
  assert.equal(q(a, next), undefined)
  assert.equal(w.navigator.stats.work, 1)
})

test('door invalidation refreshes only affected tiles and preserves failed closure snapshots', () => {
  const w = new WorldSystem({
    grid,
    blocks: [wall],
    barriers: [{ id: 'gate', bounds: [2.5, 3, 3, 3.5], active: false }],
  })
  assert.ok(w.navigation(from, goal))
  const base = w.navigator.stats
  assert.ok(!w.setBarrier('gate', true, [{ x: 2.7, z: 3.1 }]))
  assert.deepEqual(w.navigator.stats, base)
  assert.ok(w.setBarrier('gate', true))
  assert.ok(!w.grid.ready)
  assert.ok(w.navigation(from, goal))
  assert.equal(w.navigator.stats.builds, base.builds + 1)
  w.replaceBlocks([])
  assert.equal(w.navigator.stats.chunks, 0)
  assert.equal(w.navigator.stats.targets, 0)
})

test('blocked goal search yields to the next frame, and restart cancels unfinished work', () => {
  const game = new Game(() => 0.5, { navigation: { workPerFrame: 1, chunkCells: 4 } })
  game.blocks = [[-10, -40, 80, 40]]
  const query = game.zombies.navigation
  game.tick(1 / 120)
  assert.equal(query(from, goal), undefined)
  assert.equal(game.navigator.stats.pending, 1)
  game.tick(1 / 120, [], false)
  assert.equal(query(from, goal), undefined)
  assert.equal(game.navigator.stats.work, 1)
  game.dispose()
  assert.equal(game.navigator.stats.pending, 0)
  assert.equal(game.navigator.stats.chunks, 0)
})

test('an oversized map allocates only visited tiles, with an LRU cap independent of map dimensions', () => {
  const world = new WorldSystem({
    grid: { ...grid, columns: 4096, rows: 4096 },
    navigation: { cacheSize: 2 },
    blocks: [wall],
  })
  for (const z of [3, 4, 3, 5]) assert.ok(world.navigation(from, { x: 30, z }))
  const nav = world.navigator
  assert.equal(nav.stats.targets, 2)
  assert.ok(nav.stats.chunks < 100)
  assert.ok(nav.stats.cells < 400)
  assert.ok(world.navigation(from, goal))
  assert.equal(nav.stats.misses, 3)
  assert.ok(world.navigation(from, { x: 30, z: 4 }))
  assert.equal(nav.stats.misses, 4)
})

test('local avoidance splits overlapping peers and retains the approach direction without neighbors', () => {
  const a = { index: 0, x: 0, z: 0, angle: 0, flank: -1 },
    b = { ...a, index: 1 }
  assert.deepEqual(steer([a], a, 0, 1, 3), { dx: 0, dz: 1 })
  assert.ok(steer([b], a, 0, 1, 3).dx < 0)
  assert.ok(steer([a], b, 0, 1, 3).dx > 0)
})
