import test from 'node:test'
import assert from 'node:assert/strict'
import { WeaponSystem } from '../src/modules/weapon/WeaponSystem.js'
import { weapons } from '../src/modules/weapon/registry.js'
import { fields, tune, overrides } from '../src/modules/weapon/settings/tuning.js'
import { Game } from '../src/game.js'

const owner = () => ({ id: 1, x: 0, z: 0, hp: 100, angle: 0 })
const dt = 1 / 120

test('all slider endpoints validate and unchanged settings recover the catalog defaults', () => {
  for (const w of Object.values(weapons)) {
    assert.deepEqual(tune(w.id, {}), w)
    assert.deepEqual(overrides(w), {})
    for (const [, key, , min, max] of fields(w)) {
      assert.ok((w[key] ?? 1) >= min && (w[key] ?? 1) <= max, key)
      for (const value of [min, max]) {
        const spec = tune(w.id, { [key]: value })
        assert.deepEqual(overrides(tune(w.id, overrides(spec))), overrides(spec))
        assert.ok(spec.melee || spec.effective < spec.range)
      }
    }
  }
})
test('invalid local overrides cannot change the action, anchors or field types', () => {
  const spec = tune('LMG', {
    action: 'saw',
    tip: null,
    damage: '99',
    impulse: Infinity,
    capacity: 17.5,
    range: 4,
    effective: 99,
    reload: -1,
  })
  assert.equal(spec.action, 'fire')
  assert.equal(spec.tip, weapons.LMG.tip)
  assert.equal(spec.damage, weapons.LMG.damage)
  assert.equal(spec.impulse, weapons.LMG.impulse)
  assert.equal(spec.capacity, 18)
  assert.equal(spec.effective, 3)
  assert.ok(spec.reload > spec.setup)
  assert.equal(tune('Bat', { pellets: 11 }).pellets, undefined)
})
test('two owners share tuning, with isolated ammo, reload, recoil and attack snapshots', () => {
  const sys = new WeaponSystem(),
    a = owner(),
    b = owner()
  const first = sys.equip(a, 'Shotgun', { initial: true }),
    other = sys.equip(b, 'Shotgun', { initial: true })
  sys.configure({
    Shotgun: {
      capacity: 8,
      damage: 80,
      pellets: 11,
      impulse: 2,
      lethalScale: 2.2,
      delay: 0.25,
      range: 58,
      recoil: 0,
    },
  })
  assert.equal(first.spec, other.spec)
  assert.equal(sys.shotRange, 58)
  const shot = sys.update(a, { pressed: true }, dt)
  assert.deepEqual([shot.damage, shot.pellets, shot.impulse, shot.lethalScale], [80, 11, 2, 2.2])
  assert.deepEqual([first.ammo, other.ammo, first.cool, first.climb, first.kick], [5, 6, 0.25, 0, 0])
  sys.update(a, { reload: true }, dt)
  const loading = first.loading
  assert.ok(loading > 0)
  sys.configure({ Shotgun: { capacity: 8, damage: 18 } })
  assert.equal(first.loading, loading)
  sys.configure({ Shotgun: { capacity: 3 } })
  assert.deepEqual([first.loading, first.refill, first.ammo, other.ammo], [0, null, 3, 3])
  sys.configure()
  assert.equal(shot.damage, 80)
  assert.equal(first.spec, weapons.Shotgun)
  assert.equal(first.ammo, 3)
  assert.deepEqual(sys.settings(), {})
})
test('restart restores weapon tuning only for its own game and scripted attacks use it', () => {
  const opts = {
    rangeTest: true,
    rangeWeapon: 'Rifle',
    weaponSettings: { Rifle: { capacity: 24, damage: 150 } },
  }
  const g = new Game(() => 0.5, opts),
    p = g.players[0]
  assert.equal(p.ammo, 24)
  assert.equal(g.shoot(p, weapons.Rifle).damage, 150)
  const next = new Game(() => 0.5, { ...opts, weaponSettings: g.playerSystem.weapons.settings() })
  assert.equal(next.players[0].ammo, 24)
  assert.equal(new WeaponSystem().specs.Rifle.damage, 62)
})
test('melee overrides affect the actual contact and keep the original socket path', () => {
  for (const id of ['Bat', 'Fire axe', 'Chainsaw']) {
    const sys = new WeaponSystem(undefined, { [id]: { damage: 278, impulse: 1.7, delay: 0.5 } })
    const a = owner()
    sys.equip(a, id, { initial: true })
    sys.world.enemies.push({ hp: 100, x: 0, z: 1.12 })
    let hit
    sys.world.damage = (...args) => {
      hit = args
    }
    for (let i = 0; i < 120 && !hit; i++) sys.update(a, { pressed: i === 0, fire: true }, dt)
    assert.equal(hit[1], 278)
    assert.equal(hit[8].impulse, 1.7)
    assert.equal(sys.current(a).spec.clip, weapons[id].clip)
  }
})
