import test from 'node:test'
import assert from 'node:assert/strict'
import { Game, weapons } from '../src/game.js'
import { meleeFrame, tools } from '../src/melee.js'
import { startPose } from '../src/motion.js'

const dt = 1 / 120
function fixture(weapon = 'Bat') {
  const game = new Game(() => 0.5)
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
    const speed = run ? 5.45 : 3.82
    tick(1, { dz: 1, run })
    assert.ok(p.drive.z > 0 && p.drive.z < speed * 0.2)
    assert.ok(p.pose.push > 0.8)
    tick(16, { dz: 1, run })
    assert.equal(p.drive.z, speed)
    tick(1, { dz: -1, run })
    assert.ok(p.drive.z > 0 && p.drive.z < speed && p.pose.brake > 0.8)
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
    assert.ok(p.pose.feet.every((f) => !f.swing && !f.height))
  }
})

test('guard raises both tools, relaxed carry lowers them, and the axe hand slides down before impact', () => {
  for (const weapon of Object.keys(tools)) {
    const { game, p, tick } = fixture(weapon)
    const rest = meleeFrame(p)
    tick(450)
    assert.ok(meleeFrame(p).y < rest.y - 0.05)
    game.spawn(19, 9)
    tick(50)
    const guard = meleeFrame(p)
    assert.ok(guard.y > rest.y + 0.08)
    assert.ok(weapon === 'Bat' ? guard.gap < 0.13 : guard.gap > 0.29)
    tick(1, { pressed: true })
    tick(Math.floor((weapons[weapon].delay * 0.47) / dt))
    const strike = meleeFrame(p)
    assert.ok(strike.gap < 0.13 && strike.push > 0.15 && strike.plant > 0.95)
    assert.ok(strike.tip.z - p.z > 1.8)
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

test('buffered strikes flow into the next arc and change the direction of the impulse', () => {
  for (const [weapon, { moves }] of Object.entries(tools)) {
    const { game, p, tick } = fixture(weapon)
    const a = game.spawn(19, 7.55)
    a.hp = 2000
    const sequence = [],
      impacts = []
    for (let i = 0; i < 300 && impacts.length < moves.length; i++) {
      tick(1, { pressed: true })
      if (p.swing.kind !== sequence.at(-1)) sequence.push(p.swing.kind)
      if (a.impact && a.impact !== impacts.at(-1)) impacts.push(a.impact)
    }
    assert.deepEqual(sequence, moves)
    assert.equal(impacts.length, moves.length)
    assert.ok(impacts[0].angle > 0.45)
    assert.ok(impacts[weapon === 'Bat' ? 1 : 3].angle < -0.45)
    if (weapon === 'Fire axe') assert.ok(impacts[1].slope < -0.5)
  }
})

test('sprinting with a bat lunges, switching to a gun clears the strike and combo', () => {
  const { game, p, tick } = fixture()
  tick(32, { dz: 1, run: true })
  tick(1, { dz: 1, run: true, pressed: true })
  assert.equal(p.swing.kind, 'lunge')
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
  p.equip = 0.24
  for (let i = 0; i < 90; i++) {
    tick()
    const f = meleeFrame(p)
    assert.ok(Math.min(f.tip.y, f.edge.y) > 0.17)
    if (i === 0) assert.ok(f.elevation > 0)
  }
  assert.ok(meleeFrame(p).elevation < -0.4)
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
