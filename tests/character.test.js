import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { advanceFeet, startPose, wrap } from '../src/motion.js'
import { Game } from '../src/game.js'
import { dress } from '../src/people.js'

const dt = 1 / 120
function pose(angle = 0) {
  const a = { x: 0, z: 0, angle }
  a.pose = startPose(a)
  return a
}
function move(a, vx, vz) {
  a.x += vx * dt
  a.z += vz * dt
  advanceFeet(a, vx * dt, vz * dt, dt)
}
test('eight aim directions at walk and sprint speed keep planted feet still and ankles apart', () => {
  for (const speed of [3.82, 5.45])
    for (let i = 0; i < 8; i++) {
      const a = pose((Math.PI * i) / 4)
      const landings = [0, 0]
      for (let frame = 0; frame < 240; frame++) {
        const before = a.pose.feet.map((f) => ({ ...f }))
        move(a, 0, speed)
        const { hips, feet } = a.pose
        const [left, right] = feet
        const gap = (right.x - left.x) * Math.cos(hips) - (right.z - left.z) * Math.sin(hips)
        assert.ok(gap > 0.09, 'ankles crossed in direction ' + i + ' at ' + frame)
        for (let k = 0; k < 2; k++) {
          const f = feet[k],
            last = before[k]
          if (f.contact && last.contact) {
            assert.equal(f.x, last.x)
            assert.equal(f.z, last.z)
          }
          if (f.contact && !last.contact) landings[k]++
          assert.ok(Number.isFinite(f.height) && f.height >= 0)
        }
      }
      assert.ok(landings.every((n) => n >= 3))
      assert.ok(Math.abs(a.pose.front - Math.cos(a.angle)) < 0.01)
      assert.ok(Math.abs(a.pose.side + Math.sin(a.angle)) < 0.01)
    }
})
test('a standing turn uses the short arc across pi and both feet settle after stopping', () => {
  const a = pose(Math.PI - 0.02)
  a.angle = -Math.PI + 0.02
  move(a, 0, 0)
  assert.ok(Math.abs(wrap(a.pose.hips - Math.PI)) < 0.03)
  for (let i = 0; i < 43; i++) move(a, 5.45, 0)
  for (let i = 0; i < 150; i++) {
    a.angle = 0
    move(a, 0, 0)
    assert.ok(Math.abs(wrap(a.pose.hips - a.pose.aim)) < 0.981)
  }
  assert.ok(Math.abs(a.pose.hips) < 0.001)
  assert.ok(a.pose.feet.every((f) => f.contact && f.height === 0 && f.pitch === 0))
  assert.ok(a.pose.weight < 0.001)
})
test('walking against a closed door stops the stride without altering aim', () => {
  const g = new Game()
  const p = g.players[0]
  Object.assign(p, { x: 12.7, z: 4.25 })
  for (let i = 0; i < 180; i++) g.tick(dt, [{ dx: 1, dz: 0, angle: -0.76 }])
  assert.ok(p.x < 13.3)
  assert.equal(p.angle, -0.76)
  assert.ok(p.pose.weight < 0.001)
  assert.ok(p.pose.feet.every((f) => f.contact))
})
test('character geometry has normalized weights on valid joints across both levels of detail', () => {
  const root = new T.Group()
  const material = new T.MeshBasicMaterial()
  for (let variant = -2; variant < 6; variant++) {
    const { model, geometry } = dress(root, material, Math.max(variant, -1), variant === -2)
    assert.ok(model.isSkinnedMesh)
    for (const distant of variant < 0 ? [false] : [false, true]) {
      const mesh = geometry(distant)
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
