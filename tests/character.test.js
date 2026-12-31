import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { advanceFeet, playerStep, startPose, wrap } from '../src/motion.js'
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

test('sprinting through repeated turns keeps ankles apart and arm phase follows the stride', () => {
  const a = pose()
  let left = 0,
    right = 0
  for (let i = 0; i < 600; i++) {
    a.angle = i < 300 ? Math.PI * (Math.floor(i / 84) % 2) : 5 * i * dt
    const { hips, armDrive } = a.pose
    const previous = a.pose.feet.map((f) => ({ ...f }))
    move(a, 0, 5.45)
    const g = a.pose
    assert.ok(Math.abs(wrap(g.hips - hips)) <= 9 * dt + 0.0001)
    assert.ok(Math.abs(g.armDrive - armDrive) < 0.14)
    const [l, r] = g.feet,
      c = Math.cos(g.hips),
      s = Math.sin(g.hips)
    assert.ok((r.x - l.x) * c - (r.z - l.z) * s > 0.09)
    for (let k = 0; k < 2; k++) {
      const f = g.feet[k],
        prior = previous[k]
      const step = Math.hypot(f.x - prior.x, f.z - prior.z)
      if (f.contact && prior.contact) assert.equal(step, 0)
      assert.ok(step < 0.13)
    }
    const lead = (l.x - r.x) * s + (l.z - r.z) * c + 0.078
    if (Math.abs(lead) > 0.55 && Math.abs(g.turnRate) < 1) {
      if (lead > 0) left++
      else right++
      assert.ok(g.armDrive * lead > 0)
    }
  }
  assert.ok(left > 8 && right > 8)
})

test('stationary aim rotates the complete stance in the same tick without stepping', () => {
  const a = pose()
  for (const heading of [1.66, -2.58, Math.PI, -Math.PI + 0.07, 0]) {
    a.angle = heading
    for (let i = 0; i < 36; i++) {
      move(a, 0, 0)
      for (const angle of [a.pose.hips, a.pose.aim, a.pose.gun])
        assert.ok(Math.abs(wrap(angle - heading)) < 1e-10)
      for (const f of a.pose.feet) {
        assert.ok(f.contact && !f.swing && !f.height && !f.pitch)
        const c = Math.cos(heading),
          s = Math.sin(heading)
        assert.ok(Math.abs(f.x * c - f.z * s - 0.117 * f.side) < 1e-10)
        assert.ok(Math.abs(f.x * s + f.z * c - 0.039 * f.side) < 1e-10)
      }
      assert.equal(a.pose.stepLift, 0)
      assert.equal(a.pose.phase, 0)
    }
  }
})

test('turning immediately after sprinting lowers the free foot without a new stride', () => {
  const a = pose()
  for (let i = 0; i < 74; i++) move(a, 0, 5.45)
  for (let i = 0; i < 55; i++) {
    const h = a.pose.feet.map((f) => f.height)
    a.angle = i * 0.23
    move(a, 0, 0)
    assert.equal(a.pose.hips, a.pose.aim)
    a.pose.feet.forEach((f, k) => assert.ok(f.height <= h[k] && !f.swing))
  }
})

test('walking keeps the feet low and sprinting recovers the heel behind the hips', () => {
  for (const speed of [3.82, 5.45]) {
    const a = pose()
    let height = 0,
      position
    for (let i = 0; i < 200; i++) {
      move(a, 0, speed)
      const foot = a.pose.feet[0]
      if (i > 100 && foot.height > height) {
        height = foot.height
        position = foot.z - a.z
      }
    }
    if (speed < 4) assert.ok(height < 0.11 && height > 0.07)
    else assert.ok(height > 0.15 && position < -0.12)
  }
})

test('braking and resuming a partial stride never snap the feet back to their old targets', () => {
  for (const pause of [5, 30]) {
    for (let i = 0; i < 8; i++) {
      for (const at of [120, 145, 160]) {
        const a = pose((i * Math.PI) / 4)
        for (let frame = 0; frame < at + pause + 18; frame++) {
          const last = a.pose.feet.map((f) => ({ ...f }))
          const braking = frame >= at && frame < at + pause
          const velocity = playerStep(a, 0, braking ? 0 : 1, true, dt)
          move(a, velocity.x, velocity.z)
          if (frame < at) continue
          const { hips, feet } = a.pose
          const [l, r] = feet
          assert.ok((r.x - l.x) * Math.cos(hips) - (r.z - l.z) * Math.sin(hips) > 0.1)
          if (braking && !velocity.z) assert.equal(hips, a.pose.aim)
          for (const [k, f] of feet.entries()) {
            const old = last[k]
            if (braking) assert.ok(f.height <= old.height)
            const distance = Math.hypot(f.x - old.x, f.z - old.z, f.height - old.height)
            assert.ok(distance < (braking ? 0.1 : 0.14), 'ankle jump of ' + distance)
          }
        }
      }
    }
  }
})
