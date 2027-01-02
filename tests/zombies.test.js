import test from 'node:test'
import assert from 'node:assert/strict'
import { Game, distance } from '../src/game.js'
import { library, actorFor } from './rig.js'
import { behaviours, extraClips } from '../src/modules/zombie/registry.js'
import { noise, perceive } from '../src/modules/zombie/ai/perception.js'
import { settings, configure } from '../src/modules/zombie/settings/settings.js'
import { spawnTests, clearTests } from '../src/modules/zombie/settings/testing.js'
import { startAttack } from '../src/modules/zombie/combat/infected.js'
import { animationState } from '../src/modules/zombie/animation/state.js'
import { capture } from '../src/modules/combat/targeting.js'
import { classify } from '../src/modules/zombie/combat/injury.js'

function encounter(style = 0, alert = false) {
  const g = new Game(() => 0.5, { library })
  const p = g.players[0]
  g.started = true
  Object.assign(p, { x: 19, z: 12, weapon: 'Shotgun' })
  const a = g.spawn(19, 8, alert, style, 0, 0)
  return { g, p, a }
}
test('six independent behaviours select baked variants and share contact time with the animation', () => {
  let count = 0
  for (const [index, b] of behaviours.entries()) {
    const { p, a } = encounter(index)
    const clips = library.get(b.id).clips
    count += clips.size
    assert.equal(a.style, b)
    for (const id of Object.keys(extraClips)) assert.ok(clips.has(id))
    for (const clip of [b.clip, ...b.variants.map((v) => v.clip)]) {
      startAttack(a, p, 0.72, true)
      const act = a.action
      assert.ok(act)
      act.time = b.spec.wind + b.spec.drive
      const pose = animationState(a, 0, clips, library.get('biter').clips)
      assert.equal(pose.clip.name, clip)
      assert.ok(
        Math.abs(pose.phase - (b.attack === 'bite' ? 0.47 : act.time / (act.time + b.spec.rest))) < 0.001,
      )
      a.action = null
    }
  }
  assert.equal(count, 123)
})
test('field of view, occlusion, attenuated sound and last known positions', () => {
  const { g, p, a } = encounter()
  a.pose.aim = Math.PI
  assert.equal(perceive(g, a, [p]), undefined)
  p.pose.vz = 3
  assert.equal(perceive(g, a, [p]), undefined)
  assert.equal(a.memory.z, 12)
  p.pose.vz = 0
  a.pose.aim = 0
  assert.equal(perceive(g, a, [p]), p)
  g.blocks = [[17, 10, 22, 11]]
  p.z = 15
  assert.equal(perceive(g, a, [p]), undefined)
  assert.equal(a.memory.z, 12)
  noise(g, p, 10)
  assert.equal(a.memory.z, 12)
  noise(g, p, 14)
  assert.equal(a.memory.z, 15)
  a.clock += 13
  perceive(g, a, [p])
  assert.equal(a.alert, false)
  assert.equal(a.memory, null)
})
test('all five hit levels, temporary fall and recovery, dual leg injury and ground attack', () => {
  const { g, a, p } = encounter()
  assert.deepEqual(
    [0.12, 0.6, 1, 1.8].map((power) => classify({ ...a }, { power })),
    ['flinch', 'recoil', 'stagger', 'down'],
  )
  assert.equal(classify(a, { lethal: true }), 'death')
  const tick = () => g.pursue(a, [p], 1 / 90)
  const states = new Set()
  g.damage(a, 50, p, Math.PI, 0, 1)
  for (let i = 0; i < 235; i++) {
    tick()
    states.add(a.state)
  }
  for (const s of ['fall', 'down', 'rise', 'chase']) assert.ok(states.has(s), s)
  assert.equal(a.recovery, null)
  for (const side of [-1, 1])
    g.damage(a, 45, p, Math.PI, 0, 9, { part: 'leg', side, hits: [{ side, part: 'leg', damage: 45 }] })
  for (let i = 0; i < 95; i++) tick()
  assert.ok(a.crawling)
  assert.ok(a.rig.skull.y < 0.7)
  p.z = a.z + 0.8
  p.x = a.x
  for (let i = 0; i < 90 && !a.action; i++) tick()
  assert.equal(a.action?.clip, 'GroundStrike')
  for (let i = 0; i < 45; i++) tick()
  assert.ok(p.hp < 100)
  g.damage(a, 800, p, 0, 0, 1)
  assert.equal(a.state, 'dead')
  assert.ok(a.ragdoll)
})
test('all six skinned ground sequences keep knees, feet and palms above the floor', () => {
  for (let i = 0; i < 6; i++) {
    const { g, a } = encounter(i)
    for (let n = 0; n <= 232; n++) {
      a.recovery = { time: n / 100 }
      g.character(a).syncPose()
      for (const [name, v] of Object.entries(a.rig))
        assert.ok(v.y > -0.01, a.style.id + ' ' + name + ' ' + n + ' ' + v.y)
    }
  }
})
test('settings are independent, keep health fractions, work on future spawns and clear only test actors', () => {
  const { g, p, a } = encounter()
  a.hp = 250
  configure(g, 'biter', { health: 1000, attack: false })
  assert.equal(a.hp, 500)
  assert.equal(settings({ runner: { speed: 999 } }).runner.speed, 2)
  assert.equal(g.zombieSettings.runner.health, 500)
  assert.equal(spawnTests(g.zombies, null, 6), 6)
  assert.equal(g.enemies[1].hp, 1000)
  assert.equal(new Set(g.enemies.slice(1).map((b) => b.style)).size, 6)
  const b = g.enemies[1]
  b.action = { target: p, kind: 'bite' }
  p.grabbedBy = b
  g.damage(g.enemies[2], 2000, p)
  assert.equal(p.kills, 0)
  clearTests(g.zombies)
  assert.equal(p.grabbedBy, null)
  assert.deepEqual(g.enemies, [a])
})
test('separation resolves overlapping bodies and distant entities sleep without losing injuries', () => {
  const { g, a, p } = encounter(0, true)
  const b = g.spawn(a.x, a.z, true, 1, 1, 0)
  g.tick(1 / 90)
  assert.ok(distance(a, b) > 0.001)
  p.x = 200
  a.hp = 200
  g.tick(1 / 90)
  assert.ok(a.alert && !a.dormant)
  // A remembered target remains active until the pursuit expires.
  a.expires = a.clock
  g.tick(1 / 90)
  assert.ok(!a.alert)
  const old = a.x
  for (let i = 0; i < 30; i++) g.tick(1 / 90)
  assert.ok(a.dormant)
  assert.equal(a.x, old)
  p.x = 19
  g.tick(1 / 90)
  assert.ok(!a.dormant)
  assert.equal(a.hp, 200)
})
test('reused renderer clears the death pose, supports scale and matches a fresh hit snapshot', () => {
  const { g, a, p } = encounter()
  const actor = actorFor(a)
  actor.advance(0, 0)
  g.damage(a, 800, p)
  g.pursue(a, [p], 0.1)
  actor.advance(0.1, 0)
  const b = g.spawn(19, 9, true, 0, 1, 0)
  actor.recycle(b)
  actor.advance(0.1, 0)
  const rig = capture(actor)
  for (const key in rig) assert.ok(rig[key].distanceTo(b.rig[key]) < 1e-5, key)
  actor.dispose()
})

test('attack speed moves the contact frame and impact controls change impulse and sliding separately', () => {
  const { g, a, p } = encounter(4, true)
  p.z = a.z + 1
  configure(g, 'brute', { attackRate: 2, damage: 0.5 })
  for (let i = 0; i < 36; i++) g.pursue(a, [p], 1 / 90)
  assert.equal(p.hp, 100)
  assert.equal(a.state, 'attack')
  g.pursue(a, [p], 0.02)
  assert.equal(p.hp, 84)
  const flight = (slide, impulse) => {
    const { g, a, p } = encounter()
    configure(g, 'biter', { slide, impulse })
    g.damage(a, 700, p, 0, 0, 2)
    const initial = a.impact.momentum
    for (let i = 0; i < 180; i++) g.pursue(a, [p], 1 / 90)
    return [initial, a.z]
  }
  const short = flight(0.5, 1),
    long = flight(2, 1),
    light = flight(0.5, 0.5)
  assert.equal(short[0], long[0])
  assert.ok(long[1] > short[1])
  assert.equal(light[0] * 2, short[0])
})
