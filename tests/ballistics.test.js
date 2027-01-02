import test from 'node:test'
import assert from 'node:assert/strict'
import { BoxGeometry, Group, Mesh, MeshBasicMaterial, Ray, Vector3 } from 'three'
import { Game, weapons } from '../src/game.js'
import { damageScale } from '../src/modules/combat/ballistics.js'
import { CoverSystem } from '../src/modules/collision/CoverSystem.js'
import { bodyContacts, capture } from '../src/modules/combat/targeting.js'
import { spreadAngle } from '../src/modules/weapon/firearm/recoil.js'
import { rigFor } from './rig.js'
import { startAttack } from '../src/modules/zombie/combat/infected.js'

function setup(name = 'Pistol') {
  const game = new Game(() => 0.5, { enemyHealth: 100 })
  game.cover = new CoverSystem()
  const p = game.players[0]
  Object.assign(p, { x: 19, z: 3, angle: 0, weapon: name, ammo: 10 })
  const a = game.spawn(19, 8, true, 1)
  const w = weapons[name]
  const shoot = (sight = { slope: 0 }) => {
    game.events.length = 0
    game.shoot(p, w, sight)
    return game.events.find((e) => e.type === 'trail')
  }
  function block(kind, z, height = 2, x = 19, width = 2) {
    const mesh = new Mesh(new BoxGeometry(width, height, 0.08))
    mesh.position.set(x, height / 2, z)
    game.cover.add(mesh, kind, kind === 'door')
    return mesh
  }
  return { game, p, a, w, shoot, block }
}

function skeleton(a) {
  const root = new Group()
  root.position.set(a.x, 0, a.z)
  const actor = { root, ...rigFor(root, 0) }
  actor.model.position.y = 0.94
  a.rig = capture(actor)
  return a.rig
}

test('every gun reaches its own limit, with continuous falloff only after effective range', () => {
  for (const [name, w] of Object.entries(weapons)) {
    if (w.melee) continue
    const { p, a, shoot } = setup(name)
    assert.equal(damageScale(w, w.effective), 1)
    assert.ok(Math.abs(damageScale(w, w.range) - w.remaining) < 1e-8)
    const mid = (w.effective + w.range) / 2
    assert.ok(Math.abs(damageScale(w, mid) - (1 + w.remaining) / 2) < 1e-8)
    a.z = p.z + w.muzzle + w.range + 0.01
    const trail = shoot()
    assert.equal(trail.reach, w.range)
    assert.equal(a.hp, 100)
    a.z -= 0.02
    shoot()
    assert.ok(a.hp < 100, name)
  }
})

test('the model bore supplies origin and orientation even when the player faces elsewhere', () => {
  const { game, p, a, shoot } = setup()
  p.angle = Math.PI / 2
  const origin = new Vector3(19.05, 1.22, 3.52)
  game.character(p).barrel = () => ({ origin, direction: new Vector3(0, 0, 1) })
  const trail = shoot()
  assert.equal(a.hp, 34)
  for (const e of [trail, game.events.find((e) => e.type === 'shot')]) {
    assert.deepEqual([e.x, e.y, e.z], origin.toArray())
  }
  assert.equal(trail.dz, 1)
  assert.equal(trail.z + trail.reach, a.z)
})

test('cover checks actual height, gaps and the moving door, including inside a long barrel', () => {
  const { a, block, shoot } = setup('Shotgun')
  block('metal', 5, 0.85)
  block('metal', 6, 2, 18.8, 0.08)
  block('metal', 6, 2, 19.2, 0.08)
  const door = block('door', 3.45)
  const trail = shoot()
  assert.ok(trail.z < 3.45 && trail.reach < 0.001)
  assert.equal(a.hp, 100)
  door.position.x += 2
  shoot()
  assert.ok(a.hp <= 0)
})

test('material costs reduce damage, stack and terminate the ray', () => {
  for (const [gun, kind, passes] of [
    ['Pistol', 'glass', true],
    ['Pistol', 'wood', true],
    ['Pistol', 'door', false],
    ['Rifle', 'door', true],
    ['Rifle', 'car', true],
    ['Carbine', 'concrete', false],
    ['LMG', 'metal', false],
  ]) {
    const { w, a, block, shoot } = setup(gun)
    block(kind, 5)
    shoot()
    assert.equal(a.hp < 100, passes, gun + kind)
    assert.ok(a.hp > 100 - w.damage)
  }
  const { block, a, shoot } = setup()
  block('wood', 5)
  block('wood', 6)
  shoot()
  assert.equal(a.hp, 100)
})

test('overlapping limbs have no mouse priority and a penetrating rifle loses energy', () => {
  const { game, p, a, shoot } = setup('Rifle')
  const rig = skeleton(a)
  rig.fore1.set(18.8, 1.38, 7.44)
  rig.hand1.set(19.2, 1.38, 7.44)
  rig.fingers1.set(19.3, 1.38, 7.44)
  const focus = { a, point: rig.sternum }
  shoot({ focus, slope: 0 })
  const h = a.impact.hits
  assert.deepEqual(
    h.map((c) => c.region),
    ['rightArm', 'chest'],
  )
  assert.ok(h[0].depth < h[1].depth)
  assert.ok(Math.abs(h[0].damage - 62 * 0.45) < 1e-8)
  assert.ok(Math.abs(h[1].damage - 62 * 0.64) < 1e-8)
  assert.equal(p.kills, 0)
  assert.equal(game.events.filter((e) => e.type === 'blood').length, 1)
})

test('a bullet can miss between the legs and fly over a lowered skull', () => {
  const { a } = setup()
  const rig = skeleton(a)
  const probe = (y) => bodyContacts(a, new Ray(new Vector3(19, y, 3), new Vector3(0, 0, 1)), 10)
  assert.equal(probe(0.26).length, 0)
  assert.equal(probe(rig.crown.y + 0.12).length, 0)
  assert.equal(probe(rig.skull.y)[0].region, 'head')
  assert.equal(probe(rig.collar.y + 0.093)[0].region, 'chest')
  assert.equal(probe(rig.waist.y + 0.13)[0].region, 'chest')
  assert.equal(probe(rig.waist.y)[0].region, 'chest')
})

test('an intact torso stops a pistol but allows limited pass-through by a rifle', () => {
  for (const name of ['Pistol', 'Rifle']) {
    const { game, a, shoot, w } = setup(name)
    const b = game.spawn(19, 10)
    shoot()
    assert.equal(a.hp, 100 - w.damage)
    assert.equal(b.hp < 100, name === 'Rifle')
    assert.ok(b.hp > a.hp)
  }
})

test('a shell keeps multiple contact points and distributes one impulse across the joints', () => {
  const { game, a, p, shoot } = setup('Shotgun')
  skeleton(a)
  let i = 0
  game.random = () => [0.5, 0.5, 0.5, 0.85, 0.5, 0.01][i++ % 6]
  shoot()
  const hit = a.impact
  assert.equal(p.kills, 1)
  assert.equal(hit.hits.length, 9)
  assert.equal(new Set(hit.hits.map((h) => h.point.y)).size, 3)
  const expected = new Vector3(),
    actual = new Vector3()
  for (const h of hit.hits) expected.addScaledVector(h.direction, h.weight * hit.momentum)
  for (const n of a.ragdoll.nodes) actual.addScaledVector(n.v, 1 / n.inv)
  assert.ok(expected.distanceTo(actual) < 1e-7)
  assert.equal(game.events.filter((e) => e.kill).length, 1)
})

test('leg and arm wounds impair sprint and grappling without changing the other side', () => {
  const { a, game, p, shoot } = setup()
  const rig = skeleton(a)
  a.runBlend = 1
  a.rush = 4
  function fireAt(key) {
    const point = rig[key]
    game.character(p).barrel = () => ({
      origin: new Vector3(point.x, point.y, 4),
      direction: new Vector3(0, 0, 1),
    })
    shoot()
  }
  fireAt('shin1')
  assert.ok(a.limp > 0.5 && a.stumble > 0 && a.rush === 0)
  fireAt('fore-1')
  assert.ok(a.wounds['arm-1'] > 0.52 && !a.wounds.arm1)
  a.cool = a.hit = a.stumble = 0
  a.angle = a.pose.aim
  startAttack(a, p, 0.7, true)
  assert.equal(a.action.kind, 'hook')
  assert.equal(a.action.hand, 1)
})

test('movement, recent turns, grabbing and automatic fire widen the two-axis dispersion', () => {
  const { p, w, game, shoot } = setup('SMG')
  p.pose.idle = 1
  const still = spreadAngle(p, w)
  p.pose.vx = 2
  const walk = spreadAngle(p, w)
  assert.ok(Math.abs(walk / still - 2) < 1e-6)
  p.pose.vx = 4.3
  const sprint = spreadAngle(p, w)
  assert.ok(still < walk && walk < sprint)
  p.pose.vx = 0
  p.turnBlur = 1
  assert.ok(spreadAngle(p, w) > walk)
  p.grabbedBy = {}
  assert.ok(spreadAngle(p, w) > sprint)
  game.random = () => 0.85
  const first = shoot(),
    second = shoot()
  assert.ok(first.dx > 0 && first.slope > 0 && second.dx > first.dx && second.slope > first.slope)
})

test('a second round crosses a broken pane without paying the glass cost again', () => {
  const { block, a, shoot, w } = setup()
  block('glass', 5)
  shoot()
  assert.ok(a.hp > 100 - w.damage && a.hp < 100)
  const hp = a.hp
  shoot()
  assert.equal(a.hp, hp - w.damage)
})

test('a single shell can hit two targets without multiplying its impulse', () => {
  const { game, a, p, shoot, w } = setup('Shotgun')
  const b = game.spawn(19.5, 8)
  a.x = 18.5
  let i = 0
  game.random = () => [0.1, 0.5, 0.9, 0.5][i++ % 4]
  shoot()
  assert.equal(p.kills, 2)
  assert.equal(a.impact.hits.length + b.impact.hits.length, w.pellets)
  assert.equal(game.events.filter((e) => e.kill).length, 2)
})

test('six damage zones keep hand and foot hits on the same side through a half turn', () => {
  const { a } = setup()
  const rig = skeleton(a)
  const seen = new Set()
  for (const sign of [1, -1]) {
    if (sign < 0)
      for (const p of Object.values(rig)) {
        p.x = 2 * a.x - p.x
        p.z = 2 * a.z - p.z
      }
    for (const [point, zone] of [
      ['skull', 'head'],
      ['waist', 'chest'],
      ['collar', 'chest'],
      ['fingers-1', 'leftArm'],
      ['fore-1', 'leftArm'],
      ['hand1', 'rightArm'],
      ['fore1', 'rightArm'],
      ['toe-1', 'leftLeg'],
      ['shin-1', 'leftLeg'],
      ['toe1', 'rightLeg'],
      ['shin1', 'rightLeg'],
    ]) {
      const origin = rig[point].clone()
      origin.z -= 2 * sign
      const hits = bodyContacts(a, new Ray(origin, new Vector3(0, 0, sign)), 4)
      assert.equal(hits[0]?.region, zone, point)
      assert.equal(new Set(hits.map((h) => h.region)).size, hits.length)
      seen.add(hits[0].region)
    }
  }
  assert.equal(seen.size, 6)
})
