import { Vector3 } from 'three'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Game, weapons, door } from '../src/game.js'
import { behaviours, attacks } from '../src/characters/combat/infected.js'
import { actorFor } from './rig.js'
import { impactFrame } from '../src/characters/physics/impact.js'
import { startPose } from '../src/characters/movement/motion.js'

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

test('six attacks share a contact clock, only the bite continues after recovery', () => {
  assert.equal(new Set(behaviours.map((b) => b.attack)).size, 6)
  for (const [index, b] of behaviours.entries()) {
    const spec = attacks[b.attack]
    const { game, p, a, advance } = duel(index, spec.start - 0.01)
    const pose = poseOf(a)
    assert.equal(pose.mode, b.name)
    advance(spec.wind)
    assert.equal(a.action.kind, b.attack)
    assert.ok(Math.abs(a.action.time - spec.wind) < dt * 2)
    assert.ok(sample(a).motionPhase > 0)
    assert.equal(p.hp, 100)
    advance(spec.drive - 0.03)
    assert.equal(p.hp, 100)
    advance(0.05)
    assert.equal(p.hp, 100 - spec.damage, b.attack)
    assert.ok(sample(a).motionPhase > 0.2)
    p.invincible = 0
    advance(spec.rest)
    if (b.attack === 'bite') {
      assert.equal(p.grabbedBy, a)
      assert.equal(a.action.kind, 'bite')
    } else {
      assert.equal(a.action, null)
      assert.ok(a.cool > 0)
    }
    assert.equal(game.events.filter((e) => e.type === 'hurt').length, 1)
    assert.equal(p.hp, 100 - spec.damage)
  }
})

test('runner signals its charge, shambler twists and weaver changes sides', () => {
  const { game, a, advance } = duel(1, 6)
  advance(0.26)
  assert.equal(a.z, 2)
  assert.ok(a.roar > 0 && sample(a).motion === 'Tackle')
  advance(0.4)
  assert.ok(a.z > 2.14 && a.runBlend > 0.6)
  advance(0.15)
  assert.ok(a.pose.vz > 3)
  assert.equal(game.events.filter((e) => e.type === 'roar').length, 1)
  const slow = duel(0, 6)
  slow.advance(0.55)
  const twists = Array.from({ length: 160 }, () => {
    slow.advance(dt)
    return poseOf(slow.a).twist
  })
  assert.ok(Math.max(...twists) > 0.15 && Math.min(...twists) < -0.15)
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
  assert.ok(poseOf(leap.a).jump > 0.15)
  leap.advance(0.4)
  assert.equal(leap.a.x, 19)
  assert.equal(leap.p.hp, 100)
  const { game, p, a, advance } = duel(4)
  advance(0.53)
  const before = a.action.time
  game.damage(a, 42, p)
  assert.equal(a.interrupted.time, before)
  assert.equal(a.action, null)
  advance(0.12)
  assert.ok(impactFrame(a.impact).recoil > 0)
  assert.ok(a.interrupted.weight > 0 && a.interrupted.weight < 1)
  assert.ok(a.z < 7)
  advance(0.36)
  assert.equal(a.interrupted, null)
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
  a.hp = 100
  a.x += 0.27
  game.random = () => 1
  game.shoot(p, weapons.Revolver)
  const hit = a.impact
  const trail = game.events.find((e) => e.type === 'trail')
  assert.ok(Math.abs(Math.sin(hit.angle) - trail.dx) < 1e-9)
  assert.ok(trail.dx < 0 && trail.slope > 0)
  assert.equal(hit.lethal, true)
  assert.equal(p.kills, 1)
  assert.ok(hit.front < -0.99 && hit.spin < -0.2)
  assert.equal(impactFrame(hit).tip, 0)
  assert.ok(hit.duration < 0.4)
  advance(0.04)
  assert.ok(impactFrame(hit).recoil > 0.9)
  advance(0.1)
  const midway = impactFrame(hit)
  assert.ok(midway.buckle > 0.8 && midway.tip > 0 && midway.tip < 0.5)
  advance(0.17)
  assert.ok(impactFrame(hit).bounce > 0)
  advance(0.1)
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
      // Leave room for both the slide and a full body length away from the pistol rack.
      Object.assign(a, { x: 19, z: 10, hp: 100, dead: 0 })
      game.damage(a, 140, p, angle)
      const hit = a.impact
      assert.equal(hit.deflect, 0)
      for (let i = 0; i < rate; i++) game.pursue(a, [p], 1 / rate)
      assert.ok(Math.abs(a.x - 19 - Math.sin(angle) * hit.travel) < 1e-9)
      assert.ok(Math.abs(a.z - 10 - Math.cos(angle) * hit.travel) < 1e-9)
    }
  }
})

test('a wall shortens knockback and redirects the landing without reversing the initial impulse', () => {
  const { game, a, p, advance } = duel()
  a.x = 24.46
  game.damage(a, a.hp, p, Math.PI / 2)
  const hit = a.impact
  assert.ok(hit.travel > 0 && hit.travel < 0.21)
  assert.equal(impactFrame(hit).side, 1)
  advance(1)
  const { side, front } = impactFrame(hit)
  assert.ok(a.x > 24.46 && !game.solid(a.x, a.z))
  assert.ok(Math.abs(side) < 0.01)
  assert.ok(!game.solid(a.x + side * 1.75, a.z + front * 1.75))
})

test('the neck and jaw repeat their bite without returning to idle', () => {
  const { a } = duel(0)
  const spec = attacks.bite
  const at = (time) => {
    a.action = { kind: 'bite', time, hand: 1 }
    return poseOf(a)
  }
  const wind = at(spec.wind)
  const contact = at(spec.wind + spec.drive)
  const clamp = at(spec.wind + spec.drive + 0.055)
  const pull = at(spec.wind + spec.drive + 0.115)
  const rest = at(spec.wind + spec.drive + spec.rest)
  assert.ok(wind.jaw > 0.62 && clamp.jaw < 0.08)
  assert.ok(contact.reach > wind.reach + 0.075)
  assert.ok(pull.lean < contact.lean && pull.twist > contact.twist)
  assert.ok(rest.jaw > 0.05 && rest.jaw < 0.22)
  assert.equal(sample(a).motion, 'Bite')
  const period = spec.wind + spec.drive + spec.rest - spec.grip
  const next = at(spec.wind + period)
  assert.ok(next.jaw > 0.62 && next.reach < contact.reach - 0.075)
})

const instances = new WeakMap()
function sample(a) {
  if (!instances.has(a)) instances.set(a, actorFor(a))
  const actor = instances.get(a)
  actor.update(a, a.clock)
  actor.root.position.set(0, 0, 0)
  actor.root.rotation.y = 0
  actor.root.updateMatrixWorld()
  return actor
}
function poseOf(a) {
  const actor = sample(a)
  return {
    mode: a.style.name,
    jaw: actor.jaw.rotation.x,
    twist: actor.body.rotation.y,
    lean: actor.body.rotation.x,
    nod: actor.head.rotation.x,
    reach: actor.head.getWorldPosition(new Vector3()).z,
    jump: actor.pelvis.position.y - 0.88,
    crouch: 0.88 - actor.pelvis.position.y,
  }
}
function armProbe(s) {
  return (a) => {
    const limb = sample(a).limbs.find((l) => l.s === s)
    return {
      wrist: limb.hand.getWorldPosition(new Vector3()),
      tip: limb.knuckles.localToWorld(new Vector3(-s * 0.02, -0.07, 0)),
      upper: limb.arm.quaternion.clone(),
      curl: -s * limb.knuckles.rotation.z,
    }
  }
}

test('both claws accelerate through the target, close and follow through across the body', () => {
  for (const style of [2, 5]) {
    const { a } = duel(style)
    const kind = a.style.attack,
      spec = attacks[kind]
    for (const s of [-1, 1]) {
      const probe = armProbe(s)
      const at = (offset) => {
        a.action = { kind, time: spec.wind + spec.drive + offset, hand: s, span: spec.start - spec.travel }
        return probe(a)
      }
      const wind = at(-spec.drive),
        before = at(-0.04),
        hit = at(0),
        after = at(0.06)
      assert.ok(s * wind.wrist.x > 0.36 && s * before.wrist.x > 0.12)
      assert.ok(Math.abs(hit.wrist.x) < 0.125 && hit.tip.z > 0.81)
      assert.ok(s * after.wrist.x < -0.22)
      assert.ok(hit.curl > wind.curl + 0.6)
      assert.ok(before.tip.distanceTo(after.tip) / 0.1 > 4)
      if (kind === 'rake') assert.ok(wind.wrist.y - after.wrist.y > 0.42)
    }
  }
})

test('the runner holds both wrists out through changes in stride and height', () => {
  const { a, advance } = duel(1, 7)
  advance(0.84)
  const hands = [-1, 1].map((s) => ({ s, probe: armProbe(s), levels: [] }))
  for (let i = 0; i < 94; i++) {
    advance(dt)
    assert.ok(!a.action && a.runBlend > 0.93)
    for (const { s, probe, levels } of hands) {
      const { wrist } = probe(a, 0.94 + 0.035 * Math.sin(i * 0.17))
      levels.push(wrist.y)
      assert.ok(wrist.z > 0.72 && wrist.x * s > 0.2)
    }
  }
  for (const { levels } of hands) assert.ok(Math.max(...levels) - Math.min(...levels) < 0.02)
  for (let i = 0; i < 180 && !a.action?.resolved; i++) advance(dt)
  assert.equal(a.action?.kind, 'tackle')
  assert.ok(a.action.resolved)
  for (const { probe } of hands) {
    const { wrist } = probe(a)
    assert.ok(wrist.z > 0.58 && wrist.y > 1.1)
  }
})

test('both hands close before the jaw and stay on the shoulders across bite cycles', () => {
  const { a } = duel(0)
  const { wind, drive, start, travel } = attacks.bite
  const left = armProbe(-1),
    right = armProbe(1)
  const at = (offset) => {
    a.action = { kind: 'bite', time: wind + drive + offset, hand: 1, span: start - travel }
    return [right(a), left(a)]
  }
  const caught = attacks.bite.grip - wind - drive
  const reach = at(caught - 0.13)
  const grip = at(caught)
  assert.ok(reach.every((h, i) => h.wrist.z < grip[i].wrist.z - 0.03))
  for (let t = caught; t < 3; t += dt) {
    const hands = at(t)
    for (const [i, hand] of hands.entries()) {
      assert.ok(hand.curl > 0.55)
      assert.ok(hand.wrist.z > 0.6)
      assert.ok(hand.wrist.distanceTo(grip[i].wrist) < 0.07)
    }
    assert.ok(hands[0].wrist.x - hands[1].wrist.x > 0.4)
  }
})

test('six attacks transition without elbow flips or wrist jumps, even at point blank range', () => {
  for (const [style, { attack: kind }] of behaviours.entries()) {
    const { a } = duel(style)
    const { wind, drive, rest } = attacks[kind]
    for (const s of [-1, 1]) {
      const probe = armProbe(s)
      a.action = { kind, time: 0, hand: 1, span: 0.57 }
      let prev = probe(a)
      for (let t = dt; t < wind + drive + rest; t += dt) {
        a.clock += dt
        a.action.time = t
        const next = probe(a)
        assert.ok(next.upper.angleTo(prev.upper) < 0.32, kind)
        assert.ok(next.wrist.distanceTo(prev.wrist) < 0.13, kind)
        prev = next
      }
    }
  }
})

test('a short lunge uses the full drive time and a hammer reaches the target at maximum range', () => {
  const { a, advance } = duel(3, 0.87)
  const { wind, drive } = attacks.pounce
  advance(wind + drive / 2)
  assert.ok(Math.abs(8 - a.z - 0.72) < 0.02)
  advance(drive / 2 + dt)
  assert.ok(Math.abs(8 - a.z - 0.57) < 0.001)
  const hammer = attacks.hammer
  const brute = duel(4, hammer.start - 0.001)
  brute.advance(hammer.wind + hammer.drive + dt)
  for (const s of [-1, 1]) {
    const { tip } = armProbe(s)(brute.a)
    const gap = brute.p.z - brute.a.z - tip.z
    assert.ok(gap < 0.16 && gap > -0.16)
  }
})

test('a shambler swipes at arm’s length and grips with both hands before opening its jaw up close', () => {
  const { game, a, p } = duel(0, 1.24)
  game.started = true
  const hits = []
  let hasGrip = false
  for (let frame = 0; frame < 2.8 * 120; frame++) {
    game.tick(dt)
    if (p.grabbedBy && !hasGrip) {
      assert.equal(p.grabbedBy, a)
      assert.equal(a.action.kind, 'bite')
      assert.ok(poseOf(a).jaw < 0.22)
      for (const s of [-1, 1]) {
        const hand = armProbe(s)(a)
        assert.ok(hand.curl > 0.55 && Math.abs(hand.wrist.z - (p.z - a.z)) < 0.12)
      }
      hasGrip = true
    }
    if (poseOf(a).jaw > 0.6) assert.ok(hasGrip)
    for (const e of game.events.splice(0)) if (e.type === 'hurt') hits.push(e.kind)
  }
  assert.ok(hasGrip)
  assert.deepEqual(hits, ['hook', 'bite'])
  assert.equal(p.hp, 100 - attacks.hook.damage - attacks.bite.damage)
  assert.equal(p.grabbedBy, a)
})

test('one grip survives bite damage, invincibility and repeated use until the victim falls', () => {
  for (const hz of [30, 90, 144]) {
    const { game, a, p } = duel(0, 0.82)
    game.started = true
    game.tick(1 / hz)
    const first = a.action
    const hurt = []
    let grabs = 0,
      position
    for (let i = 1; i < 6 * hz && p.hp > 0; i++) {
      game.tick(1 / hz, [{ use: true }])
      for (const event of game.events.splice(0)) {
        if (event.type === 'grab') grabs++
        if (event.type === 'hurt') hurt.push(game.elapsed)
      }
      if (!p.hp) break
      assert.equal(a.action, first)
      if (grabs) assert.equal(p.grabbedBy, a)
      if (hurt.length) {
        position ??= a.z
        assert.equal(a.z, position)
      }
    }
    assert.equal(grabs, 1)
    assert.equal(hurt.length, 5)
    for (let i = 1; i < hurt.length; i++) assert.ok(Math.abs(hurt[i] - hurt[i - 1] - 1.02) <= 1 / hz + 1e-8)
    assert.equal(p.hp, 0)
    assert.equal(p.grabbedBy, null)
    assert.equal(game.end, 'fallen')
  }
})

test('moving away at the original struggle speeds releases the hold before or after a bite and permits a fresh catch', () => {
  for (const input of [{ dx: 1 }, { dz: 1, run: true }]) {
    const { game, a, p } = duel(0, 0.78)
    game.started = true
    const elapsed = input.run ? 1.1 : 0.35
    for (let f = 0; f < elapsed / dt; f++) game.tick(dt)
    assert.equal(p.grabbedBy, a)
    assert.equal(game.interaction(p), undefined)
    const { x, z, hp } = p
    game.tick(dt, [input])
    assert.ok(Math.abs(Math.hypot(p.x - x, p.z - z) - dt * (input.run ? 1.635 : 1.146)) < 1e-8)
    for (let i = 0; i < 50 && p.grabbedBy; i++) game.tick(dt, [input])
    assert.equal(p.grabbedBy, null)
    const before = p.x
    game.tick(dt, [{ dx: 1 }])
    assert.ok(Math.abs(p.x - before - dt * 1.8) < 1e-8)
    Object.assign(p, { x, z })
    for (let i = 0; i < 72; i++) game.tick(dt)
    assert.equal(p.hp, hp)
    assert.equal(p.grabbedBy, null)
    for (let i = 0; i < 90; i++) game.tick(dt)
    assert.equal(p.grabbedBy, a)
    assert.equal(game.events.filter((e) => e.type === 'grab').length, 2)
  }
})

test('hitting the attacker after its second bite cancels the rest of the hold', () => {
  const { game, a, p } = duel(0, 0.78)
  game.started = true
  for (let i = 0; i < 240; i++) game.tick(dt)
  assert.equal(p.hp, 56)
  assert.equal(p.grabbedBy, a)
  game.damage(a, 37, p)
  assert.equal(p.grabbedBy, null)
  for (let i = 0; i < 120; i++) game.tick(dt)
  assert.equal(p.hp, 56)
})

test('a missed reach, a stagger and a lethal shot all prevent a delayed bite', () => {
  for (const damage of [0, 20, 140]) {
    const { game, a, p, advance } = duel(0, 0.76)
    if (!damage) {
      advance(0.22)
      p.x += 0.52
      advance(0.1)
      p.x -= 0.52
    } else {
      advance(0.42)
      assert.equal(p.grabbedBy, a)
      game.damage(a, damage, p)
    }
    assert.equal(p.grabbedBy, null)
    advance(0.62)
    assert.equal(p.hp, 100)
    assert.ok(!game.events.some((e) => e.type === 'hurt'))
  }
})

test('short claw and bite lunges pivot on fixed feet, then recover without a forward kick', () => {
  for (const range of [0.84, 1.24])
    for (const hz of [30, 90, 144]) {
      const { game, a, p } = duel(0, range)
      const spec = range < 0.86 ? attacks.bite : attacks.hook
      const start = a.z
      let plants
      for (let i = 0; i < (spec.wind + spec.drive + spec.rest) * hz; i++) {
        game.pursue(a, [p], 1 / hz)
        const feet = sample(a).limbs.map((l) => l.foot.getWorldPosition(new Vector3()))
        for (const foot of feet) {
          assert.ok(Math.abs(foot.z) < 0.28)
          assert.ok(foot.y < 0.21)
        }
        const t = a.action?.time
        if (t >= spec.wind && t <= spec.wind + spec.drive) {
          plants ??= feet.map((f) => [f.x, f.z])
          assert.ok(feet.every((f, i) => Math.hypot(f.x - plants[i][0], f.z - plants[i][1]) < 0.13))
        }
      }
      assert.ok(plants && a.z > start + 0.09)
      assert.ok(sample(a).limbs.some((l) => l.foot.getWorldPosition(new Vector3()).y < 0.11))
    }
})

test('runner catches the shoulders at speed, snaps its jaw and recoils on contact', () => {
  const { a, p, game, advance } = duel(1, 1.77)
  const hands = [-1, 1].map(armProbe)
  a.runBlend = 1
  advance(0.18)
  assert.ok(poseOf(a).crouch > 0.15)
  for (const hand of hands) assert.ok(Math.abs(hand(a).wrist.x) > 0.36)
  advance(0.17)
  const open = poseOf(a)
  const z = a.z
  assert.ok(open.jaw > 0.7)
  assert.equal(p.hp, 100)
  for (const hand of hands) assert.ok(Math.abs(hand(a).wrist.x) < 0.3)
  advance(4 * dt)
  assert.ok(a.z - z > 0.12)
  assert.equal(p.hp, 79)
  assert.ok(!p.grabbedBy)
  assert.ok(p.tackleHit.strength > 0.99)
  assert.equal(p.tackleHit.angle, 0)
  advance(0.05)
  const shut = poseOf(a)
  assert.ok(shut.jaw < 0.05 && shut.nod - open.nod > 0.23)
  for (const hand of hands) assert.ok(hand(a).curl > 0.9)
  advance(0.56)
  assert.equal(game.events.filter((e) => e.type === 'hurt').length, 1)
  for (let i = 0; i < 70; i++) game.player(p, {}, dt)
  assert.equal(p.tackleHit, null)
  assert.deepEqual([p.x, p.z, p.angle], [19, 8, Math.PI])
})

test('a missed tackle completes its GLB without a hit reaction or a second bite', () => {
  const miss = duel(1, 1.76)
  const hit = duel(1, 1.76)
  for (const d of [miss, hit]) d.advance(0.22)
  miss.p.x += 1.35
  for (const d of [miss, hit]) d.advance(0.28)
  assert.equal(sample(miss.a).motion, 'Tackle')
  assert.equal(sample(hit.a).motion, 'Tackle')
  assert.equal(miss.a.x, 19)
  miss.p.x = 19
  miss.advance(0.55)
  assert.equal(miss.p.hp, 100)
  assert.ok(!miss.p.tackleHit)
  assert.ok(!miss.game.events.some((e) => e.type === 'hurt'))
})

test('tackle keeps the feet under or behind the hips and scales impact with actual travel', () => {
  for (const fps of [30, 90, 144]) {
    for (const distance of [0.67, 1.77]) {
      const { game, a, p } = duel(1, distance)
      for (let i = 0; i < 0.69 * fps; i++) {
        game.pursue(a, [p], 1 / fps)
        for (const f of sample(a).limbs.map((l) => l.foot.getWorldPosition(new Vector3()))) {
          assert.ok(Math.abs(f.z) < 0.21)
        }
      }
      assert.ok(sample(a).limbs.some((l) => l.foot.getWorldPosition(new Vector3()).y < 0.11))
      assert.ok(distance < 1 ? p.tackleHit.strength < 0.55 : p.tackleHit.strength > 0.99)
      assert.ok(Math.abs(p.z - a.z - Math.max(0.57, distance - 1.06)) < 1e-6)
      assert.equal(p.hp, 79)
    }
  }
})
