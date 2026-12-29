import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, MeshBasicMaterial, Ray, Vector3 } from 'three'
import { Game, weapons } from '../src/game.js'
import { capture, sightLine, reticle } from '../src/targeting.js'
import { dress } from '../src/people.js'
import { startPose } from '../src/motion.js'

function rangeTest() {
  const g = new Game(() => 0.5)
  const p = g.players[0]
  const a = g.spawn(19, 6, true, 0)
  a.angle = 0
  a.pose = startPose(a)
  function shoot(weapon, range, hp = 1) {
    const w = weapons[weapon]
    Object.assign(p, {
      weapon,
      ammo: 10,
      climb: 0,
      drift: 0,
      x: 19,
      z: 6 + (w.muzzle ?? 0) + range,
      angle: Math.PI,
    })
    Object.assign(a, { x: 19, z: 6, hp, dead: 0, impact: null })
    g.shoot(p, w)
    assert.ok(a.impact, weapon)
    return a.impact
  }
  return { g, a, p, shoot }
}

test('all guns impart progressively less knockback as muzzle distance increases', () => {
  const { g, a, p, shoot } = rangeTest()
  for (const [name, w] of Object.entries(weapons)) {
    if (w.melee) continue
    const inside = shoot(name, -0.32)
    assert.equal(inside.range, 0)
    let last = Infinity
    for (const range of [0, 1, 4, 10, 17]) {
      const h = shoot(name, range)
      assert.ok(Math.abs(h.range - range) < 1e-8, name)
      assert.equal(a.hp, 1 - w.damage)
      assert.ok(h.travel > 0 && h.travel < last && h.travel < 1.5, name)
      if (range === 0) assert.ok(Math.abs(h.travel - inside.travel) < 1e-8)
      last = h.travel
      for (let i = 0; i < 120; i++) g.pursue(a, [p], 1 / 120)
      assert.ok(Math.abs(6 - a.z - h.travel) < 1e-8)
    }
    assert.ok(inside.travel > 2 * last)
  }
})

test('point blank shotgun pellets produce one bounded knockback, while melee ignores range', () => {
  const { a, p, shoot } = rangeTest()
  const shotgun = shoot('Shotgun', 0, 100)
  assert.equal(p.kills, 1)
  assert.equal(a.hp, 100 - 3 * weapons.Shotgun.damage)
  assert.ok(shotgun.travel > 1.3 && shotgun.travel < 1.5)
  assert.ok(shotgun.travel > shoot('Revolver', 0).travel)
  for (const weapon of ['Bat', 'Fire axe']) {
    const near = shoot(weapon, 0.72)
    const far = shoot(weapon, 1.9)
    assert.equal(near.range, null)
    assert.equal(near.travel, far.travel)
  }
  const graze = shoot('Pistol', 0.3, 100)
  assert.ok(!graze.lethal && graze.travel > shoot('Pistol', 12, 100).travel)
})

// Exercise the real bind lengths and the path from a mouse ray through
// the weapon to a moving bone, without needing WebGL or a recorded clip.
function posedTarget(key, range = 4, weapon = 'Revolver', beforeShot = () => {}) {
  const { g, p, a } = rangeTest()
  const root = new Group()
  root.position.set(a.x, 0, a.z)
  const actor = { root, ...dress(root, new MeshBasicMaterial(), 0) }
  actor.model.position.y = 0.94
  for (const l of actor.limbs) l.arm.rotation.x = -1.12
  beforeShot(actor)
  a.rig = capture(actor)
  Object.assign(p, { weapon, ammo: 6, x: a.x, z: a.z + range })
  const target = a.rig[key]
  const camera = new Vector3(10, 17, 16)
  const focus = sightLine(new Ray(camera, target.clone().sub(camera).normalize()), [a])
  assert.ok(focus)
  const { x, y, z } = focus.point
  const d = Math.hypot(x - p.x, z - p.z)
  p.angle = Math.atan2(x - p.x, z - p.z)
  g.shoot(p, weapons[weapon], { focus, slope: (y - 1.38) / d })
  assert.ok(a.impact)
  const advance = (seconds) => {
    for (let i = 0; i < Math.round(seconds * 120); i++) g.pursue(a, [p], 1 / 120)
  }
  return { g, a, p, advance, points: a.ragdoll?.points }
}

test('aim selects skull, torso, hands and legs on both sides of the live skeleton', () => {
  for (const [key, part, limb] of [
    ['skull', 'head', 0],
    ['waist', 'chest', 0],
    ['hand-1', 'arm', -1],
    ['hand1', 'arm', 1],
    ['shin-1', 'leg', -1],
    ['shin1', 'leg', 1],
  ]) {
    const { a, g } = posedTarget(key)
    assert.equal(a.impact.part, part, key)
    assert.equal(a.impact.limb, limb, key)
    assert.ok(g.events.find((e) => e.type === 'blood').point.distanceTo(a.rig[key]) < 0.13)
  }
})

test('shooting low sweeps the leg back first and pitches the upper body forward', () => {
  const { a, points, advance } = posedTarget('shin1')
  advance(0.1)
  assert.ok(points.shin1.z < a.rig.shin1.z - 0.28)
  assert.ok(points.shin1.z < points['shin-1'].z - 0.14)
  assert.ok(points.skull.z > points.hip1.z + 0.12)
  advance(1.6)
  assert.ok(points.skull.z > points.hip1.z + 0.3)
})

test('a skull hit leads the hips backwards, with one landing and a stable rest', () => {
  const { a, points, g, advance } = posedTarget('skull')
  advance(0.1)
  assert.ok(a.rig.skull.z - points.skull.z > a.rig.hip1.z - points.hip1.z + 0.19)
  advance(1.6)
  assert.ok(points.skull.z < points.hip1.z - 0.3)
  assert.ok(a.ragdoll.landed)
  const pos = points.skull.clone()
  advance(0.6)
  assert.deepEqual(points.skull, pos)
  assert.equal(g.events.filter((e) => e.type === 'land').length, 1)
})

test('an arm hit twists that shoulder back first and leaves it underneath on the floor', () => {
  for (const s of [-1, 1]) {
    const { points, advance } = posedTarget('fore' + s)
    const low = points['arm' + s],
      high = points['arm' + -s]
    advance(0.1)
    assert.ok(low.z < high.z - 0.06)
    advance(1.6)
    assert.ok(low.y + 0.22 < high.y)
    assert.ok(points['hip' + s].y < points['hip' + -s].y)
  }
})

test('physics respects ground and wall contacts, fixed steps and the starting gesture', () => {
  const one = posedTarget('skull'),
    many = posedTarget('skull')
  const bent = posedTarget('skull', 4, 'Revolver', (actor) => {
    actor.limbs[0].arm.rotation.x = 0.1
    actor.limbs[1].fore.rotation.x = -1.53
  })
  one.a.ragdoll.advance(1.6)
  many.advance(1.6)
  bent.advance(1.6)
  assert.deepEqual(one.points, many.points)
  assert.ok(one.points['hand-1'].distanceTo(bent.points['hand-1']) > 0.1)
  const wall = posedTarget('skull')
  wall.a.impact.walls = [[16, 4, 21, 5.4]]
  wall.advance(2)
  for (const { p, radius } of wall.a.ragdoll.nodes) {
    assert.ok(p.y >= radius)
    assert.ok(p.z >= 5.4 + radius)
  }
})

test('more muzzle energy drives the struck bone further in the first tenth of a second', () => {
  const near = posedTarget('skull', 1.7),
    far = posedTarget('skull', 12)
  near.advance(0.1)
  far.advance(0.1)
  assert.ok(near.points.skull.z < far.points.skull.z - 0.12)
})

test('automatic fire moves the sight, changes the next trajectory, then recovers', () => {
  const { p, g } = rangeTest()
  p.weapon = 'SMG'
  p.ammo = 20
  const mouse = { x: 400, y: 310 }
  const first = reticle(p, mouse, 800)
  g.player(p, { fire: true }, 0.01)
  const second = reticle(p, mouse, 800)
  assert.ok(second.y < first.y - 5 && second.x !== first.x)
  g.player(p, { fire: true }, 0.095)
  const bullets = g.events.filter((e) => e.type === 'trail')
  assert.equal(bullets[0].slope, 0)
  assert.ok(bullets[1].slope > 0)
  assert.ok(reticle(p, mouse, 800).y < second.y)
  g.player(p, {}, 1)
  assert.ok(Math.abs(reticle(p, mouse, 800).y - first.y) < 0.2)
})

test('a culled enemy gets a fresh skeleton when it enters the draw range', () => {
  const root = new Group()
  const actor = { root, ...dress(root, new MeshBasicMaterial(), 0) }
  const initial = capture(actor)
  root.position.x = 4
  const visible = capture(actor, null)
  assert.equal(visible.waist.x - initial.waist.x, 4)
  assert.equal(capture(actor, visible), visible)
})
