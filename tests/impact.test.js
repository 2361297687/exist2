import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Ray, Vector3 } from 'three'
import { Game, weapons } from '../src/game.js'
import { damageScale } from '../src/modules/combat/ballistics.js'
import { capture, sightLine } from '../src/modules/combat/targeting.js'
import { reticle } from '../src/modules/weapon/firearm/recoil.js'
import { rigFor } from './rig.js'
import { startPose } from '../src/modules/player/movement/motion.js'
import { impactFrame } from '../src/modules/physics/impact.js'

function rangeTest() {
  const g = new Game(() => 0.5, { enemyHealth: 100 })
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
    if (w.melee) {
      for (let i = 0; i < 90 && p.swing; i++) g.tick(1 / 120)
      p.chain = 0
    }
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
      assert.ok(Math.abs(a.hp - (1 - w.damage * (w.pellets || 1) * damageScale(w, range))) < 1e-8)
      assert.ok(h.travel > 0 && h.travel < last && h.travel < 3.4, name)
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
  assert.equal(a.hp, 100 - 9 * weapons.Shotgun.damage)
  assert.ok(shotgun.travel > 3 && shotgun.travel < 3.4)
  assert.ok(shotgun.travel > shoot('Revolver', 0).travel)
  for (const weapon of ['Bat', 'Fire axe']) {
    const near = shoot(weapon, 0.72)
    const far = shoot(weapon, 1.9)
    assert.equal(near.range, null)
    // Impulse is independent of distance, though a downward strike
    // projects less of that impulse onto the ground plane.
    assert.equal(near.momentum, far.momentum)
    assert.ok(near.travel > 0 && far.travel > 0)
  }
  const graze = shoot('Pistol', 0.3, 100)
  assert.ok(!graze.lethal && graze.travel > shoot('Pistol', 12, 100).travel)
})

// Exercise the real bind lengths and the path from a mouse ray through
// the weapon to a moving bone, without needing WebGL or a recorded clip.
function setupTarget(range, weapon, beforeShot = () => {}) {
  const { g, p, a } = rangeTest()
  const root = new Group()
  root.position.set(a.x, 0, a.z)
  const actor = { root, ...rigFor(root, 0) }
  actor.model.position.y = 0.94
  for (const l of actor.limbs) l.arm.rotation.x = -1.12
  beforeShot(actor)
  a.rig = capture(actor)
  Object.assign(p, { weapon, ammo: 6, x: a.x, z: a.z + range })
  const advance = (seconds) => {
    for (let i = 0; i < Math.round(seconds * 120); i++) g.pursue(a, [p], 1 / 120)
  }
  return { g, a, p, advance }
}

function posedTarget(key, range = 4, weapon = 'Revolver', beforeShot) {
  const { g, a, p, advance } = setupTarget(range, weapon, beforeShot)
  // Isolate the fatal pose even for reduced-damage hand and shin hits.
  a.hp = 1
  const target = a.rig[key]
  const camera = new Vector3(10, 17, 16)
  const focus = sightLine(new Ray(camera, target.clone().sub(camera).normalize()), [a])
  assert.ok(focus)
  const { x, y, z } = focus.point
  const d = Math.hypot(x - p.x, z - p.z)
  p.angle = Math.atan2(x - p.x, z - p.z)
  g.shoot(p, weapons[weapon], { focus, slope: (y - 1.38) / d })
  assert.ok(a.impact)
  return { g, a, p, advance, points: a.ragdoll?.points }
}

test('aim selects skull, torso, hands and legs on both sides of the live skeleton', () => {
  for (const [key, part, limb] of [
    ['skull', 'head', 0],
    ['waist', 'chest', 0],
    ['collar', 'chest', 0],
    ['hand-1', 'arm', -1],
    ['hand1', 'arm', 1],
    ['shin-1', 'leg', -1],
    ['shin1', 'leg', 1],
  ]) {
    const { a, g } = posedTarget(key)
    assert.equal(a.impact.part, part, key)
    assert.equal(a.impact.limb, limb, key)
    assert.ok(g.events.find((e) => e.type === 'blood').point.distanceTo(a.rig[key]) < 0.185, key)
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
  one.a.ragdoll.advance(0.275)
  many.advance(0.275)
  assert.deepEqual(one.points, many.points)
  one.a.ragdoll.advance(1.6)
  many.advance(1.325)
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

test('a harder lethal hit moves the head further immediately and brings the body down sooner', () => {
  const near = posedTarget('skull', 1.7),
    far = posedTarget('skull', 12)
  for (const target of [near, far]) {
    target.advance(0.05)
    assert.ok(target.points.skull.z < target.a.rig.skull.z - 0.15)
    assert.ok(!target.a.ragdoll.landed)
  }
  assert.ok(near.points.skull.z < far.points.skull.z - 0.2)
  near.advance(0.05)
  far.advance(0.05)
  assert.ok(near.points.skull.z < far.points.skull.z - 0.12)
  near.advance(0.35)
  far.advance(0.35)
  assert.ok(near.a.ragdoll.landed && far.a.ragdoll.landed)
  assert.ok(near.a.ragdoll.contactTime < 0.3)
  assert.ok(near.a.ragdoll.contactTime + 0.04 < far.a.ragdoll.contactTime)
})

test('a leaning torso moves along the incoming ray within 50 ms and cannot linger on bent knees', () => {
  for (let i = 0; i < 8; i++) {
    const { g, a, p, advance } = setupTarget(4, 'Revolver', (actor) => {
      actor.body.rotation.x = 0.48
      actor.model.position.y = 0.84
      for (const l of actor.limbs) {
        l.thigh.rotation.x = -0.55
        l.shin.rotation.x = 1.1
      }
    })
    const angle = (i * Math.PI) / 4
    const ray = new Vector3(Math.sin(angle), 0, Math.cos(angle))
    Object.assign(p, { x: a.x - 4 * ray.x, z: a.z - 4 * ray.z, angle })
    g.damage(a, 140, p, angle, 0, 4, { part: 'chest', point: a.rig.sternum, slope: 0 })
    const rag = a.ragdoll
    advance(0.05)
    const displacement = new Vector3()
    for (const n of rag.nodes)
      displacement.addScaledVector(n.p.clone().sub(a.rig[n.name]), 1 / (n.inv * rag.mass))
    assert.ok(displacement.dot(ray) > 0.14, 'insufficient movement at angle ' + angle)
    assert.ok(
      Math.abs(displacement.x * ray.z - displacement.z * ray.x) < 0.02,
      'sideways drift at angle ' + angle,
    )
    advance(0.45)
    assert.ok(rag.landed, 'delayed contact at angle ' + angle)
    assert.equal(g.events.filter((e) => e.type === 'land').length, 1)
  }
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
  const actor = { root, ...rigFor(root, 0) }
  const initial = capture(actor)
  root.position.x = 4
  const visible = capture(actor, null)
  assert.equal(visible.waist.x - initial.waist.x, 4)
  assert.equal(capture(actor, visible), visible)
})

function momentum(rag) {
  return rag.nodes.reduce((sum, n) => sum.addScaledVector(n.v, 1 / n.inv), new Vector3())
}

// Start the measurement on the killing round, with no prior stagger,
// walking velocity or follow-ups to inflate the distance.
function lethalTravel(weapon, distance, slope = 0) {
  const range = weapons[weapon].muzzle + distance
  const { g, a, p, advance } = setupTarget(range, weapon)
  p.angle = Math.PI
  a.hp = 1
  g.damage(a, weapons[weapon].damage, p, p.angle, 0, range, {
    part: slope ? 'leg' : 'chest',
    point: slope ? a.rig.shin1 : a.rig.sternum,
    side: slope ? 1 : 0,
    slope,
  })
  return measureFall(g, a, advance)
}

function measureFall(g, a, advance, angle = Math.PI) {
  // Melee transfers most of its impulse across the aim line. Track progress
  // along that blow, with the original -Z axis for the gun fixtures.
  const project = (end, start) => (end.x - start.x) * Math.sin(angle) + (end.z - start.z) * Math.cos(angle)
  const start = { x: a.x, z: a.z }
  const rag = a.ragdoll
  const offset = () => rag.nodes.reduce((sum, n) => sum + project(n.p, a.rig[n.name]) / n.inv, 0) / rag.mass
  let clearance = 0,
    last = 0,
    touchdown
  for (let i = 0; i < 200 && !rag.settled; i++) {
    advance(1 / 120)
    const travel = offset()
    assert.ok(travel >= last - 1e-7, 'the centre of mass reversed')
    last = travel
    if (!rag.landed) clearance = Math.max(clearance, Math.min(...rag.nodes.map((n) => n.p.y - n.radius)))
    else touchdown ??= travel
  }
  assert.ok(rag.settled && rag.landed && !rag.sliding)
  assert.ok(Math.abs(momentum(rag).z / rag.mass) < 0.02)
  const marks = g.events.filter((e) => e.type === 'skid')
  assert.equal(marks.length, 1)
  assert.equal(marks[0].waist.z, a.z)
  return { travel: last, slide: last - touchdown, hips: project(a, start), clearance }
}

test('an isolated fatal bullet carries the whole body past touchdown with range-dependent travel', () => {
  const [near, mid, far] = [0, 4, 10].map((distance) => lethalTravel('SMG', distance))
  assert.ok(near.hips > 0.8 && near.slide > 0.2)
  assert.ok(near.travel > mid.travel + 0.3 && mid.travel > far.travel + 0.2)
  assert.ok(near.slide > mid.slide && mid.slide > far.slide)
  assert.ok(far.travel > 0.2 && far.hips > 0.05)
})

test('a hard upper-body hit can lift both feet while a downward leg hit keeps the slide low', () => {
  const high = lethalTravel('Shotgun', 0)
  const low = lethalTravel('Shotgun', 0, -1)
  const far = lethalTravel('Shotgun', 10)
  assert.ok(high.clearance > 0.15 && low.clearance < 0.12 && far.clearance < 0.12)
  assert.ok(high.travel > low.travel && low.travel > far.travel)
  assert.ok(high.slide > 1 && low.slide > 0.55)
})

test('a body driven into a wall keeps sliding along it and stops without penetrating', () => {
  const { g, a, p, advance } = setupTarget(1.3, 'Shotgun')
  g.blocks = [[20.5, -8, 21, 22]]
  p.angle = Math.PI * 0.75
  g.damage(a, 140, p, p.angle, 0, 1.3, { part: 'chest', point: a.rig.sternum, slope: 0 })
  const rag = a.ragdoll
  let first
  for (let i = 0; i < 200 && !rag.settled; i++) {
    advance(1 / 120)
    for (const n of rag.nodes) {
      const gap = 20.5 - n.radius - n.p.x
      assert.ok(gap >= -1e-8)
      if (gap < 1e-5) first ??= a.z
    }
  }
  assert.ok(rag.settled && first - a.z > 0.65)
  assert.ok(a.x > 19.5 && a.x < 20.5)
  assert.equal(g.events.filter((e) => e.type === 'land').length, 1)
})

function burst(range, rounds) {
  const { g, a, p, advance } = setupTarget(range, 'SMG')
  p.angle = Math.PI
  a.hp = rounds === 1 ? 1 : 100
  const start = Object.fromEntries(Object.entries(a.rig).map(([key, v]) => [key, v.z]))
  for (let i = 0; i < rounds; i++) {
    if (i) advance(11 / 120)
    g.shoot(p, weapons.SMG, { slope: 0 })
  }
  const rag = a.ragdoll
  assert.equal(g.events.filter((e) => e.type === 'blood').length, rounds)
  advance(1.7)
  assert.equal(p.kills, 1)
  assert.equal(g.events.filter((e) => e.type === 'land').length, range < 10 ? 1 : 0)
  return rag.nodes.reduce((sum, n) => sum + (start[n.name] - n.p.z) / n.inv, 0) / rag.mass
}

test('single kills and bursts move the whole body further up close, including hits during the fall', () => {
  const near = [1, 3, 5].map((rounds) => burst(0.8, rounds))
  const far = [1, 3, 5].map((rounds) => burst(11, rounds))
  assert.ok(near[0] > 0.6)
  for (let i = 0; i < 3; i++) {
    assert.ok(far[i] > 0 && near[i] > far[i] * 1.8)
    if (i) {
      assert.ok(near[i] > near[i - 1] + 0.5)
      assert.ok(far[i] > far[i - 1] + 0.1)
    }
  }
})

test('stagger carries the displaced pose and residual velocity into the lethal hit', () => {
  const { g, a, p, advance } = setupTarget(0.8, 'SMG')
  p.angle = Math.PI
  const fire = () => g.shoot(p, weapons.SMG, { slope: 0 })
  const z = a.rig.waist.z
  fire()
  advance(11 / 120)
  const first = impactFrame(a.impact).pose
  assert.ok(first.lean < 0 && a.impact.pushZ < 0)
  assert.ok(Math.abs(z - a.rig.waist.z - (6 - a.z)) < 1e-9)
  fire()
  assert.deepEqual(impactFrame(a.impact).pose, first)
  advance(11 / 120)
  const speed = a.impact.pushZ
  const hip = a.rig.hip1.clone()
  fire()
  assert.ok(speed < -1)
  assert.deepEqual(hip, a.ragdoll.points.hip1)
  assert.ok(
    Math.abs(momentum(a.ragdoll).z / a.ragdoll.mass - speed + a.impact.momentum / a.ragdoll.mass) < 1e-8,
  )
  advance(0.1)
  assert.ok(a.ragdoll.points.hip1.z < hip.z - 0.2)
})

test('a lateral follow-up adds only its own impulse without resetting the fall or scoring twice', () => {
  const { g, a, p, advance } = posedTarget('skull', 2)
  advance(0.125)
  const { ragdoll: rag, dead, hp, impact } = a
  const before = momentum(rag)
  const target = rag.targets.collar
  Object.assign(p, { x: target.x - 2, z: target.z, angle: Math.PI / 2 })
  g.shoot(p, weapons.Revolver, { slope: 0 })
  const change = momentum(rag).sub(before)
  assert.ok(change.x > 100 && Math.hypot(change.y, change.z) < 1e-8)
  assert.equal(a.ragdoll, rag)
  assert.equal(a.impact, impact)
  assert.equal(a.dead, dead)
  assert.equal(a.hp, hp)
  assert.equal(p.kills, 1)
  assert.equal(g.events.at(-1).followup, true)
})

test('only the moving skeleton intercepts follow-ups and the settled body stops taking hits', () => {
  const { g, a, p, advance } = posedTarget('collar', 1.4)
  advance(0.38)
  const rag = a.ragdoll
  assert.ok(rag.falling && rag.targets.skull.distanceTo(a.rig.skull) > 0.6)
  const before = momentum(rag)
  p.angle = Math.PI
  g.shoot(p, weapons.Revolver, { slope: 0 })
  assert.deepEqual(momentum(rag), before)
  const aim = () => {
    const target = rag.targets.collar
    const cam = new Vector3(10, 17, 16)
    const focus = sightLine(new Ray(cam, target.clone().sub(cam).normalize()), [a])
    p.angle = Math.atan2(target.x - p.x, target.z - p.z)
    g.shoot(p, weapons.Revolver, {
      focus,
      slope: (target.y - 1.38) / Math.hypot(target.x - p.x, target.z - p.z),
    })
    return focus
  }
  assert.equal(aim()?.a, a)
  assert.ok(momentum(rag).z < before.z - 50)
  advance(2)
  assert.ok(!rag.falling)
  const after = momentum(rag)
  assert.equal(aim(), undefined)
  assert.deepEqual(momentum(rag), after)
  assert.equal(g.events.filter((e) => e.followup).length, 1)
  assert.equal(p.kills, 1)
})

test('one shotgun discharge shares its impulse among all pellets', () => {
  const { g, a, p } = setupTarget(0.9, 'Shotgun')
  p.angle = Math.PI
  g.shoot(p, weapons.Shotgun, { slope: 0 })
  assert.equal(p.kills, 1)
  assert.equal(g.events.filter((e) => e.type === 'blood').length, 1)
  assert.equal(g.events.filter((e) => e.type === 'trail').length, weapons.Shotgun.pellets)
  assert.ok(Math.abs(momentum(a.ragdoll).length() - a.impact.momentum) < 1e-8)
  assert.ok(a.impact.momentum / a.ragdoll.mass < 4.2)
})

test('a stagger integrates consistently across frame rates and loses only velocity into a wall', () => {
  function stagger(steps, wall) {
    const { g, a, p } = rangeTest()
    if (wall) g.blocks = [[19.33, 4, 20, 8]]
    const angle = Math.PI * 0.75
    Object.assign(p, { weapon: 'SMG', angle })
    g.damage(a, weapons.SMG.damage, p, angle, 0, 0.8)
    for (let i = 0; i < steps; i++) g.pursue(a, [p], 0.1 / steps)
    assert.ok(!g.solid(a.x, a.z))
    return a
  }
  const slow = stagger(3, false)
  const fast = stagger(15, false)
  const wall = stagger(15, true)
  assert.ok(Math.hypot(slow.x - fast.x, slow.z - fast.z) < 1e-8)
  assert.ok(wall.x < fast.x && Math.abs(wall.z - fast.z) < 1e-8)
  assert.equal(wall.impact.pushX, 0)
  assert.ok(wall.impact.pushZ < 0)
})

test('a steep leg shot changes whole-body momentum along the actual 3D shot ray', () => {
  const { a } = posedTarget('shin1', 0.9)
  const hit = a.impact
  assert.equal(hit.part, 'leg')
  const axis = new Vector3(Math.sin(hit.angle), hit.slope, Math.cos(hit.angle)).normalize()
  assert.ok(axis.y < -0.5)
  assert.ok(momentum(a.ragdoll).distanceTo(axis.multiplyScalar(hit.momentum)) < 1e-8)
})

test('falling limbs remain within reach without a second launch after ground contact', () => {
  for (const key of ['skull', 'shin-1', 'hand1', 'waist']) {
    const { a, advance } = posedTarget(key, 1.4, 'Shotgun', (actor) => {
      actor.limbs[0].arm.rotation.set(-2.5, 0.2, -0.34)
      actor.limbs[1].arm.rotation.set(-1.3, 0.55, 0.26)
    })
    const rag = a.ragdoll
    for (let f = 0; f < 192; f++) {
      advance(1 / 120)
      if (f < 12) continue
      assert.ok(rag.points.foot1.distanceTo(rag.points['foot-1']) < 0.73)
      for (const { hip, knee, ankle, shoulder, elbow, wrist } of rag.limbs) {
        assert.ok(hip.p.distanceTo(ankle.p) > 0.49)
        assert.ok(shoulder.p.distanceTo(wrist.p) > 0.286)
        assert.ok(Math.abs(knee.p.distanceTo(ankle.p) - 0.43) < 0.03)
        assert.ok(Math.abs(elbow.p.distanceTo(wrist.p) - 0.324) < 0.035)
      }
      if (rag.landed && rag.ticks > rag.contactTick + 15) {
        for (const n of rag.nodes) assert.ok(n.prev.distanceTo(n.p) < 0.065)
      }
    }
    assert.ok(rag.landed)
  }
})

// With firmer damping, only the more tightly folded arm still props
// up the body at the first sleep check. Exercise both sides of that check.
for (const folded of [false, true])
  test('a raised elbow settles with one landing, folded=' + folded, () => {
    const { a, advance, g, p } = setupTarget(4, 'Revolver', (actor) => {
      actor.body.rotation.x = 0.33
      for (const l of actor.limbs) {
        l.arm.rotation.set(folded ? -2.45 : -2.2, 0.2 * l.s, 0.3 * l.s)
        l.fore.rotation.x = folded ? -1.25 : -0.8
      }
    })
    // Apply the original full impulse at the elbow to isolate the sleep
    // threshold from the new energy carried away by a penetrating bullet.
    const point = a.rig.fore1
    p.angle = Math.atan2(point.x - p.x, point.z - p.z)
    const depth = Math.hypot(point.x - p.x, point.z - p.z)
    const offset = (a.x - p.x) * Math.cos(p.angle) - (a.z - p.z) * Math.sin(p.angle)
    g.damage(a, 140, p, p.angle, offset, depth, {
      point,
      part: 'arm',
      side: 1,
      slope: (point.y - 1.38) / depth,
    })
    const rag = a.ragdoll
    advance(0.35)
    assert.ok(rag.landed)
    // Reach the earliest sleep check in solver ticks, independent of how
    // quickly this pose passed through the airborne part of its fall.
    while (rag.ticks < 192 && a.dead < 1.2) advance(1 / 120)
    assert.ok(rag.ticks >= 192)
    assert.equal(rag.settled, !folded)
    assert.equal(
      rag.nodes.some((n) => n.p.distanceTo(n.prev) > 0.006),
      folded,
    )
    advance(0.3)
    assert.equal(rag.ticks > 192, folded)
    assert.ok(rag.landed && rag.settled)
    assert.equal(g.events.filter((e) => e.type === 'land').length, 1)
    const ticks = rag.ticks
    advance(1)
    assert.equal(rag.ticks, ticks)
  })

test('a distant killing shot moves an approaching target throughout its fall, even from a crouch', () => {
  for (const gun of ['SMG', 'Revolver']) {
    for (const [part, key] of [
      ['head', 'skull'],
      ['chest', 'sternum'],
      ['arm', 'fore1'],
      ['leg', 'shin1'],
      ['chest', 'waist'],
    ]) {
      const { g, a, p, advance } = setupTarget(18, gun, (actor) => {
        actor.model.position.y = 0.72
        actor.body.rotation.x = 0.64
        for (const l of actor.limbs) {
          l.thigh.rotation.x = -0.84
          l.shin.rotation.x = 1.41
          l.arm.rotation.x = -1.91
        }
      })
      a.pose.vz = 1.1
      const point = a.rig[key]
      p.angle = Math.PI
      g.damage(a, 150, p, p.angle, 0, 18, { part, side: 1, point, slope: (point.y - 1.38) / 18 })
      const rag = a.ragdoll
      const travel = () => rag.nodes.reduce((sum, n) => sum + (a.rig[n.name].z - n.p.z) / n.inv, 0) / rag.mass
      let last = 0
      while (!rag.landed && a.dead < 0.5) {
        advance(0.05)
        const now = travel()
        assert.ok(now - last > 0.023, gun + ' ' + part + ' stalled at ' + a.dead)
        last = now
      }
      assert.ok(rag.contactTime < 0.43, gun + ' ' + part + ' delayed landing ' + rag.contactTime)
      advance(1.6)
      assert.ok(rag.settled && travel() > 0.35 && travel() < 1.1)
      assert.ok(travel() > last + 0.01)
    }
  }
})

test('abdominal hits drive the hips back while the chest folds forward', () => {
  const belly = posedTarget('waist', 18)
  const chest = posedTarget('collar', 18)
  function pitch({ a, advance }) {
    const { collar, waist } = a.ragdoll.targets
    const start = collar.z - waist.z
    advance(0.075)
    return collar.z - waist.z - start
  }
  assert.equal(belly.a.impact.part, 'chest')
  assert.equal(chest.a.impact.part, 'chest')
  assert.ok(pitch(belly) > 0.08)
  assert.ok(pitch(chest) < -0.08)
})

test('the running stride carries sideways through a distant head hit without cancelling recoil', () => {
  const { g, p, a, advance } = setupTarget(22, 'SMG')
  a.pose.vx = 2
  a.pose.vz = 3
  p.angle = Math.PI
  g.damage(a, 100, p, p.angle, 0, 22, { part: 'head', point: a.rig.skull, slope: 0 })
  const rag = a.ragdoll
  const v = momentum(rag).divideScalar(rag.mass)
  assert.ok(v.x > 0.5 && v.z < -0.6)
  const foot = rag.nodes.find((n) => n.name === 'foot1')
  const skull = rag.nodes.find((n) => n.name === 'skull')
  assert.ok(foot.v.z > 0 && skull.v.z < v.z)
  advance(0.1)
  assert.ok(rag.targets.waist.x > a.rig.waist.x + 0.03)
  assert.ok(rag.targets.skull.z < a.rig.skull.z - 0.15)
})

function shotgunPattern(distance, hits) {
  const { g, a, p, advance } = setupTarget(distance, 'Shotgun')
  const w = weapons.Shotgun
  p.angle = Math.PI
  // Use the actual pellet rays and grouping. Centre the requested pellets
  // on the chest and put the rest at the edge of the spread.
  function fire(count) {
    let samples = 0
    g.random = () => (samples++ < count * 2 ? 0.5 : 0.999)
    g.shoot(p, w, { slope: 0 })
  }
  // Leave one pellet's worth of health for a clean comparison of the
  // final impulse, independent of damage falloff and the preceding stagger.
  a.hp = 1
  const start = a.z
  fire(hits)
  assert.equal(p.kills, 1)
  assert.equal(a.impact.hits.length, hits)
  assert.ok(Math.abs(a.hp - (1 - hits * w.damage * damageScale(w, a.impact.range))) < 1e-8)
  assert.equal(g.events.filter((e) => e.kill).length, 1)
  const rag = a.ragdoll
  const travel = () => rag.nodes.reduce((sum, n) => sum + (a.rig[n.name].z - n.p.z) / n.inv, 0) / rag.mass
  advance(0.1)
  assert.ok(travel() > 0.09)
  let last = travel()
  while (!rag.landed && a.dead < 0.5) {
    advance(1 / 120)
    assert.ok(travel() > last)
    last = travel()
  }
  assert.ok(rag.contactTime < 0.42)
  advance(1.6)
  assert.ok(rag.settled && travel() > last + 0.045)
  assert.ok(start - a.z > 0.12)
  return travel()
}

test('one lethal pellet carries an approaching body through touchdown at long range', () => {
  const near = shotgunPattern(8, 1)
  const far = shotgunPattern(18, 1)
  assert.ok(near > far && far > 0.4)
})

test('a partial lethal pattern pushes less than a full shell at the same range', () => {
  const partial = shotgunPattern(12, 3)
  const full = shotgunPattern(12, 9)
  assert.ok(partial > 0.55 && full > partial)
})

test('every firearm moves a distant victim through landing after the actual killing round', () => {
  for (const [name, w] of Object.entries(weapons)) {
    if (w.melee) continue
    const { g, a, p, advance } = setupTarget(22, name)
    p.angle = Math.PI
    a.pose.vz = 1
    const shots = Math.ceil(a.hp / (w.damage * (w.pellets ?? 1) * damageScale(w, 22 - w.muzzle)))
    for (let i = 0; i < shots; i++) {
      if (i) advance(Math.ceil(w.delay * 120) / 120)
      g.shoot(p, w, { slope: 0 })
    }
    assert.equal(p.kills, 1, name)
    const fall = measureFall(g, a, advance)
    assert.ok(fall.travel > 0.35 && fall.slide > 0.04, name)
    assert.ok(a.ragdoll.contactTime < 0.42, name)
  }
})

test('melee strikes carry the weight of a lunging attacker past landing without a launch', () => {
  const travel = []
  for (const name of ['Bat', 'Fire axe']) {
    const { g, a, p, advance } = setupTarget(1.8, name, (actor) => {
      actor.model.position.y = 0.72
      actor.body.rotation.x = 0.64
      for (const limb of actor.limbs) {
        limb.thigh.rotation.x = -0.84
        limb.shin.rotation.x = 1.41
      }
    })
    p.angle = Math.PI
    a.pose.vz = 3.9
    g.shoot(p, weapons[name])
    for (let i = 0; i < 80 && !a.impact; i++) g.tick(1 / 120)
    assert.equal(p.kills, 1)
    const fall = measureFall(g, a, advance, a.impact.angle)
    assert.ok(fall.hips > 0.35 && fall.slide > 0.1, name)
    assert.ok(fall.clearance < 0.1 && a.ragdoll.contactTime < 0.41, name)
    travel.push(fall.travel)
  }
  assert.ok(travel[1] > travel[0])
})

test('a crouched side fall slides on the loaded arm without locking the shoulder upright', () => {
  for (const name of ['SMG', 'Pistol', 'Rifle', 'LMG']) {
    const { g, a, p, advance } = setupTarget(6, name, (actor) => {
      actor.model.position.y = 0.68
      actor.body.rotation.x = 0.55
      for (const limb of actor.limbs) {
        limb.thigh.rotation.x = -0.9
        limb.shin.rotation.x = 1.4
        limb.arm.rotation.set(-1.85, 0.35 * limb.s, 0.25 * limb.s)
        limb.fore.rotation.x = -0.95
      }
    })
    p.angle = Math.PI
    a.pose.vz = 1
    a.hp = 1
    g.damage(a, weapons[name].damage, p, p.angle, 0, 6, { part: 'arm', side: 1, point: a.rig.fore1 })
    const fall = measureFall(g, a, advance)
    const rag = a.ragdoll
    assert.ok(rag.contactTime < 0.41 && fall.slide > 0.08, name)
    assert.ok(rag.dampingTick >= rag.contactTick && rag.targets.collar.y < 0.4, name)
    assert.equal(g.events.filter((e) => e.type === 'land').length, 1)
  }
})

test('a lethal round overcomes forward speed left by a charging leg stumble', () => {
  for (const [name, range] of [
    ['Pistol', 6],
    ['Rifle', 10],
    ['SMG', 6],
  ]) {
    const w = weapons[name]
    const { g, a, p, advance } = setupTarget(range + w.muzzle, name)
    a.runBlend = 1
    a.pose.vz = 4
    p.angle = Math.PI
    const damage = w.damage * 0.5
    a.hp = damage + 10
    g.damage(a, damage, p, p.angle, 0, range + w.muzzle, {
      part: 'leg',
      side: 1,
      point: a.rig.shin1.clone(),
      range,
      hits: [{ part: 'leg', side: 1, damage }],
    })
    advance(w.delay)
    assert.ok(a.stumble > 0 && a.impact.pushZ > 0, name)
    g.shoot(p, w, { slope: 0 })
    assert.equal(a.impact.part, 'chest')
    assert.ok(momentum(a.ragdoll).z / a.ragdoll.mass < -0.9, name)
    const fall = measureFall(g, a, advance)
    assert.ok(fall.travel > 0.5 && fall.slide > 0.08, name)
  }
})

test('distant pistol and rifle hits visibly displace the hips of an approaching target', () => {
  for (const name of ['Pistol', 'Rifle']) {
    const { g, a, p, advance } = setupTarget(18 + weapons[name].muzzle, name)
    p.angle = Math.PI
    a.pose.vz = 4
    a.hp = 10
    g.shoot(p, weapons[name], { slope: 0 })
    const fall = measureFall(g, a, advance)
    assert.ok(fall.hips > 0.2 && fall.travel > 0.6 && fall.slide > 0.12, name)
  }
})

test('delayed shotgun hit retains force and pellet share after the attacker equips a bat', () => {
  function run(swap) {
    const g = new Game(() => 0.5, { enemyHealth: 1 })
    const p = g.players[0]
    Object.assign(p, { weapon: 'Shotgun', x: 19, z: 4, angle: 0 })
    const victim = g.spawn(19, 8, true, 0, 0, 0)
    let pending
    g.playerSystem.damage = (...hit) => {
      pending = hit
    }
    const shot = g.shoot(p, weapons.Shotgun)
    assert.equal(pending[8], shot)
    if (swap) {
      g.character(p).equip('Bat')
      p.angle = Math.PI
    }
    g.damage(...pending)
    assert.ok(victim.impact.lethal)
    const { power, angle, travel, range } = victim.impact
    return { power, angle, travel, range }
  }
  assert.deepEqual(run(true), run(false))
})
