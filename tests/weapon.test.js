import test from 'node:test'
import assert from 'node:assert/strict'
import { WeaponSystem } from '../src/modules/weapon/WeaponSystem.js'
import { weapons, clipWeapons } from '../src/modules/weapon/registry.js'
import { validate } from '../src/modules/weapon/core/validation.js'
import { WeaponAudio } from '../src/modules/weapon/effects/WeaponAudio.js'
import { weaponAction } from '../src/modules/weapon/animation/timeline.js'
import { reloadFrame } from '../src/modules/weapon/firearm/reload.js'

const dt = 1 / 120
const owner = () => ({ id: 1, x: 0, z: 0, angle: 0, hp: 100 })

test('all ten immutable definitions declare usable clips and reject invalid parameters', () => {
  assert.equal(Object.keys(weapons).length, 10)
  for (const [id, w] of Object.entries(weapons)) {
    assert.equal(id, w.id)
    assert.ok(Object.isFrozen(w))
    assert.ok(clipWeapons[w.clip])
    assert.throws(() => validate({ ...w, delay: 0 }))
  }
  assert.throws(() => validate({ ...weapons.Shotgun, pellets: -1 }))
  assert.throws(() => validate({ ...weapons.Bat, swingWindow: [0.5, 0.2] }))
  assert.throws(() => {
    weapons.Pistol.tip[2] = 9
  })
})

test('same-type instances isolate recoil, ammo, cooldown, reload and replacement', () => {
  const sys = new WeaponSystem()
  const a = owner(),
    b = owner()
  const first = sys.equip(a, 'Rifle', { initial: true }),
    second = sys.equip(b, 'Rifle', { initial: true })
  assert.notEqual(first.instanceId, second.instanceId)
  sys.update(a, { pressed: true }, dt)
  sys.update(a, { reload: true }, dt)
  assert.ok(first.climb > 0 && first.cool > 0 && first.loading > 0)
  assert.equal(first.ammo, 29)
  assert.deepEqual([second.ammo, second.climb, second.cool, second.loading], [30, 0, 0, 0])
  assert.throws(() => sys.equip(a, 'constructor'))
  assert.equal(sys.current(a), first)
  const replacement = sys.equip(a, 'Shotgun')
  assert.equal(replacement.loading, 0)
  assert.equal(sys.manager.instances.has(first.instanceId), false)
  assert.equal(sys.current(b), second)
  assert.ok(sys.remove(a))
  assert.equal(sys.current(a), undefined)
  assert.equal(sys.manager.instances.size, 1)
  assert.equal(Object.hasOwn(a, 'ammo'), false)
})

test('each weapon works without a player model, game or renderer and reports its original attack', () => {
  for (const [id, w] of Object.entries(weapons)) {
    const sys = new WeaponSystem(),
      a = owner(),
      hits = []
    const s = sys.equip(a, id, { initial: true })
    sys.world.random = () => 0.5
    sys.world.enemies.push({ x: 0, z: w.melee ? 1.12 : 4, hp: 100 })
    sys.world.damage = (...args) => hits.push(args)
    for (let i = 0; i < 120 && !hits.length; i++) sys.update(a, { pressed: i === 0, fire: true }, dt)
    assert.equal(hits.length, 1, id)
    const attack = hits[0][8]
    assert.equal(attack.weaponId, id)
    assert.equal(attack.instanceId, s.instanceId)
    assert.equal(attack.impulse, w.impulse)
    assert.ok(Object.isFrozen(attack) && Object.isFrozen(attack.origin))
    assert.ok(Object.values(attack.direction).every(Number.isFinite))
    if (!w.melee) assert.equal(hits[0][6].hits.length, w.pellets ?? 1)
  }
})

test('reload timeline, mechanical pose and firing lock share a single clock', () => {
  const sys = new WeaponSystem(),
    a = owner()
  const state = sys.equip(a, 'Shotgun', { initial: true })
  state.ammo = 3
  sys.update(a, { reload: true }, dt)
  const clips = new Map([['ShellLoad', { name: 'ShellLoad' }]])
  let shells = 0
  while (state.loading > 0) {
    const action = weaponAction(state, clips, 0)
    assert.equal(action.clip.name, 'ShellLoad')
    assert.ok(Number.isFinite(action.phase))
    shells += Number(reloadFrame(state).shell)
    sys.update(a, { pressed: true }, dt)
  }
  assert.ok(shells > 0)
  assert.equal(state.ammo, 6)
  assert.equal(sys.world.events.filter((e) => e.kind === 'round').length, 3)
  assert.ok(!sys.world.events.some((e) => e.type === 'shot'))
  assert.equal(weaponAction(state, clips, 0), null)
})

test('weapon sound cues can play through an injected sound output', () => {
  const calls = []
  const audio = new WeaponAudio({ noise: (...args) => calls.push(args) })
  audio.play({ weapon: 'Revolver', type: 'reload', kind: 'round' })
  audio.play({ weapon: 'Shotgun', type: 'reload', kind: 'round' })
  audio.play({ weapon: 'Chainsaw', type: 'clash', kind: 'body' })
  assert.deepEqual(
    calls.map((c) => c[0]),
    [4760, 2630, 1880],
  )
})
