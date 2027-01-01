import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { Game } from '../src/game.js'
import { movementSettings, movementDefaults } from '../src/modules/player/configs/movement.js'
import { advanceMotion, playerStep, startPose } from '../src/modules/player/movement/motion.js'
import { actorFor } from './rig.js'

const dt = 1 / 120
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-6, [actual, expected].join())

test('saved movement values are bounded, isolated per game and fall back individually', () => {
  const values = movementSettings({
    walk: { speed: 1.91, step: 0, acceleration: Infinity, brake: 14 },
    run: { speed: '7', brake: -2 },
  })
  assert.deepEqual(values.walk, { speed: 1.9, step: 0.74, acceleration: 19, brake: 14 })
  assert.deepEqual(values.run, movementDefaults.run)
  const game = new Game(Math.random, { movement: values })
  const next = new Game(Math.random, { movement: game.movement, rangeTest: true })
  game.movement.walk.speed = 2.2
  assert.equal(next.movement.walk.speed, 1.9)
  assert.deepEqual(new Game().movement, movementDefaults)
})

test('both players use live walk/run tuning, including independent acceleration and braking', () => {
  const game = new Game()
  game.join()
  game.solid = () => false
  game.movement = movementSettings({
    walk: { speed: 2.2, acceleration: 10, brake: 12 },
    run: { speed: 6.2, acceleration: 30, brake: 36 },
  })
  const [a, b] = game.players
  const forward = [{ dz: 1 }, { dz: 1, run: true }]
  game.tick(dt, forward)
  close(a.drive.z, 10 * dt)
  close(b.drive.z, 30 * dt)
  for (let i = 0; i < 60; i++) game.tick(dt, forward)
  close(a.drive.z, 2.2)
  close(b.drive.z, 6.2)
  game.tick(dt)
  close(a.drive.z, 2.2 - 12 * dt)
  close(b.drive.z, 6.2 - 36 * dt)
  game.movement.walk.speed = 1.6
  for (let i = 0; i < 80; i++) game.tick(dt, [{ dz: 1 }, { dz: 1 }])
  close(a.drive.z, 1.6)
  close(b.drive.z, 1.6)
})

test('custom speeds preserve the grab limit and walls stop the stride', () => {
  const game = new Game()
  const p = game.players[0]
  game.movement.run.speed = 7.5
  p.grabbedBy = {}
  close(playerStep(p, 0, 1, dt, true, game.movement).z, 1.146)
  p.grabbedBy = null
  game.solid = () => true
  game.player(p, { run: true, dz: 1 }, dt)
  assert.equal(p.pose.moving, false)
  close(p.pose.phase, 0)
})

test('custom step length adjusts both feet while keeping the cadence locked to displacement', () => {
  for (const [mode, speed, step] of [
    ['walk', 2, 0.74],
    ['run', 4.3, 1.43],
    ['walk', 1.4, 0.65],
    ['walk', 2.8, 0.85],
    ['run', 3, 1.7],
    ['run', 7.5, 1.3],
  ]) {
    const game = new Game(Math.random, { movement: { [mode]: { speed, step } } })
    const p = game.players[0]
    p.angle = 0
    p.weapon = 'Bat'
    p.pose = startPose(p)
    const actor = actorFor(p)
    const previous = []
    let cycles = 0,
      slip = 0,
      contacts = 0
    for (let i = 0; i < 360; i++) {
      const phase = p.pose.phase
      p.z += speed * dt
      advanceMotion(p, 0, speed * dt, dt, game.movement)
      actor.advance(i * dt, 0)
      cycles += (p.pose.phase - phase + 1) % 1
      for (const [j, { shin, foot }] of actor.limbs.entries()) {
        assert.ok(shin.rotation.x > 0 && shin.rotation.x < 2.2)
        const sole = [-0.076, 0.198].map((z) => foot.localToWorld(new Vector3(0, -0.088, z)))
        const k = sole[0].y < sole[1].y ? 0 : 1
        const last = previous[j]?.[k]
        if (last && last.y < 0.004 && sole[k].y < 0.004) {
          slip += Math.abs(sole[k].z - last.z)
          contacts++
        }
        previous[j] = sole
      }
    }
    close(cycles * 2 * step, 3 * speed)
    assert.ok(
      contacts > 70 && slip / (contacts * dt * speed) < 0.11,
      [mode, speed, step, contacts, slip / (contacts * dt * speed)].join(),
    )
    actor.dispose()
  }
})
