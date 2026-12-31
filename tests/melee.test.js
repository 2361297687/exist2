import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Line3, Vector3 } from 'three'
import { gripBat } from '../src/batGrip.js'
import { dress } from '../src/people.js'
import { Game, weapons } from '../src/game.js'
import { meleeFrame, tools } from '../src/melee.js'
import { sawFrame } from '../src/chainsaw.js'
import { startPose } from '../src/motion.js'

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
    // Sample each stroke as the weapon passes directly in front.
    const crossing = weapon === 'Bat' ? 0.266 : weapons[weapon].delay * 0.475
    tick(Math.round(crossing / dt) - 1)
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
      if (weapon === 'Fire axe' && t > 0.28 && t < 0.69) {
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
        assert.ok(slope > 0.08 && slope < 0.28)
      } else assert.ok(Math.abs(hit.slope) < 0.08)
    }
  }
})

test('both bat strokes lead with the hips, follow through to the outside knee and recover', () => {
  for (const reverse of [false, true]) {
    const { p, tick } = fixture()
    if (reverse) {
      tick(1, { pressed: true })
      tick(95)
    }
    const sign = reverse ? -1 : 1
    const frames = []
    for (let i = 0; i < 88; i++) {
      tick(1, { pressed: i === 0 || i === 10 })
      frames.push(meleeFrame(p))
    }
    const speed = (i) => frames[i].tip.distanceTo(frames[i - 1].tip) / dt
    // Hip, shoulder and barrel cross centre in that order.
    assert.ok(sign * frames[26].hip > 0 && sign * frames[26].twist < 0)
    assert.ok(sign * frames[29].twist > 0 && sign * frames[29].yaw < 0)
    assert.ok(speed(31) > 25 && speed(31) > 3 * speed(20))
    assert.ok(sign * frames[42].yaw > 1.4 && speed(44) < speed(31) * 0.2)
    const contact = frames[31],
      catchPose = frames[52]
    assert.ok(catchPose.plant > 0.99 && catchPose.heel > 0.6)
    assert.ok(sign * catchPose.shift > 0.1 && sign * catchPose.bank < -0.21)
    assert.ok(sign * catchPose.twist > 0.74 && sign * catchPose.x > 0.49)
    assert.ok(catchPose.compress - contact.compress > 0.07)
    // The barrel crosses at chest height. The return follows the
    // same shallow incline upward, with most travel across the body.
    const start = frames[20].tip,
      finish = frames[42].tip
    const across = sign * (finish.x - start.x)
    const drop = sign * (start.y - finish.y)
    assert.ok(across > 2.4 && drop > 0.52 && drop < across * 0.36)
    assert.ok(contact.tip.y > 1.19 && contact.tip.y < 1.36)
    assert.ok(sign * (contact.tip.y - catchPose.tip.y) > 0.2)
    assert.ok(speed(53) < 0.5)
    // The hips come back under the weight before the shoulders unwind.
    assert.ok(Math.abs(frames[70].shift) < 0.02 && sign * frames[70].twist > 0.24)
    for (const f of frames.slice(-5)) {
      assert.ok(Math.abs(f.bank) < 0.01 && Math.abs(f.twist) < 0.1)
      assert.ok(Math.abs(f.hip) + Math.abs(f.shift) + f.compress + f.heel + f.plant < 0.01)
      assert.ok(sign * f.x > 0.1)
      assert.ok(reverse ? f.elevation > 0.4 : f.elevation < 0)
    }
  }
})

test('the forehand loads the rear leg and releases the barrel after the hips, chest and hands', () => {
  const { p, game } = fixture()
  const hz = 480
  const frames = []
  for (let i = 0; i < 0.45 * hz; i++) {
    game.tick(1 / hz, [{ pressed: i === 0 }])
    frames.push(meleeFrame(p))
  }
  const at = (seconds) => Math.round(seconds * hz) - 1
  const speed = (i) => frames[i].tip.distanceTo(frames[i - 1].tip) * hz
  const drop = (i) => (frames[i - 1].tip.y - frames[i].tip.y) * hz
  const cross = (key) => frames.findIndex((f) => f[key] >= 0)
  const hip = cross('hip'),
    chest = cross('twist'),
    hands = cross('x'),
    barrel = cross('yaw')
  const load = frames[at(0.13)],
    release = frames[barrel]
  assert.ok(load.compress > 0.08 && load.shift < -0.08 && load.twist < -0.6)
  assert.ok(hip < chest && chest < hands && hands < barrel)
  assert.ok(release.lean > 0.2 && release.shift > 0.035 && release.heel > 0.9)
  assert.ok(Math.abs(barrel - at(0.266)) < 2)
  // A short burst through the target followed by a visibly slower catch.
  const before = at(0.2),
    after = at(0.335)
  assert.ok(speed(barrel) > 40 && speed(barrel) < 49)
  assert.ok(speed(barrel) > 3 * speed(before) && speed(barrel) > 4 * speed(after))
  assert.ok(drop(barrel) > 7 && drop(barrel) > 4 * drop(at(0.175)))
  const centralArc = frames.filter((f) => Math.abs(f.yaw) < Math.PI / 4)
  assert.ok(centralArc.length / hz > 0.04 && centralArc.length / hz < 0.055)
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

test('the bat stays inside both fists without reversing either wrist or crossing through the forearms', () => {
  const { body, limbs } = dress(new Group())
  const grip = new Group()
  const point = (joint) => joint.getWorldPosition(new Vector3())
  const lines = [new Line3(), new Line3()]
  for (const combo of [false, true]) {
    const { p, tick } = fixture()
    for (let i = 0; i < 192; i++) {
      tick(1, { pressed: i === 0 || (combo && i === 30) })
      const f = meleeFrame(p)
      // Reconstruct the stationary player's chest using the actual bone lengths.
      body.position.set(p.x + f.shift, 0.991 + 0.022 * (1 - f.plant) - f.compress, p.z + f.push)
      body.rotation.set(0.077 + f.lean, f.twist, f.bank, 'YXZ')
      body.worldToLocal(grip.position.copy(f.base))
      grip.quaternion.copy(body.quaternion).invert().multiply(f.q)
      gripBat(limbs, grip, f)
      const shaft = f.tip.clone().sub(f.base).normalize()
      for (const [j, limb] of limbs.entries()) {
        const elbow = point(limb.fore),
          wrist = point(limb.hand),
          fist = point(limb.knuckles)
        const target = f.base.clone().addScaledVector(shaft, -0.047 + (limb.s < 0 ? f.gap : 0))
        // The knuckles wrap around the rubber, just outside its 27 mm radius.
        assert.ok(Math.abs(fist.distanceTo(target) - 0.034) < 0.001)
        assert.ok(fist.clone().sub(wrist).angleTo(wrist.clone().sub(elbow)) < 0.54)
        assert.ok(limb.fore.rotation.x < 0 && limb.fore.rotation.x > -2.55)
        lines[j].set(elbow, fist)
      }
      for (let k = 0; k <= 10; k++) {
        const a = lines[0].at(k / 10, new Vector3())
        assert.ok(lines[1].closestPointToPoint(a, true, new Vector3()).distanceTo(a) > 0.07)
      }
    }
  }
})

test('the bat rests with tucked elbows and comes up gradually when the player starts walking', () => {
  const { p, tick } = fixture()
  tick(490)
  const { body, limbs } = dress(new Group())
  const grip = new Group()
  const carry = meleeFrame(p)
  body.position.set(p.x, 1.013, p.z)
  body.rotation.set(0.077, carry.twist, 0, 'YXZ')
  body.worldToLocal(grip.position.copy(carry.base))
  grip.quaternion.copy(body.quaternion).invert().multiply(carry.q)
  gripBat(limbs, grip, carry)
  for (const { arm, fore } of limbs) {
    const elbow = body.worldToLocal(fore.getWorldPosition(new Vector3()))
    assert.ok(Math.abs(elbow.x - arm.position.x) < 0.115)
    assert.ok(elbow.y < arm.position.y - 0.21)
  }
  tick(1, { dz: 1 })
  const step = meleeFrame(p)
  assert.ok(carry.tip.distanceTo(step.tip) < 0.05)
  assert.equal(step.gap, carry.gap)
  tick(45, { dz: 1 })
  assert.ok(meleeFrame(p).elevation > carry.elevation + 0.08)
})

test('a hit checks the follow-through after the contact window without delaying the next guard', () => {
  const { p, game, tick } = fixture()
  game.spawn(19, 7.45).hp = 2000
  tick(1, { pressed: true })
  tick(60)
  assert.equal(p.swing.hits.size, 1)
  const miss = { ...p, swing: { ...p.swing, hits: new Set() } }
  const hit = meleeFrame(p),
    free = meleeFrame(miss)
  assert.ok(hit.x < free.x - 0.055 && hit.yaw < free.yaw - 0.13)
  for (const t of [0.46, 0.94]) {
    p.swing.time = miss.swing.time = p.swing.duration * t
    const a = meleeFrame(p),
      b = meleeFrame(miss)
    assert.ok(a.base.distanceTo(b.base) < 1e-8 && a.tip.distanceTo(b.tip) < 1e-8)
    assert.ok(Math.abs(a.twist - b.twist) < 1e-8)
  }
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

test('rapid clicks must pass through a balanced guard on every hit or miss', () => {
  for (const hz of [30, 60, 144]) {
    for (const hit of [false, true]) {
      const { p, game } = fixture()
      if (hit) game.spawn(19, 7.53).hp = 2000
      const starts = []
      let previous = meleeFrame(p)
      let swing,
        balanced = 0,
        leaned = false
      for (let i = 0; i < 3 * hz && starts.length < 4; i++) {
        game.tick(1 / hz, [{ pressed: true }])
        const f = meleeFrame(p)
        if (swing !== p.swing) {
          if (swing) {
            const interval = game.elapsed - starts.at(-1)
            assert.ok(Math.abs(interval - (hit ? 0.79 : 0.74)) < 1 / hz + 0.004)
            assert.ok(leaned && balanced >= Math.floor(0.06 * hz))
            assert.ok(f.tip.distanceTo(previous.tip) < 0.1)
            assert.ok(f.x * previous.x > 0)
          }
          starts.push(game.elapsed)
          swing = p.swing
          balanced = 0
          leaned = false
        }
        if (Math.abs(f.bank) > 0.2 && Math.abs(f.shift) > 0.1) leaned = true
        if (leaned && Math.abs(f.twist) < 0.1 && Math.abs(f.bank) < 0.01 && f.plant < 0.05) balanced++
        previous = f
      }
      assert.equal(starts.length, 4)
      assert.equal(game.events.filter((e) => e.type === 'clash').length, hit ? 3 : 0)
    }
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
  assert.ok(Math.abs(meleeFrame(p).twist) < 0.1)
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
      assert.ok(f.tip.y > 2.2)
    }
    maxReach = Math.max(maxReach, f.tip.z - p.z)
  }
  assert.ok(crossed && maxReach < 0.7)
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

test('the saw is reachable from spawn on the worktop beyond the SMG, not in the exit lane', () => {
  const game = new Game()
  const p = game.players[0]
  assert.equal(game.interaction(p).name, 'SMG')
  for (let i = 0; i < 72; i++) game.tick(dt, [{ dx: 1 }])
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
