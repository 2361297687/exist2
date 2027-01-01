import test from 'node:test'
import assert from 'node:assert/strict'
import { Game, door, racks, stop, weapons, distance, tram, kiosk, cars } from '../src/game.js'
import { behaviours } from '../src/modules/zombie/combat/infected.js'

function session(options) {
  let seed = 310
  return new Game(() => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296, options)
}

function tick(g, seconds, input) {
  for (let i = 0; i < Math.round(90 * seconds); i++) g.tick(1 / 90, [input])
}
function arm(g) {
  const p = g.players[0]
  assert.equal(g.interaction(p).name, 'SMG')
  g.use(p)
  assert.equal(p.ammo, 32)
  tick(g, 0.3)
  return p
}
function start(g) {
  const p = arm(g)
  Object.assign(p, { x: 12.7, z: 4.24 })
  g.use(p)
  assert.equal(g.started, true)
  return p
}

test('unarmed players can open the exit, walk through and start the street encounter only once', () => {
  const g = session()
  const p = g.players[0]
  for (let i = 0; i < 180 && p.z < door.z - 0.2; i++) g.tick(1 / 90, [{ dz: 1 }])
  for (let i = 0; i < 480 && p.x < door.x - 0.9; i++) g.tick(1 / 90, [{ dx: 1 }])
  assert.equal(g.interaction(p).name, '开门')
  assert.equal(g.started, false)
  assert.equal(g.time, 900)
  g.tick(1 / 90, [{ use: true }])
  assert.equal(g.started, true)
  assert.equal(g.open, true)
  assert.equal(g.enemies.length, 30)
  for (let i = 0; i < 180 && p.x < door.x + 0.8; i++) g.tick(1 / 90, [{ dx: 1 }])
  tick(g, 0.5)
  assert.ok(p.x > door.x + 0.5)
  assert.equal(p.weapon, null)
  assert.ok(g.time < 899)
  assert.equal(g.interaction(p).name, '关门')
  g.use(p)
  assert.equal(g.open, false)
  g.use(p)
  assert.equal(g.open, true)
  assert.equal(g.enemies.length, 30)
})

test('safe house waits for first open, weapon swaps return the old gun', () => {
  const g = session(),
    p = arm(g)
  tick(g, 1, { fire: true, angle: -1 })
  assert.ok(p.ammo > 17 && p.ammo < 24)
  tick(g, 2, { reload: true })
  assert.equal(p.ammo, 32)
  assert.equal(g.time, 900)
  assert.equal(g.enemies.length, 0)
  p.x = 7
  assert.equal(g.interaction(p).name, 'Shotgun')
  g.use(p)
  assert.equal(p.ammo, 6)
  p.x = 9
  assert.equal(g.interaction(p).name, 'SMG')
  p.x = 4.9
  p.z = 4.88
  g.use(p)
  assert.equal(p.weapon, 'Revolver')
  assert.equal(p.ammo, 6)
  p.x = 12.68
  p.z = 4.25
  tick(g, 0.48, { dx: 1 })
  assert.ok(p.x < 13.3)
  g.use(p)
  tick(g, 0.72, { dx: 1 })
  assert.ok(p.x > 14)
  tick(g, 0.12, { dx: 1 })
  g.use(p)
  assert.equal(g.open, false)
  assert.ok(g.time < 900)
  const before = g.time
  g.use(p)
  assert.equal(g.time, before)
})

test('every weapon has an accessible rack and can be used', () => {
  assert.equal(racks.length, 10)
  for (const r of racks) {
    const g = session(),
      p = g.players[0]
    for (let i = 0; i < 8; i++) {
      p.x = r.x + Math.sin((i * Math.PI) / 4) * 1.39
      p.z = r.z + Math.cos((i * Math.PI) / 4) * 1.39
      if (!g.solid(p.x, p.z) && g.interaction(p)?.name === r.name) break
    }
    g.use(p)
    assert.equal(p.weapon, r.name)
    tick(g, 0.25)
    g.tick(0.01, [{ pressed: true }])
    if (r.name === 'Chainsaw') {
      assert.ok(p.saw.active)
      assert.equal(p.ammo, Infinity)
      assert.ok(!g.events.some((e) => e.type === 'shot'))
      continue
    }
    if (weapons[r.name].melee) {
      assert.ok(p.swing)
      assert.ok(!g.events.some((e) => e.type === 'shot'))
      tick(g, 0.21)
    }
    assert.ok(g.events.some((e) => e.type === 'shot' && e.weapon === r.name))
    if (!weapons[r.name].melee) assert.equal(p.ammo, weapons[r.name].capacity - 1)
  }
})

test('line of fire respects the door, kills leave blood, empty guns refill', () => {
  const g = session(),
    p = start(g)
  g.enemies = []
  g.spawn(15, 4.24).hp = 100
  g.use(p)
  p.weapon = 'Revolver'
  p.ammo = 1
  tick(g, 0.01, { angle: Math.PI / 2, pressed: true })
  assert.equal(g.enemies[0].hp, 100)
  tick(g, 0.5)
  assert.ok(p.loading > 0)
  tick(g, 1.2)
  assert.equal(p.ammo, 6)
  g.use(p)
  tick(g, 0.01, { angle: Math.PI / 2, pressed: true })
  assert.equal(p.kills, 1)
  assert.ok(g.events.some((e) => e.type === 'blood' && e.kill))
})

test('zombies go around obstacles and can kill the player', () => {
  const g = session(),
    p = start(g)
  g.enemies = []
  g.nextWave = 60
  Object.assign(p, { x: 48, z: 18 })
  g.spawn(48, 21.8, true)
  tick(g, 22)
  assert.equal(g.end, 'fallen')
})

test('two players, revival and timeout', () => {
  const g = session(),
    p = start(g)
  g.join()
  const q = g.players[1]
  assert.equal(q.weapon, 'Pistol')
  q.hp = 0
  g.use(p)
  assert.ok(q.hp > 0)
  g.time = 0.01
  tick(g, 0.05)
  assert.equal(g.end, 'missed')
})

test('traverse the complete route with live pursuers, then board the streetcar', () => {
  const g = session({ biteOnly: false }),
    p = arm(g)
  function go(x, z) {
    for (let i = 0; i < 1200 && distance(p, { x, z }) > 0.095 && !g.end; i++) {
      const d = distance(p, { x, z })
      const enemy = g.enemies
        .filter((a) => a.hp > 0 && distance(p, a) < 6)
        .sort((a, b) => distance(p, a) - distance(p, b))[0]
      const angle = enemy ? Math.atan2(enemy.x - p.x, enemy.z - p.z) : undefined
      g.tick(1 / 90, [{ dx: (x - p.x) / d, dz: (z - p.z) / d, angle, run: d > 1.1, fire: !!enemy }])
    }
    assert.ok(distance(p, { x, z }) < 0.1, JSON.stringify({ x, z, at: [p.x, p.z], hp: p.hp, end: g.end }))
  }
  go(12.7, 4.25)
  g.use(p)
  go(18, 4.25)
  go(21.5, 18.1)
  go(26, 21.68)
  go(43.8, 21.68)
  go(43.8, 18.61)
  go(50.15, 18.61)
  go(61.3, 18.61)
  go(65.8, 12)
  go(65.8, -11)
  go(stop.x, stop.z)
  g.use(p)
  assert.equal(g.end, 'escaped')
})

test('King Street has cover at the kiosk and car and a clear route past the tram nose', () => {
  const g = session()
  const [carX, carZ] = cars[0]
  assert.ok(g.solid(kiosk.x, kiosk.z))
  assert.ok(g.solid(carX, carZ))
  const nose = tram.x + tram.length
  assert.ok(g.solid(nose - 0.1, tram.z))
  const gap = (nose + carX - 2) / 2
  for (let z = 16; z <= 27; z += 0.1) assert.ok(!g.solid(gap, z), 'passage blocked at ' + z)
})

test('the exit stays clear and six groups of five spawn only once without reinforcements', () => {
  const g = session()
  const p = start(g)
  const original = g.enemies.map((a) => [a.x, a.z])
  assert.equal(original.length, 30)
  for (const style of behaviours) {
    const group = g.enemies.filter((a) => a.style === style)
    assert.equal(group.length, 5)
    assert.equal(new Set(group.map((a) => a.variant)).size, 5)
    assert.ok(group.every((a) => group.every((b) => distance(a, b) < 12)))
  }
  for (const a of g.enemies) {
    assert.ok(distance(a, door) > 11 && !g.solid(a.x, a.z, 0.6))
    assert.equal(a.hp, 500)
    assert.ok(g.enemies.every((b) => b === a || distance(a, b) > 2.9))
  }
  g.use(p)
  assert.ok(!g.open)
  g.use(p)
  assert.ok(g.open)
  tick(g, 35)
  assert.equal(p.hp, 100)
  assert.ok(g.enemies.every((a) => !a.alert))
  assert.deepEqual(
    g.enemies.map((a) => [a.x, a.z]),
    original,
  )
  for (const a of g.enemies) g.damage(a, a.hp, p)
  Object.assign(p, { x: 18, z: 4.25 })
  tick(g, 35)
  assert.equal(g.spawnCount, 30)
  assert.equal(g.enemies.length, 0)
})

test('each street encounter can see and reach the route without waking the next one', () => {
  const g = session()
  const p = start(g)
  for (const [x, z, name, attack] of [
    [18.5, 9, 'shambler', 'hook'],
    [27, 21.5, 'limper', 'hook'],
    [41.5, 21.5, 'runner', 'tackle'],
    [55, 19.2, 'brute', 'hammer'],
    [65.8, 10, 'stalker', 'pounce'],
    [65.8, -5, 'weaver', 'rake'],
  ]) {
    Object.assign(p, { x, z, hp: 100, invincible: 0 })
    g.events.length = 0
    for (let i = 0; i < 900 && p.hp === 100; i++) g.tick(1 / 90)
    const active = g.enemies.filter((a) => a.alert && a.hp > 0)
    assert.ok(active.length > 0 && active.every((a) => a.style.name === name), name)
    assert.equal(g.events.find((e) => e.type === 'hurt')?.kind, attack)
    assert.equal(
      g.events.some((e) => e.type === 'roar'),
      attack === 'tackle',
    )
    for (const a of g.enemies.filter((a) => a.style.name === name)) g.damage(a, a.hp, p)
  }
  assert.equal(p.kills, 30)
})

test('the full game still places all six behaviours outside the door exactly once', () => {
  const g = session({ fullGame: true })
  const p = start(g)
  const group = g.enemies.filter((a) => distance(a, door) < 5)
  assert.equal(group.length, 6)
  assert.deepEqual(new Set(group.map((a) => a.style)), new Set(behaviours))
  assert.equal(new Set(group.map((a) => a.variant)).size, 6)
  for (const a of group) {
    assert.ok(a.x > 14 && !g.solid(a.x, a.z, 0.32))
    assert.ok(group.every((b) => a === b || distance(a, b) > 0.76))
    assert.ok(a.alert && distance(a, p) > 2.3)
  }
  const count = g.enemies.length
  g.use(p)
  assert.ok(!g.open)
  g.use(p)
  assert.ok(g.open)
  assert.equal(g.enemies.length, count)
  tick(g, 0.7)
  assert.equal(p.hp, 100)
  assert.ok(group.find((a) => a.style.name === 'runner').runBlend > 0.7)
})

test('use is ignored during a grip even beside an open door', () => {
  const g = session()
  const p = start(g)
  // Isolate a biter for the door interaction regardless of street layout.
  g.enemies = []
  g.spawn(15.48, 4.78, true, 0, 0, Math.atan2(door.x - 15.48, door.z - 4.78))
  for (let f = 0; f < 540 && !p.grabbedBy; f++) g.tick(1 / 90)
  const attacker = p.grabbedBy
  assert.ok(attacker)
  assert.deepEqual(
    g.events.filter((e) => e.type === 'hurt').map((e) => e.kind),
    ['hook'],
  )
  assert.equal(g.interaction(p), undefined)
  const hp = p.hp
  g.tick(1 / 90, [{ use: true }])
  assert.equal(p.grabbedBy, attacker)
  tick(g, 1.8, { use: true })
  assert.ok(g.open)
  assert.equal(g.interaction(p), undefined)
  assert.equal(p.grabbedBy, attacker)
  assert.equal(p.hp, hp - 44)
  assert.equal(g.events.filter((e) => e.type === 'grab').length, 1)
})

test('the range holds four biters on separate clear firing lines until chase starts', () => {
  const g = session({ rangeTest: true })
  const p = g.players[0]
  const distances = [2, 6, 12, 18]
  assert.ok(g.open && g.started)
  assert.equal(g.interaction(p), undefined)
  assert.equal(p.weapon, 'Revolver')
  tick(g, 12, {})
  assert.equal(g.enemies.length, distances.length)
  for (const [i, a] of g.enemies.entries()) {
    assert.equal(a.style, behaviours[0])
    assert.ok(Math.abs(distance(p, a) - distances[i]) < 1e-6)
    p.angle = Math.atan2(a.x - p.x, a.z - p.z)
    assert.equal(a.hp, 500)
    p.ammo = 6
    p.climb = p.drift = 0
    for (const hp of [360, 220, 80, -60]) {
      g.shoot(p, weapons.Revolver, { slope: 0 })
      assert.equal(a.hp, hp)
      assert.equal(a.impact.lethal, hp <= 0)
    }
  }
  assert.equal(p.kills, 4)
  const moving = session({ rangeTest: true, rangeWeapon: 'SMG' })
  assert.equal(moving.players[0].ammo, weapons.SMG.capacity)
  moving.holdTargets = false
  tick(moving, 0.4, {})
  for (const [i, a] of moving.enemies.entries())
    assert.ok(distance(moving.players[0], a) < distances[i] - 0.1)
})

test('the firing range accepts every weapon and rejects unknown names', () => {
  for (const name of [...Object.keys(weapons), 'unknown', 'constructor']) {
    const expected = Object.hasOwn(weapons, name) ? name : 'Revolver'
    const g = session({ rangeTest: true, rangeWeapon: name })
    assert.equal(g.players[0].weapon, expected)
    assert.equal(g.players[0].ammo, weapons[expected].capacity)
  }
})
