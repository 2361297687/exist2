import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Game, weapons } from '../src/game.js'
import { beginReload, reloadFrame } from '../src/modules/weapon/firearm/reload.js'

test('every gun needs more time for more missing rounds and blocks fire through the latch', () => {
  const g = new Game()
  const p = g.players[0]
  for (const [name, w] of Object.entries(weapons)) {
    if (w.melee) continue
    let previous = 0
    for (let missing = 1; missing <= w.capacity; missing++) {
      Object.assign(p, { weapon: name, ammo: w.capacity - missing, cool: 0 })
      g.events.length = 0
      g.player(p, { reload: missing !== w.capacity, pressed: true }, 0.01)
      const duration = p.loading
      assert.ok(duration > previous && duration > 0.6, name)
      previous = duration
      assert.equal(reloadFrame(p).raise, 0)
      for (let i = 0; i < 10; i++) {
        const before = p.ammo
        g.player(p, { reload: true, fire: true, pressed: true }, duration * 0.095)
        assert.ok(p.ammo >= before && p.ammo <= w.capacity)
      }
      assert.ok(p.loading > 0 && p.ammo === w.capacity)
      g.shoot(p, w)
      assert.ok(!g.events.some((e) => e.type === 'shot'))
      g.player(p, {}, duration * 0.05)
      assert.equal(p.loading, 0)
      assert.equal(reloadFrame(p), null)
      g.player(p, { pressed: true }, 0.01)
      assert.equal(p.ammo, w.capacity - 1)
      assert.equal(g.events.filter((e) => e.type === 'shot').length, 1)
    }
    assert.ok(Math.abs(w.reload - previous) < 1e-8)
  }
})

test('individual rounds seat once per motion, magazines seat together and a full gun skips reload', () => {
  const g = new Game(),
    p = g.players[0]
  for (const weapon of ['Revolver', 'Shotgun', 'SMG']) {
    const w = weapons[weapon]
    Object.assign(p, { weapon, ammo: w.capacity - 4, cool: 0 })
    g.events.length = 0
    beginReload(p, w, g.events)
    let shell = false,
      open = false,
      pouch = false
    while (p.loading > 0) {
      const pose = reloadFrame(p)
      shell ||= !!pose.shell
      open ||= pose.cylinder > 0.95
      pouch ||= pose.belt > 0.9
      g.player(p, {}, 1 / 120)
    }
    assert.equal(shell, weapon === 'Shotgun')
    assert.equal(open, weapon === 'Revolver')
    assert.equal(pouch, weapon !== 'Revolver')
    assert.equal(g.events.filter((e) => e.kind === 'round').length, weapon === 'SMG' ? 0 : 4)
    assert.equal(g.events.filter((e) => e.kind === 'seat').length, weapon === 'SMG' ? 1 : 0)
    assert.equal(g.events.filter((e) => e.kind === 'latch').length, 1)
    g.player(p, { reload: true }, 1 / 120)
    assert.equal(p.loading, 0)
  }
})

test('swapping weapons clears the previous reload and a melee weapon cannot refill', () => {
  const g = new Game(),
    p = g.players[0]
  Object.assign(p, { weapon: 'Pistol', ammo: 4 })
  g.player(p, { reload: true }, 0.01)
  assert.ok(p.loading > 0)
  g.use(p)
  assert.equal(p.weapon, 'SMG')
  assert.equal(p.refill, null)
  assert.equal(p.loading, 0)
  for (const weapon of ['Fire axe', 'Bat']) {
    Object.assign(p, { weapon, ammo: Infinity, cool: 0 })
    g.player(p, { reload: true, pressed: true }, 0.01)
    assert.equal(p.loading, 0)
    assert.equal(p.ammo, Infinity)
    assert.ok(p.swing)
    for (let i = 0; i < 90 && p.swing; i++) g.player(p, {}, 1 / 120)
    assert.ok(g.events.some((event) => event.type === 'shot' && event.weapon === weapon))
    assert.equal(p.ammo, Infinity)
  }
})
