import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { advanceMotion, startPose, wrap } from '../src/characters/movement/motion.js'
import { Game } from '../src/game.js'
import { rigFor, actorFor } from './rig.js'

const dt = 1 / 120
function move(a, vx, vz) {
  a.x += vx * dt
  a.z += vz * dt
  advanceMotion(a, vx * dt, vz * dt, dt)
}
test('directional movement uses full GLB cycles and stationary turns stop the stride', () => {
  for (const speed of [3.82, 5.45])
    for (const [dx, dz, expected] of [
      [0, 1, speed > 4 ? 'Run' : 'Walk'],
      [1, 0, speed > 4 ? 'RunLeft' : 'StepLeft'],
      [-1, 0, speed > 4 ? 'RunRight' : 'StepRight'],
      [0, -1, speed > 4 ? 'RunBack' : 'BackStep'],
    ]) {
      const a = new Game().players[0]
      a.angle = 0
      a.pose = startPose(a)
      const actor = actorFor(a)
      for (let i = 0; i < 180; i++) {
        move(a, speed * dx, speed * dz)
        actor.update(a, i * dt)
        const [left, right] = actor.limbs.map((l) =>
          actor.root.worldToLocal(l.foot.getWorldPosition(new T.Vector3())),
        )
        assert.ok(right.x - left.x > 0.065)
        assert.ok(left.y > 0.045 && right.y > 0.045)
      }
      assert.equal(actor.motion, expected)
      const phase = a.pose.phase
      for (const heading of [3.13, -3.13, 0, 1.5, -1.5]) {
        a.angle = heading
        move(a, 0, 0)
        actor.update(a, 0)
        assert.equal(actor.motion, 'Idle')
        assert.equal(a.pose.phase, phase)
        assert.ok(Math.abs(wrap(actor.root.rotation.y - heading)) < 1e-5)
      }
    }
})
test('walking against a closed door stops the stride without altering aim', () => {
  const g = new Game()
  const p = g.players[0]
  Object.assign(p, { x: 12.7, z: 4.25 })
  for (let i = 0; i < 180; i++) g.tick(dt, [{ dx: 1, dz: 0, angle: -0.76 }])
  assert.ok(p.x < 13.3)
  assert.equal(p.angle, -0.76)
  assert.equal(p.pose.moving, false)
  assert.ok(Math.hypot(p.pose.vx, p.pose.vz) < 0.01)
})
test('character geometry has normalized weights on valid joints across both levels of detail', () => {
  const root = new T.Group()
  for (let variant = -2; variant < 6; variant++) {
    const { model, geometry } = rigFor(root, Math.max(variant, -1), variant === -2)
    assert.ok(model.isSkinnedMesh)
    for (const distant of [false, true]) {
      const mesh = geometry(distant)
      const budget = variant < 0 ? (distant ? 4100 : 9000) : distant ? 3300 : 8100
      assert.ok(mesh.index.count / 3 <= budget)
      const { position, skinIndex, skinWeight, uv } = mesh.attributes
      assert.ok(position.array.every(Number.isFinite))
      assert.ok(uv.array.every((u) => u >= 0 && u <= 1))
      assert.ok(skinIndex.array.every((k) => k < model.skeleton.bones.length))
      assert.ok(mesh.index.array.every((k) => k < position.count))
      for (let i = 0; i < position.count; i++) {
        const sum = skinWeight.getX(i) + skinWeight.getY(i) + skinWeight.getZ(i) + skinWeight.getW(i)
        assert.ok(Math.abs(sum - 1) < 0.00001)
      }
    }
    if (variant >= 0) assert.ok(geometry(true).index.count < geometry(false).index.count)
    model.skeleton.dispose()
  }
})
