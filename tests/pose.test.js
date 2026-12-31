import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, MeshBasicMaterial, Quaternion, Vector3 } from 'three'
import { Game, weapons } from '../src/game.js'
import { attacks } from '../src/infected.js'

// Actor creates two canvas decals at import; pose tests only need the skeleton.
const ctx = new Proxy({}, { get: () => () => ctx })
globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
const { Actor } = await import('../src/actors.js')
delete globalThis.document
const dt = 1 / 120
const neutral = new Quaternion()
function actorFor(a) {
  return new Actor(new Group(), a, false, new MeshBasicMaterial())
}
function assertHinges(actor) {
  for (const l of actor.limbs) {
    assert.ok(l.shin.rotation.x > 0 && l.shin.rotation.x <= 2.15)
    assert.ok(l.fore.rotation.x < 0 && l.fore.rotation.x > -2.56, actor.weapon + ' ' + l.fore.rotation.x)
    for (const joint of [l.shin, l.fore]) {
      assert.ok(Math.abs(joint.rotation.y) + Math.abs(joint.rotation.z) < 1e-6)
    }
    assert.ok(l.hand.quaternion.angleTo(neutral) < 1.02)
  }
}
test('standing, walking, running and swinging with all equipment keep elbows and knees hinged', () => {
  for (const weapon of [null, ...Object.keys(weapons)]) {
    const g = new Game(() => 0.5)
    const p = g.players[0]
    Object.assign(p, { weapon, ammo: 5 })
    const actor = actorFor(p)
    for (let k = 0; k < 240; k++) {
      g.player(
        p,
        {
          dx: k > 25 ? 1 : 0,
          angle: 1.83 + Math.sin(k / 34) * 2.6,
          run: k > 100,
          pressed: k === 60 || k === 104,
        },
        dt,
      )
      actor.update(p, k * dt)
      assertHinges(actor)
    }
    actor.dispose()
  }
})
test('all six attacks carry wrist and ankle orientation into the first frame of a fatal hit', () => {
  for (let style = 0; style < 6; style++) {
    const g = new Game(() => 0.5)
    const a = g.spawn(19, 12, true, style, style, 0)
    const actor = actorFor(a)
    const kind = a.style.attack
    const { wind, drive } = attacks[kind]
    a.action = { kind, hand: 1, span: 0.7, travel: 0.1, gripX: 0, gripZ: 0.7, time: 0 }
    for (let t = 0; t < wind + drive; t += dt) {
      a.action.time = t
      actor.update(a, t)
      assertHinges(actor)
    }
    const before = actor.limbs.map((l) => [l.hand.quaternion.clone(), l.foot.quaternion.clone()])
    const p = g.players[0]
    p.weapon = 'Rifle'
    g.damage(a, 600, p, Math.PI / 2, 0, 4, { part: 'chest', point: a.rig.sternum, range: 4 })
    actor.update(a, wind + drive)
    for (const [i, l] of actor.limbs.entries()) {
      assert.ok(l.hand.quaternion.angleTo(before[i][0]) < 1e-6)
      assert.ok(l.foot.quaternion.angleTo(before[i][1]) < 1e-6)
    }
    for (let k = 1; k <= 120; k++) {
      g.pursue(a, [p], dt)
      actor.update(a, wind + drive + k * dt)
      assert.ok(actor.head.quaternion.angleTo(neutral) <= 0.681)
      assert.ok(actor.head.getWorldPosition(new Vector3()).toArray().every(Number.isFinite))
    }
    assert.ok(a.ragdoll.landed)
    actor.dispose()
  }
})

test('nonlethal swipes tilt the player along the attack without changing aim or feet', () => {
  const g = new Game()
  const a = g.players[0]
  const actor = actorFor(a)
  const neutralPose = () => new Vector3(0, 1, 0).applyQuaternion(actor.body.quaternion)
  actor.update(a, 0)
  const start = neutralPose()
  for (const angle of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) {
    a.hit = 0.55
    a.fall = a.angle + angle
    actor.update(a, 0)
    const response = neutralPose().sub(start)
    assert.ok(response.dot(new Vector3(Math.sin(angle), 0, Math.cos(angle))) > 0.14)
    assert.ok(a.pose.feet.every((f) => f.contact))
    assert.equal(a.pose.aim, a.angle)
  }
  actor.dispose()
})
