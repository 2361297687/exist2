import { Bone } from 'three'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game, weapons, door } from '../src/game.js'
import { behaviours, attacks, attackFrame } from '../src/infected.js'
import { infectedPose, infectedArm } from '../src/infectedPose.js'
import { impactFrame } from '../src/impact.js'
import { startPose } from '../src/motion.js'

const dt = 1 / 120

function duel(style = 0, range = 1) {
  const game = new Game(() => 0.5)
  const p = game.players[0]
  Object.assign(p, { x: 19, z: 8, weapon: 'Revolver', angle: Math.PI, ammo: 6 })
  const a = game.spawn(19, 8 - range, true, style)
  a.angle = 0
  a.pose = startPose(a)
  const advance = (seconds) => {
    for (let i = 0; i < Math.round(seconds / dt); i++) game.pursue(a, [p], dt)
  }
  return { game, p, a, advance }
}

test('six postures and attacks share one windup, contact and recovery clock', () => {
  assert.equal(new Set(behaviours.map((b) => b.attack)).size, 6)
  for (const [index, b] of behaviours.entries()) {
    const spec = attacks[b.attack]
    const { game, p, a, advance } = duel(index, spec.start - 0.01)
    const pose = infectedPose(a)
    assert.equal(pose.mode, b.name)
    advance(spec.wind)
    assert.equal(a.action.kind, b.attack)
    assert.ok(attackFrame(a.action).windup > 0.99)
    assert.ok(infectedPose(a).pull > 0.99)
    assert.equal(p.hp, 100)
    advance(spec.drive - 0.03)
    assert.equal(p.hp, 100)
    advance(0.05)
    assert.equal(p.hp, 100 - spec.damage, b.attack)
    assert.ok(infectedPose(a).hit > 0.97)
    p.invincible = 0
    advance(spec.rest)
    assert.equal(a.action, null)
    assert.ok(a.cool > 0)
    assert.equal(game.events.filter((e) => e.type === 'hurt').length, 1)
    assert.equal(p.hp, 100 - spec.damage)
  }
})

test('runner signals its charge, shambler twists and weaver changes sides', () => {
  const { game, a, advance } = duel(1, 6)
  advance(0.26)
  assert.equal(a.z, 2)
  assert.ok(infectedPose(a).shout > 0.98)
  advance(0.4)
  assert.ok(a.z > 2.14 && a.runBlend > 0.6)
  advance(0.15)
  assert.ok(a.pose.vz > 3)
  assert.equal(game.events.filter((e) => e.type === 'roar').length, 1)
  const slow = duel(0, 6)
  slow.advance(0.55)
  assert.ok(infectedPose(slow.a).twist > 0.2)
  slow.advance(1.12)
  assert.ok(infectedPose(slow.a).twist < -0.2)
  const weaving = duel(5, 6)
  weaving.advance(0.46)
  assert.ok(weaving.a.x > 19.1)
  weaving.advance(0.73)
  assert.ok(weaving.a.pose.vx < 0)
})

test('a sidestep avoids a committed leap and a nonlethal shot interrupts a heavy attack', () => {
  const leap = duel(3, 2)
  leap.advance(0.46)
  leap.p.x += 1.6
  leap.advance(0.2)
  assert.ok(infectedPose(leap.a).jump > 0.2)
  leap.advance(0.4)
  assert.equal(leap.a.x, 19)
  assert.equal(leap.p.hp, 100)
  const { game, p, a, advance } = duel(4)
  advance(0.53)
  const before = infectedPose(a).pull
  game.damage(a, 42, p)
  assert.equal(infectedPose(a).pull, before)
  assert.equal(a.action, null)
  advance(0.12)
  assert.ok(impactFrame(a.impact).recoil > 0)
  assert.ok(infectedPose(a).pull > 0 && infectedPose(a).pull < before)
  assert.ok(a.z < 7)
  advance(0.36)
  assert.equal(infectedPose(a).pull, 0)
  assert.equal(p.hp, 100)
})

test('closing a door before the contact frame blocks an attack', () => {
  const game = new Game(() => 0.25)
  game.setDoor(true)
  const p = game.players[0]
  Object.assign(p, { x: door.x + 0.56, z: door.z })
  const a = game.spawn(door.x - 0.56, door.z, true, 2)
  game.pursue(a, [p], dt)
  assert.equal(a.action.kind, 'hook')
  game.setDoor(false)
  for (let i = 0; i < 90; i++) game.pursue(a, [p], dt)
  assert.ok(a.action.resolved)
  assert.equal(p.hp, 100)
})

test('a lethal shot uses the pellet direction, preserves facing and includes off-centre torque', () => {
  const { game, a, p, advance } = duel(0, 4)
  a.x += 0.27
  game.random = () => 1
  game.shoot(p, weapons.Revolver)
  const hit = a.impact
  assert.equal(hit.angle, Math.PI + weapons.Revolver.spread)
  assert.equal(hit.lethal, true)
  assert.equal(p.kills, 1)
  assert.ok(hit.front < -0.99 && hit.spin < -0.2)
  assert.equal(impactFrame(hit).tip, 0)
  advance(0.08)
  assert.ok(impactFrame(hit).recoil > 0.9)
  advance(0.22)
  const midway = impactFrame(hit)
  assert.ok(midway.buckle > 0.8 && midway.tip > 0 && midway.tip < 0.5)
  advance(0.39)
  assert.ok(impactFrame(hit).bounce > 0)
  advance(0.42)
  const rest = impactFrame(hit)
  assert.equal(rest.tip, 1)
  assert.equal(rest.bounce, 0)
  assert.equal(a.pose.hips, 0)
  assert.equal(a.angle, 0)
  assert.equal(game.events.filter((e) => e.type === 'land').length, 1)
  advance(0.2)
  assert.deepEqual(impactFrame(hit), rest)
})

test('knockback follows the shot in all four directions at different time steps', () => {
  const { game, a, p } = duel()
  for (const angle of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    for (const rate of [30, 90, 144]) {
      Object.assign(a, { x: 19, z: 7, hp: 100, dead: 0 })
      game.damage(a, 140, p, angle)
      const hit = a.impact
      assert.equal(hit.deflect, 0)
      for (let i = 0; i < rate; i++) game.pursue(a, [p], 1 / rate)
      assert.ok(Math.abs(a.x - 19 - Math.sin(angle) * hit.travel) < 1e-9)
      assert.ok(Math.abs(a.z - 7 - Math.cos(angle) * hit.travel) < 1e-9)
    }
  }
})

test('a wall shortens knockback and redirects the landing without reversing the initial impulse', () => {
  const { game, a, p, advance } = duel()
  a.x = 24.46
  game.damage(a, 140, p, Math.PI / 2)
  const hit = a.impact
  assert.ok(hit.travel > 0 && hit.travel < 0.21)
  assert.equal(impactFrame(hit).side, 1)
  advance(1)
  const { side, front } = impactFrame(hit)
  assert.ok(a.x > 24.46 && !game.solid(a.x, a.z))
  assert.ok(Math.abs(side) < 0.01)
  assert.ok(!game.solid(a.x + side * 1.75, a.z + front * 1.75))
})

test('a bite opens the jaw, lunges, clamps and pulls away before returning to idle', () => {
  const { a } = duel(0)
  const spec = attacks.bite
  const at = (time) => {
    a.action = { kind: 'bite', time, hand: 1 }
    return infectedPose(a)
  }
  const wind = at(spec.wind)
  const contact = at(spec.wind + spec.drive)
  const clamp = at(spec.wind + spec.drive + 0.055)
  const pull = at(spec.wind + spec.drive + 0.115)
  const rest = at(spec.wind + spec.drive + spec.rest)
  assert.ok(wind.jaw > 0.62 && clamp.jaw < 0.06)
  assert.ok(contact.reach > wind.reach + 0.075)
  assert.ok(pull.lean < contact.lean && pull.twist < contact.twist)
  assert.ok(rest.jaw > 0.05 && rest.jaw < 0.2)
  assert.ok(Math.abs(rest.reach) < 1e-8)
})

test('a claw arcs across the target and the fingers close through contact on either side', () => {
  for (const style of [2, 5]) {
    const { a } = duel(style)
    const kind = a.style.attack,
      spec = attacks[kind]
    for (const s of [-1, 1]) {
      const limb = { s, arm: new Bone(), fore: new Bone(), hand: new Bone(), knuckles: new Bone() }
      const at = (time) => {
        a.action = { kind, time, hand: s }
        const pose = infectedPose(a)
        infectedArm(limb, a.pose, pose)
        return { yaw: s * (pose.twist + limb.arm.rotation.y), curl: -s * limb.knuckles.rotation.z }
      }
      const wind = at(spec.wind),
        hit = at(spec.wind + spec.drive),
        after = at(spec.wind + spec.drive + 0.115)
      assert.ok(wind.yaw > 1.1 && hit.yaw < 0 && after.yaw < hit.yaw - 0.4)
      assert.ok(hit.curl > wind.curl + 0.6)
    }
  }
})
