import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { actorFor } from './rig.js'

import { Game, weapons } from '../src/game.js'
import { meleeFrame, tools } from '../src/characters/combat/melee.js'
import { sawFrame } from '../src/characters/combat/chainsaw.js'
import { startPose } from '../src/characters/movement/motion.js'

const dt = 1 / 120
function fixture(weapon = 'Bat') {
  const game = new Game(() => 0.5, { enemyHealth: 100 })
  const p = game.players[0]
  Object.assign(p, { x: 19, z: 6, angle: 0, weapon, ammo: Infinity })
  p.pose = startPose(p)
  const tick = (frames = 1, input = {}) => {
    for (let i = 0; i < frames; i++) game.tick(dt, [input])
  }
  return { game, p, tick }
}

test('a forward start, sudden reversal and release have distinct acceleration and braking phases', () => {
  for (const run of [false, true]) {
    const { tick, p } = fixture()
    const speed = run ? 5.45 : 1.8
    tick(1, { dz: 1, run })
    assert.ok(p.drive.z > 0 && p.drive.z < speed * 0.2)
    assert.ok(Math.abs(p.drive.z / dt - (run ? 43 : 15)) < 1e-6)
    tick(16, { dz: 1, run })
    assert.equal(p.drive.z, speed)
    tick(1, { dz: -1, run })
    assert.ok(p.drive.z > 0 && Math.abs((speed - p.drive.z) / dt - (run ? 55 : 21)) < 1e-6)
    tick(30, { dz: -1, run })
    assert.equal(p.drive.z, -speed)
    const z = p.z
    tick(14)
    assert.equal(p.drive.z, 0)
    assert.ok(p.z < z && p.z > z - 0.29)
    const phase = p.pose.phase
    tick(30, { angle: 2.8 })
    assert.equal(p.pose.phase, phase)
    assert.equal(p.pose.hips, p.pose.aim)
    assert.equal(p.pose.moving, false)
  }
})

test('the rendered handle follows the same authored samples as the collision sweep', () => {
  for (const name of Object.keys(tools)) {
    const { p, tick } = fixture(name)
    const actor = actorFor(p)
    for (let i = 0; i < 180; i++) {
      tick(1, { pressed: i === 0 || i === 46 })
      actor.update(p, i * dt)
      const { tip, base } = meleeFrame(p)
      assert.ok(base.distanceTo(actor.grip.getWorldPosition(new Vector3())) < 1e-5)
      assert.ok(tip.distanceTo(actor.grip.localToWorld(new Vector3(0, 0.91 * tools[name].scale, 0))) < 1e-5)
    }
  }
})
test('damage waits for contact, local hit stop freezes only the swing, one target takes one blow', () => {
  for (const weapon of Object.keys(tools)) {
    const { game, p, tick } = fixture(weapon)
    const target = game.spawn(19, 8)
    target.hp = 400
    tick(1, { pressed: true })
    tick(12)
    assert.equal(target.hp, 400)
    for (let i = 0; i < 60 && !target.impact; i++) tick()
    assert.equal(target.hp, 400 - weapons[weapon].damage)
    const time = p.swing.time
    assert.ok(p.swing.pause > 0)
    const world = game.elapsed
    tick(2)
    assert.equal(p.swing.time, time)
    assert.ok(game.elapsed > world)
    tick(96)
    assert.equal(p.swing, null)
    assert.equal(game.events.filter((e) => e.type === 'blood').length, 1)
    assert.equal(game.events.filter((e) => e.kind === 'body').length, 1)
  }
})

test('bat sweep hits sequential targets, misses behind the player and does not home in after windup', () => {
  const { game, p, tick } = fixture()
  const right = game.spawn(18.15, 7.21),
    left = game.spawn(19.85, 7.21),
    behind = game.spawn(19, 4.9)
  tick(1, { pressed: true })
  tick(16)
  for (let i = 0; i < 28 && !right.impact; i++) tick(1, { angle: Math.PI })
  assert.ok(right.impact && !left.impact)
  assert.equal(p.swing.heading, 0)
  tick(65, { angle: Math.PI })
  assert.ok(left.impact && !behind.impact)
  assert.equal(p.kills, 2)
})

test('a wall stops the arc and rebounds, a whiff follows through with no contact effect', () => {
  for (const weapon of Object.keys(tools)) {
    const { game, p, tick } = fixture(weapon)
    const target = game.spawn(19, 7.55)
    game.blocks = [[16, 6.78, 22, 6.94]]
    tick(1, { pressed: true })
    for (let i = 0; i < 66 && !p.swing?.wall; i++) tick()
    assert.ok(p.swing.wall)
    const tip = meleeFrame(p).tip
    tick(15)
    assert.ok(meleeFrame(p).tip.distanceTo(tip) > 0.05)
    tick(40)
    assert.equal(p.swing, null)
    assert.equal(target.hp, 100)
    assert.equal(game.events.filter((e) => e.kind === 'wall').length, 1)
    game.blocks = []
    game.events = []
    tick(1, { pressed: true })
    target.z += 2
    tick(90)
    assert.equal(target.hp, 100)
    assert.ok(game.events.every((e) => e.type !== 'clash'))
  }
})

test('bat and axe alternate two sweeps with impacts matching their respective planes', () => {
  for (const weapon of Object.keys(tools)) {
    const { game, p, tick } = fixture(weapon)
    const a = game.spawn(19, 7.55)
    a.hp = 2000
    const sequence = [],
      impacts = []
    for (let i = 0; i < 350 && impacts.length < 4; i++) {
      tick(1, { pressed: true })
      if (p.swing.kind !== sequence.at(-1)) sequence.push(p.swing.kind)
      if (a.impact && a.impact !== impacts.at(-1)) impacts.push(a.impact)
      const t = p.swing.time / p.swing.duration
      if (weapon === 'Fire axe' && t > 0.34 && t < 0.57) {
        const { base, tip } = meleeFrame(p)
        assert.ok(Math.abs(tip.y - base.y) < 0.04)
        assert.ok(tip.y > 1.1 && tip.y < 1.32)
      }
    }
    assert.deepEqual(sequence, ['sweep', 'backhand', 'sweep', 'backhand'])
    assert.equal(impacts.length, 4)
    for (const [i, hit] of impacts.entries()) {
      assert.ok(hit.angle * (i % 2 ? -1 : 1) > 0.45)
      if (weapon === 'Bat') {
        const slope = hit.slope * (i % 2 ? 1 : -1)
        assert.ok(slope > 0.02 && slope < 0.55)
      } else assert.ok(Math.abs(hit.slope) < 0.08)
    }
  }
})

test('the bat accelerates through contact, then pauses at the end of each stroke', () => {
  const { p, tick } = fixture()
  for (const reverse of [false, true]) {
    tick(1, { pressed: true })
    const samples = []
    for (let i = 0; i <= 100; i++) {
      p.swing.time = (p.swing.duration * i) / 100
      samples.push(meleeFrame(p).tip)
    }
    const peak = Math.max(...samples.slice(1).map((tip, i) => tip.distanceTo(samples[i])))
    assert.ok(peak > samples[1].distanceTo(samples[0]) * 4)
    assert.ok(samples[93].distanceTo(samples[100]) < 0.06)
    assert.ok((samples[100].x - samples[0].x) * (reverse ? -1 : 1) > 1.8)
    tick(1)
  }
})
test('a fast forehand connects once at close and full reach at different render rates', () => {
  for (const range of [0.78, 1.45, 2]) {
    let baseline
    for (const hz of [30, 60, 90, 144]) {
      const { p, game } = fixture()
      const a = game.spawn(p.x, p.z + range)
      a.hp = 500
      for (let i = 0; i < hz; i++) game.tick(1 / hz, [{ pressed: i === 0 }])
      assert.equal(a.hp, 500 - weapons.Bat.damage)
      assert.equal(game.events.filter((event) => event.kind === 'body').length, 1)
      assert.ok(a.impact.slope < 0)
      baseline ??= a.impact.angle
      assert.ok(Math.abs(a.impact.angle - baseline) < 0.05)
    }
  }
})

test('GLB bat swing keeps the handle between both fists in both directions', () => {
  const { p, tick } = fixture()
  const actor = actorFor(p)
  for (const reverse of [false, true]) {
    p.reverse = reverse
    p.chain = reverse ? 0.5 : 0
    tick(1, { pressed: true })
    for (let i = 0; i < 100; i++) {
      actor.update(p, i * dt)
      for (const l of actor.limbs) {
        const fist = actor.grip.worldToLocal(l.knuckles.getWorldPosition(new Vector3()))
        assert.ok(Math.hypot(fist.x, fist.z) < 0.055)
        assert.ok(l.fore.rotation.x < 0 && l.fore.rotation.x > -2.56)
      }
      tick(1)
    }
  }
})
test('bat uses its authored carry and preserves the walking lower body', () => {
  const { p, tick } = fixture()
  const actor = actorFor(p)
  actor.update(p, 0)
  assert.equal(actor.motion, 'BatSwing')
  const guard = actor.grip.quaternion.clone()
  tick(45, { dz: 1 })
  actor.update(p, 45 * dt)
  assert.equal(actor.motion, 'Walk')
  assert.equal(actor.equipmentMotion, 'BatSwing')
  assert.ok(guard.angleTo(actor.grip.quaternion) < 0.001)
})

test('a large mouse turn eases in after the bat passes the target and finishes before the next swing', () => {
  const { p, tick } = fixture()
  tick(1, { pressed: true })
  tick(57)
  const input = { angle: Math.PI }
  tick(1, input)
  assert.ok(Math.abs(p.swing.heading) < 0.005)
  tick(28, input)
  assert.ok(Math.abs(p.swing.heading - Math.PI) < 0.01)
})

test('rapidly buffered swings meet at the same handle position across refresh rates', () => {
  for (const hz of [30, 60, 144]) {
    const { p, game } = fixture()
    let last = meleeFrame(p),
      kind,
      changes = 0
    for (let i = 0; i < 3 * hz; i++) {
      game.tick(1 / hz, [{ pressed: true }])
      const frame = meleeFrame(p)
      if (kind && kind !== p.swing.kind) {
        assert.ok(frame.tip.distanceTo(last.tip) < 0.09)
        changes++
      }
      kind = p.swing.kind
      last = frame
    }
    assert.ok(changes >= 3)
  }
})
test('buffering a bat return while moving keeps the same recovery as a single swing', () => {
  const single = fixture(),
    combo = fixture()
  for (let i = 0; i < 88; i++) {
    const input = { angle: 0.6, dx: 1, run: true, pressed: i === 0 }
    single.tick(1, input)
    combo.tick(1, { ...input, pressed: i === 0 || i === 12 || i === 45 || i === 74 })
    assert.deepEqual(meleeFrame(combo.p), meleeFrame(single.p))
    assert.equal(combo.p.x, single.p.x)
  }
  assert.ok(combo.p.pose.sprint > 0.8)
  assert.equal(combo.p.swing.queued, true)
  assert.ok(!single.p.swing.queued)
  combo.tick(2)
  single.tick(2)
  assert.equal(combo.p.swing.kind, 'backhand')
  assert.equal(single.p.swing, null)
  combo.tick(100)
  assert.equal(combo.game.events.filter((e) => e.type === 'shot').length, 2)
})

test('a quick double click buffers just one return stroke after the body comes upright', () => {
  const { game, p, tick } = fixture()
  tick(1, { pressed: true })
  tick(9)
  tick(1, { pressed: true })
  tick(75)
  assert.equal(p.swing.kind, 'sweep')
  assert.ok(meleeFrame(p).tip.x > p.x + 1)
  tick(5)
  assert.equal(p.swing.kind, 'backhand')
  tick(130)
  assert.equal(p.swing, null)
  assert.equal(game.events.filter((e) => e.type === 'shot').length, 2)
})

test('picking up a bat and waiting after one swing both put the barrel high on the right', () => {
  const { p, game, tick } = fixture()
  Object.assign(p, { weapon: null, x: 4.16, z: 2.4, reverse: true })
  game.use(p)
  assert.equal(p.weapon, 'Bat')
  for (let i = 0; i < 36; i++) {
    tick()
    const f = meleeFrame(p)
    assert.ok(f.tip.x < p.x - 0.56 && f.tip.y > f.base.y + 0.68)
  }
  Object.assign(p, { x: 19, z: 6 })
  p.pose = startPose(p)
  tick(1, { pressed: true })
  tick(95, { fire: true })
  assert.equal(p.swing, null)
  assert.ok(meleeFrame(p).tip.x > p.x + 0.95)
  const target = game.spawn(19, 7.08)
  let maxReach = 0,
    crossed = false
  for (let i = 0; i < 72; i++) {
    tick(1, { fire: true })
    const f = meleeFrame(p)
    if (Math.abs(f.tip.x - p.x) < 0.15) {
      crossed = true
      assert.ok(f.tip.y > f.base.y)
    }
    maxReach = Math.max(maxReach, f.tip.z - p.z)
  }
  assert.ok(crossed && maxReach < 1.9)
  assert.equal(target.hp, 100)
  assert.equal(game.events.filter((e) => e.type === 'shot').length, 1)
  assert.equal(p.reverse, false)
  assert.ok(meleeFrame(p).tip.x < p.x - 0.6 && meleeFrame(p).tip.y > 2)
  tick(1, { pressed: true })
  assert.equal(p.swing.kind, 'sweep')
})

test('a click on the left chains a backhand, while a click during the lift continues to the right', () => {
  for (const [delay, kind] of [
    [0.82, 'backhand'],
    [1.04, 'sweep'],
    [1.13, 'sweep'],
    [1.4, 'sweep'],
  ]) {
    const { p, tick, game } = fixture()
    tick(1, { pressed: true })
    tick(Math.round(delay / dt) - 1)
    let last = meleeFrame(p)
    for (let i = 0; i < 13; i++) {
      tick(1, { pressed: i === 0 })
      const f = meleeFrame(p)
      assert.equal(p.swing.kind, kind)
      assert.ok(f.tip.distanceTo(last.tip) < 0.17)
      last = f
    }
    tick(182)
    assert.equal(game.events.filter((e) => e.type === 'shot').length, 2)
    assert.equal(p.swing, null)
    assert.ok(meleeFrame(p).tip.x < p.x - 0.6)
  }
})

test('an axe keeps its finishing side even after a long pause', () => {
  const { p, tick } = fixture('Fire axe')
  tick(1, { pressed: true })
  for (let i = 0; i < 180; i++) {
    tick(1, { fire: true })
    if (!p.swing || p.swing.time / p.swing.duration > 0.6) assert.ok(meleeFrame(p).tip.x > p.x)
  }
  assert.equal(p.swing, null)
  tick(1, { pressed: true })
  assert.equal(p.swing.kind, 'backhand')
  tick(180)
  assert.ok(meleeFrame(p).tip.x < p.x)
})

test('sprinting keeps the same horizontal swing and switching to a gun cancels it', () => {
  const { game, p, tick } = fixture()
  tick(32, { dz: 1, run: true })
  tick(1, { dz: 1, run: true, pressed: true })
  assert.equal(p.swing.kind, 'sweep')
  Object.assign(p, { x: 8.76, z: 2.56 })
  game.use(p)
  assert.equal(p.weapon, 'SMG')
  assert.equal(p.swing, null)
  tick(120)
  assert.equal(p.chain, 0)
  assert.ok(!game.events.some((e) => e.type === 'shot'))
})

test('hitting a biting attacker at grappling distance interrupts the hold', () => {
  for (const weapon of Object.keys(tools)) {
    const { game, p, tick } = fixture(weapon)
    const a = game.spawn(19, 6.78, true, 0, 0, Math.PI)
    game.started = true
    tick(42)
    assert.equal(p.grabbedBy, a)
    tick(1, { pressed: true })
    tick(60)
    assert.equal(p.grabbedBy, null)
    assert.ok(a.hp <= 0)
  }
})

test('the axe stays above the ground through pickup and prolonged idle', () => {
  const { p, tick } = fixture('Fire axe')
  p.pose.idle = 5
  for (let i = 0; i < 90; i++) {
    tick()
    const f = meleeFrame(p)
    assert.ok(Math.min(f.tip.y, f.edge.y) > 0.17)
    assert.ok(f.tip.y > f.base.y)
  }
  assert.ok(meleeFrame(p).tip.y > 1.2)
})

test('substeps preserve contact and recovery across common update rates', () => {
  for (const weapon of Object.keys(tools)) {
    let baseline
    for (const hz of [30, 60, 90, 144]) {
      const { p, game } = fixture(weapon)
      const a = game.spawn(19, 7.86)
      for (let i = 0; i < hz; i++) game.tick(1 / hz, [{ pressed: i === 0 }])
      assert.equal(p.kills, 1)
      assert.equal(p.swing, null)
      baseline ??= a.impact.angle
      assert.ok(Math.abs(a.impact.angle - baseline) < 0.05)
    }
  }
})

test('the saw is reachable from spawn on the worktop beyond the SMG, not in the exit lane', () => {
  const game = new Game()
  const p = game.players[0]
  assert.equal(game.interaction(p).name, 'SMG')
  for (let i = 0; i < 147; i++) game.tick(dt, [{ dx: 1 }])
  const table = game.interaction(p)
  assert.equal(table.name, 'Chainsaw')
  assert.ok(game.solid(table.x, table.z))
  game.tick(dt, [{ use: true }])
  assert.equal(p.weapon, 'Chainsaw')
  assert.equal(p.ammo, Infinity)
  assert.ok(!game.solid(12.72, 4.25))
})

test('only the powered chain cuts, with a cooldown on contact and no damage on release', () => {
  const { p, tick, game } = fixture('Chainsaw')
  const a = game.spawn(19, 7.08),
    b = game.spawn(20, 7),
    c = game.spawn(19, 5.3)
  a.hp = 600
  tick(30)
  assert.equal(a.hp, 600)
  tick(12, { fire: true })
  assert.equal(a.hp, 600 - weapons.Chainsaw.damage)
  const { tip, root } = sawFrame(p)
  assert.ok(tip.z > 7.33 && root.z > 6.5)
  tick(32, { fire: true })
  assert.ok(a.hp < 500)
  const hp = a.hp
  tick(60, { reload: true })
  assert.equal(a.hp, hp)
  assert.equal(p.saw.rev, 0)
  assert.equal(p.loading, 0)
  assert.equal(b.hp, 100)
  assert.equal(c.hp, 100)
  assert.equal(p.ammo, Infinity)
})

test('the saw tracks the aim, stops at walls and cuts the nearest body only', () => {
  const { p, tick, game } = fixture('Chainsaw')
  const a = game.spawn(19, 7.18),
    b = game.spawn(20.17, 6)
  game.blocks = [[18, 6.63, 20, 6.71]]
  tick(70, { fire: true })
  assert.equal(a.hp, 100)
  assert.equal(b.hp, 100)
  tick(60, { fire: true, angle: Math.PI / 2 })
  assert.ok(b.hp <= 0)
  game.blocks = []
  const close = game.spawn(19, 6.78)
  tick(20, { fire: true, angle: 0 })
  assert.ok(close.hp < 100)
  assert.equal(a.hp, 100)
  assert.equal(p.kills, 1)
})

test('the saw breaks a bite, then stops on weapon change or death', () => {
  const { p, tick, game } = fixture('Chainsaw')
  const a = game.spawn(19, 6.78, true, 0, 0, Math.PI)
  game.started = true
  tick(42)
  assert.equal(p.grabbedBy, a)
  tick(12, { fire: true })
  assert.equal(p.grabbedBy, null)
  assert.ok(a.hp < 100)
  Object.assign(p, { x: 8.76, z: 2.56 })
  game.use(p)
  assert.equal(p.weapon, 'SMG')
  assert.equal(p.saw, null)
  p.weapon = 'Chainsaw'
  tick(15, { fire: true })
  p.hp = 0
  tick()
  assert.equal(p.saw, null)
})
