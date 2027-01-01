import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { actorFor, library } from './rig.js'
import { Game } from '../src/game.js'
import {
  walkLengths,
  runLengths,
  headings,
  playerPace,
  authoredGait,
} from '../src/modules/player/configs/strides.js'
import { advanceMotion, startPose } from '../src/modules/player/movement/motion.js'
import { meleeFrame } from '../src/modules/player/combat/melee.js'
import { sawFrame } from '../src/modules/player/combat/chainsaw.js'

function fixture(weapon = null) {
  const game = new Game()
  game.solid = () => false
  const p = game.players[0]
  Object.assign(p, { weapon, angle: 0, x: 22, z: 10 })
  p.pose = startPose(p)
  const actor = actorFor(p)
  function frame(input, hz) {
    game.tick(1 / hz, [input])
    actor.advance(game.elapsed, 0)
    return actor.limbs.map((l) => actor.root.worldToLocal(l.foot.getWorldPosition(new Vector3())))
  }
  return { p, actor, frame }
}

test('stride matches actual travel at all frame rates when changing between walking and running', () => {
  for (const hz of [30, 60, 120]) {
    const { p, frame, actor } = fixture()
    for (const run of [false, true, false]) {
      let cycles = 0
      for (let i = 0; i < hz * 2; i++) {
        const old = p.pose.phase
        frame({ dz: 1, angle: 0, run }, hz)
        const delta = (1 + p.pose.phase - old) % 1
        assert.ok(delta > 0 && delta * hz <= 1.851)
        if (i >= hz) cycles += delta
      }
      assert.ok(Math.abs(cycles * 2 * (run ? 1.43 : 0.74) - (run ? 4.3 : 2)) < 0.001)
    }
    actor.dispose()
  }
})

test('both feet lift and travel across all eight directions, including diagonals at speed', () => {
  for (const run of [false, true])
    for (let i = 0; i < 8; i++) {
      const { frame, actor } = fixture()
      const a = (i * Math.PI) / 4
      const heights = [[], []],
        distances = [[], []],
        hands = [[], []]
      for (let j = 0; j < 105; j++) {
        const feet = frame({ run, angle: 0, dx: Math.sin(a), dz: Math.cos(a) }, 60)
        if (j < 30) continue
        for (const [k, f] of feet.entries()) {
          heights[k].push(f.y)
          hands[k].push(actor.root.worldToLocal(actor.limbs[k].hand.getWorldPosition(new Vector3())).z)
          distances[k].push(
            f.x * Math.sin(a - actor.root.rotation.y) + f.z * Math.cos(a - actor.root.rotation.y),
          )
        }
      }
      const span = (arr) => Math.max(...arr) - Math.min(...arr)
      for (const k of [0, 1]) {
        assert.ok(span(hands[k]) > 0.15, [i, k, span(hands[k])].join())
        assert.ok(span(heights[k]) > 0.08, [i, k, span(heights[k])].join())
        assert.ok(span(distances[k]) > 0.22, [i, k, span(distances[k])].join())
      }
      actor.dispose()
    }
})

test('turning while moving and attacking keeps legs on the unarmed cycle and hit traces at the handle', () => {
  for (const weapon of ['Bat', 'Fire axe', 'Chainsaw']) {
    const { frame, actor, p } = fixture(weapon)
    const ref = actorFor(p)
    let last,
      active = 0
    for (let i = 0; i < 480; i++) {
      // W+D in the isometric camera, continuous mouse rotation and repeated attacks.
      const feet = frame(
        { dx: 1, dz: 0, run: i >= 160 && i < 370, angle: i * 0.028, fire: true, pressed: i % 20 === 0 },
        120,
      )
      if (i > 30)
        for (const k of [0, 1])
          assert.ok(
            feet[k].distanceTo(last[k]) < 0.085 + 0.025 * p.pose.runWeight,
            [i, actor.motion, feet[k].distanceTo(last[k])].join(),
          )
      last = feet
      if (!(p.swing || p.saw?.active)) continue
      active++
      ref.update({ ...p, weapon: null }, p.clock)
      for (const [k, l] of ref.limbs.entries()) {
        const expected = ref.root.worldToLocal(l.foot.getWorldPosition(new Vector3()))
        assert.ok(expected.distanceTo(feet[k]) < 1e-6)
        assert.ok(l.shin.quaternion.angleTo(actor.limbs[k].shin.quaternion) < 1e-5)
      }
      const { base, q } = p.swing ? meleeFrame(p) : sawFrame(p)
      const error = base.distanceTo(actor.grip.getWorldPosition(new Vector3()))
      assert.ok(error < 0.002, [weapon, i, error].join())
      assert.ok(q.angleTo(actor.grip.getWorldQuaternion(q.clone())) < 0.002)
    }
    assert.ok(active > 350)
    actor.dispose()
    ref.dispose()
  }
})

test('support feet stay near their ground contact points for authored player clips and all six infected', () => {
  const hz = 120
  for (const [style, charge, side] of [
    [null, false, false],
    [null, false, true],
    [null, true, false],
    [null, true, true],
    [0],
    [1],
    [1, true],
    [2],
    [3],
    [4],
    [5],
  ]) {
    const game = new Game(() => 0.5)
    const a = style === null ? game.players[0] : game.spawn(19, 12, true, style, 0, 0)
    a.angle = 0
    a.pose = startPose(a)
    if (a.monster) a.runBlend = Number(!!charge)
    const actor = actorFor(a)
    const speed = a.monster
      ? charge
        ? 3.94
        : a.pace
      : playerPace(side ? 0 : 1, side ? 1 : 0, charge, authoredGait)
    const dx = side ? speed / hz : 0,
      dz = side ? 0 : speed / hz
    const previous = []
    let slip = 0,
      contacts = 0
    for (let i = 0; i < 3 * hz; i++) {
      a.x += dx
      a.z += dz
      advanceMotion(a, dx, dz, 1 / hz, authoredGait)
      if (i < hz / 2) continue
      actor.advance(i / hz, a.monster ? 16 : 0)
      for (const [k, { foot }] of actor.limbs.entries()) {
        // Measure the same point on the sole across frames, even as the foot rolls.
        const sole = [-0.076, 0.198].map((z) => foot.localToWorld(new Vector3(0, -0.088, z)))
        const point = sole[0].y < sole[1].y ? 0 : 1
        const last = previous[k]?.[point],
          now = sole[point]
        if (last && last.y < 0.017 && now.y < 0.017) {
          slip += Math.hypot(now.x - last.x, now.z - last.z)
          contacts++
        }
        previous[k] = sole
      }
    }
    const average = (slip * hz) / contacts
    assert.ok(
      contacts > 40 && average < (a.monster ? 0.65 : 0.4),
      [style, actor.motion, contacts, average].join(),
    )
    actor.dispose()
  }
})

test('knees and toes track parallel lanes through the full circle of aim', () => {
  const { actor, p } = fixture()
  for (let degrees = -180; degrees < 180; degrees += 15) {
    const yaw = (degrees * Math.PI) / 180
    Object.assign(p.pose, { moving: true, front: Math.cos(yaw), side: Math.sin(yaw) })
    for (let i = 0; i < 60; i++) {
      p.pose.phase = i / 60
      actor.advance(i / 60, 0)
      const at = (bone) => bone.getWorldPosition(new Vector3())
      const [a, b] = actor.limbs.map(({ foot, shin, thigh }) => {
        const ankle = at(foot)
        const forward = foot
          .localToWorld(new Vector3(0, 0, 1))
          .sub(ankle)
          .setY(0)
          .normalize()
        const across = new Vector3(forward.z, 0, -forward.x)
        const knee = at(shin)
        const offset = knee
          .clone()
          .sub(ankle.clone().lerp(at(thigh), 0.5))
          .dot(across)
        assert.ok(Math.abs(offset) < 0.035, 'knee deviates from boot direction')
        return { ankle, forward }
      })
      const msg = [actor.motion, degrees, i].join()
      assert.ok(a.forward.angleTo(b.forward) < 0.1, msg)
      // Measure across the foot lanes, independent of the camera or facing.
      const forward = a.forward.add(b.forward).normalize()
      const width = b.ankle.sub(a.ankle).dot(new Vector3(forward.z, 0, -forward.x))
      const lateral = Math.abs(Math.abs(degrees) - 90)
      assert.ok(width > 0.115 && width < (lateral >= 45 ? 0.205 : 0.61), msg)
    }
  }
  actor.dispose()
})

test('a run alternates contact, brief flight and bent-arm counter-swing', () => {
  for (const weapon of [null, 'Pistol', 'Rifle', 'Bat', 'Fire axe', 'Chainsaw']) {
    const { actor, frame } = fixture(weapon)
    let both = 0,
      air = 0,
      ground = 0,
      opposing = 0
    for (let i = 0; i < 360; i++) {
      const feet = frame({ dz: 1, angle: 0, run: true }, 120)
      if (i < 120) continue
      const height = actor.limbs.map(({ foot }) =>
        Math.min(...[-0.076, 0.198].map((z) => foot.localToWorld(new Vector3(0, -0.088, z)).y)),
      )
      if (Math.max(...height) < 0.004) both++
      if (Math.min(...height) > 0.012) air++
      if (Math.min(...height) < 0.004) ground++
      if (!weapon) {
        const hands = actor.limbs.map(({ hand, fore }) => {
          assert.ok(fore.rotation.x < -0.95 && fore.rotation.x > -1.6)
          return hand.getWorldPosition(new Vector3()).z
        })
        if ((hands[1] - hands[0]) * (feet[1].z - feet[0].z) < 0) opposing++
      }
    }
    assert.equal(both, 0)
    assert.ok(air > 60 && air < 105 && ground > 120, [weapon, air, ground].join())
    if (!weapon) assert.ok(opposing > 190)
    actor.dispose()
  }
})

test('walking rolls from heel to toe with double support and relaxed arms', () => {
  const { actor, frame } = fixture()
  let both = 0
  for (let i = 0; i < 360; i++) {
    frame({ dz: 1, angle: 0 }, 120)
    if (i < 120) continue
    const height = actor.limbs.map(({ foot, fore }) => {
      assert.ok(fore.rotation.x > -0.65 && fore.rotation.x < -0.15)
      return Math.min(...[-0.076, 0.198].map((z) => foot.localToWorld(new Vector3(0, -0.088, z)).y))
    })
    assert.ok(Math.min(...height) < 0.005)
    if (Math.max(...height) < 0.005) both++
  }
  assert.ok(both > 20 && both < 85)
  actor.dispose()
})

test('both player GLBs have eight timed walks and eight timed runs', () => {
  for (const id of ['survivor', 'partner']) {
    const { clips } = library.get(id)
    assert.equal(clips.size, 29)
    for (const [i, [direction, walk, run]] of headings.entries()) {
      const yaw = (i * Math.PI) / 4
      for (const name of [walk, run]) {
        const pace = playerPace(Math.cos(yaw), Math.sin(yaw), name === run, authoredGait)
        const length = (name === run ? runLengths : walkLengths)[direction]
        assert.ok(Math.abs(clips.get(name).duration * pace - length) < 1e-5, name)
      }
    }
  }
  assert.ok(library.get('runner').clips.has('Run'))
})
