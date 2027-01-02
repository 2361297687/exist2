import test from 'node:test'
import assert from 'node:assert/strict'
import { EntitySystem } from '../src/modules/entity/EntitySystem.js'
import { Game } from '../src/game.js'
import { ZombieSystem } from '../src/modules/zombie/ZombieSystem.js'

test('session IDs span roles without altering their own IDs, equipment or controllers', () => {
  const g = new Game(() => 0.5)
  const p = g.players[0]
  const a = g.spawn(19, 8)
  g.join()
  const second = g.players[1]
  assert.equal(p.id, a.id)
  const ids = [p, a, second].map((v) => g.entities.idOf(v))
  assert.equal(new Set(ids).size, 3)
  assert.deepEqual(
    ids.map((id) => g.entities.get(id)),
    [p, a, second],
  )
  assert.equal(g.entities.remove(ids[1]), true)
  assert.equal(g.zombies.character(a), undefined)
  assert.equal(g.enemies.length, 0)
  assert.ok(g.character(p))
  g.dispose()
  g.dispose()
  assert.equal(g.entities.stats.total, 0)
  assert.equal(g.entities.stats.cells, 0)
  assert.equal(g.playerSystem.weapons.manager.instances.size, 0)
  assert.equal(g.players.length, 0)
  assert.ok(ids.every((id) => !g.entities.get(id)))
})

test('pooled slots lose ownership, sleep state and pending time, never recycle IDs', () => {
  const e = new EntitySystem({ poolLimit: 1 })
  const first = { x: 500, z: 0 }
  let disposed = 0
  const id = e.register('npc', first, () => disposed++)
  assert.throws(() => e.register('npc', first))
  assert.equal(e.step(first, 0.1, []), 0)
  assert.ok(e.sleeping(id))
  assert.ok(e.remove(first))
  assert.ok(!e.remove(id))
  assert.equal(disposed, 1)
  assert.equal(e.stats.pooled, 1)
  const next = e.register('vehicle', { x: 2, z: 0 })
  assert.notEqual(id, next)
  assert.equal(e.stats.pooled, 0)
  assert.ok(!e.sleeping(next))
  assert.equal(e.idOf(first), undefined)
  assert.equal(e.get(id), undefined)
  assert.equal(e.step(next, 0.01, [{ x: 0, z: 0 }]), 0)
  e.register('npc', { x: 0, z: 0 })
  e.clear()
  assert.deepEqual(e.stats, { total: 0, sleeping: 0, cells: 0, pooled: 1 })
  assert.equal(disposed, 1)
})

test('moving spatial queries match brute force across negative cells, borders and kinds', () => {
  const e = new EntitySystem({ cellSize: 3 })
  const points = Array.from({ length: 500 }, (_, i) => ({ x: ((i * 37) % 61) - 30, z: ((i * 19) % 47) - 23 }))
  points.forEach((p, i) => e.register(i % 2 ? 'npc' : 'car', p))
  const out = []
  for (let i = 0; i < 100; i++) {
    const p = points[i]
    p.x += 23
    p.z -= 7
    e.sync(p)
    const r = i % 13
    const expected = points.filter((a, k) => k % 2 && Math.hypot(a.x - p.x, a.z - p.z) <= r + 1e-9)
    assert.deepEqual(new Set(e.query(p, r, 'npc', out)), new Set(expected))
    assert.equal(out.length, expected.length)
  }
  assert.equal(e.query(points[0], 1e8).length, points.length)
  assert.throws(() => e.query(points[0], -1))
})

test('simulation bands conserve elapsed time at 90 Hz and include exact boundaries', () => {
  for (const [x, hz] of [
    [20, 60],
    [45, 30],
    [80, 10],
    [91, 2],
    [150, 2],
    [150.01, 0],
  ]) {
    const e = new EntitySystem()
    const id = e.register('actor', { x, z: 0 })
    let calls = 0,
      time = 0
    for (let i = 0; i < 90; i++) {
      const dt = e.step(id, 1 / 90, [{ x: 0, z: 0 }])
      if (dt) calls++
      time += dt
    }
    assert.equal(calls, hz)
    assert.equal(e.sleeping(id), !hz)
    assert.ok(Math.abs(time - (hz ? 1 : 0)) < 1e-8)
  }
})

test('priority, proximity and weapon range never spend a previous slow slice on a new hit', () => {
  const e = new EntitySystem()
  const a = { x: 100, z: 0 }
  e.register('actor', a)
  const observers = [
    { x: 0, z: 0 },
    { x: 300, z: 0 },
  ]
  assert.equal(e.step(a, 0.49, observers), 0)
  assert.equal(e.step(a, 0.01, observers, true), 0.01)
  assert.equal(e.step(a, 0.49, observers), 0)
  observers[1].x = 125
  assert.equal(e.step(a, 0.01, observers, false, [110, 0]), 0.01)
  assert.equal(e.step(a, 0.01, observers, false, [0, 24]), 0)
  assert.equal(e.step(a, 0.01, observers, false, [0, 25]), 0.01)
  assert.equal(e.step(a, 0.01, []), 0)
  e.wake(a)
  assert.equal(e.sleeping(a), false)
})

test('custom simulation settings are validated and isolated', () => {
  assert.throws(() => new EntitySystem({ cellSize: 0 }))
  assert.throws(() => new EntitySystem({ poolLimit: -1 }))
  assert.throws(() => new EntitySystem({ bands: [{ distance: 10, hz: 0 }] }))
  const bands = [{ distance: 100, hz: 5 }]
  const e = new EntitySystem({ bands })
  bands[0].distance = 10
  const id = e.register('npc', { x: 99, z: 0 })
  assert.equal(e.step(id, 0.2, [{ x: 0, z: 0 }]), 0.2)
})

test('sleeping zombies wake on noise, hits or the second player and expire after death', () => {
  const p = { hp: 100, x: 0, z: 0, kills: 0 }
  const q = { hp: 100, x: 500, z: 0 }
  const z = new ZombieSystem({ players: [p, q] })
  const a = z.spawn('runner', { x: 210, z: 0 })
  const b = z.spawn('biter', { x: 260, z: 0 })
  const c = z.spawn('limper', { x: 330, z: 0 })
  const id = z.entities.idOf(b)
  z.update(0.01)
  assert.equal(z.entities.stats.sleeping, 3)
  z.configure('runner', { hearing: 2 })
  z.emitNoise({ x: 195, z: 0 }, 10)
  assert.ok(a.alert && !z.entities.sleeping(a))
  assert.ok(z.entities.sleeping(b))
  z.applyHit(b, { source: p, amount: 900 })
  assert.ok(!z.entities.sleeping(b))
  q.x = 332
  z.update(0.01)
  assert.ok(!c.dormant)
  assert.equal(b.dead, 0.01)
  for (let i = 0; i < 2750; i++) z.update(1 / 90, [])
  assert.equal(z.entities.get(id), undefined)
  assert.ok(!z.entities.query(b, 2).includes(b))
})

test('in-game movement and weapon changes update the live spatial index and combat priority', () => {
  const g = new Game()
  g.blocks = []
  const p = g.players[0]
  const a = g.spawn(p.x + 40, p.z)
  g.move(p, -6, 0, 1)
  assert.deepEqual(g.entities.query(p, 0), [p])
  g.move(a, -6, 0, 1)
  assert.deepEqual(g.entities.query(a, 0), [a])
  g.started = true
  p.weapon = 'Pistol'
  const clock = a.clock
  g.tick(0.01)
  assert.equal(a.clock, clock)
  p.weapon = 'Rifle'
  g.tick(0.01)
  assert.equal(a.clock, clock + 0.01)
})

test('a batch of distant spawns distributes work across ticks without fabricating elapsed time', () => {
  const e = new EntitySystem()
  const observers = [{ x: 0, z: 0 }]
  const ids = Array.from({ length: 640 }, () => e.register('npc', { x: 120, z: 0 }))
  const times = new Map()
  for (let frame = 1; frame <= 90; frame++) {
    let due = 0
    for (const id of ids) {
      const dt = e.step(id, 1 / 90, observers)
      if (dt) {
        const elapsed = (times.get(id) ?? 0) + dt
        assert.ok(Math.abs(elapsed - frame / 90) < 1e-9)
        times.set(id, elapsed)
        due++
      }
    }
    assert.ok(due > 0 && due <= 20)
  }
  assert.equal(times.size, 640)
})
