import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { actorFor } from './rig.js'
import { Game } from '../src/game.js'
import { startPose } from '../src/characters/movement/motion.js'
import { meleeFrame } from '../src/characters/combat/melee.js'
import { sawFrame } from '../src/characters/combat/chainsaw.js'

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

test('walking is slower than running at all frame rates and switching pace keeps phase', () => {
  for (const hz of [30, 60, 120]) {
    const { p, frame, actor } = fixture()
    for (const run of [false, true, false]) {
      let cycles = 0
      for (let i = 0; i < hz * 2; i++) {
        const old = p.pose.phase
        frame({ dz: 1, angle: 0, run }, hz)
        const delta = (1 + p.pose.phase - old) % 1
        assert.ok(delta > 0 && delta * hz < 1.61)
        if (i >= hz) cycles += delta
      }
      assert.ok(Math.abs(cycles - (run ? 1.6 : 1.18)) < 0.01)
    }
    actor.dispose()
  }
})

test('both feet lift and travel across all eight directions, including diagonals at speed', () => {
  for (const run of [false, true]) {
    for (let i = 0; i < 8; i++) {
      const { frame, actor } = fixture()
      const a = (i * Math.PI) / 4
      const heights = [[], []],
        distances = [[], []],
        hands = [[], []]
      for (let j = 0; j < 105; j++) {
        const feet = frame({ angle: 0, dx: Math.sin(a), dz: Math.cos(a), run }, 60)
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
        assert.ok(span(hands[k]) > 0.15, [i, run, k, span(hands[k])].join())
        assert.ok(span(heights[k]) > (run ? 0.15 : 0.08), [i, run, k, span(heights[k])].join())
        assert.ok(span(distances[k]) > 0.22, [i, run, k, span(distances[k])].join())
      }
      actor.dispose()
    }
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
        { dx: 1, dz: 0, angle: i * 0.028, fire: true, pressed: i % 20 === 0, run: i > 180 },
        120,
      )
      if (i > 30) for (const k of [0, 1]) assert.ok(feet[k].distanceTo(last[k]) < 0.085)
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
