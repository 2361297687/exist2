import test from 'node:test'
import assert from 'node:assert/strict'
import { Vector3 } from 'three'
import { Game, weapons } from '../src/game.js'
import { landingPose, restingHeight, release } from '../src/fallPose.js'
import { impactFrame } from '../src/impact.js'
import { startPose } from '../src/motion.js'

function rangeTest() {
  const g = new Game(() => 0.5)
  const p = g.players[0]
  const a = g.spawn(19, 6, true, 0)
  a.angle = 0
  a.pose = startPose(a)
  function shoot(weapon, range, hp = 1) {
    const w = weapons[weapon]
    Object.assign(p, { weapon, ammo: 10, x: 19, z: 6 + (w.muzzle ?? 0) + range, angle: Math.PI })
    Object.assign(a, { x: 19, z: 6, hp, dead: 0, impact: null })
    g.shoot(p, w)
    assert.ok(a.impact, weapon)
    return a.impact
  }
  return { g, a, p, shoot }
}

test('all guns impart progressively less knockback as muzzle distance increases', () => {
  const { g, a, p, shoot } = rangeTest()
  for (const [name, w] of Object.entries(weapons)) {
    if (w.melee) continue
    const inside = shoot(name, -0.32)
    assert.equal(inside.range, 0)
    let last = Infinity
    for (const range of [0, 1, 4, 10, 17]) {
      const h = shoot(name, range)
      assert.ok(Math.abs(h.range - range) < 1e-8, name)
      assert.equal(a.hp, 1 - w.damage)
      assert.ok(h.travel > 0 && h.travel < last && h.travel < 1.5, name)
      if (range === 0) assert.ok(Math.abs(h.travel - inside.travel) < 1e-8)
      last = h.travel
      for (let i = 0; i < 120; i++) g.pursue(a, [p], 1 / 120)
      assert.ok(Math.abs(6 - a.z - h.travel) < 1e-8)
    }
    assert.ok(inside.travel > 2 * last)
  }
})

test('point blank shotgun pellets produce one bounded knockback, while melee ignores range', () => {
  const { a, p, shoot } = rangeTest()
  const shotgun = shoot('Shotgun', 0, 100)
  assert.equal(p.kills, 1)
  assert.equal(a.hp, 100 - 3 * weapons.Shotgun.damage)
  assert.ok(shotgun.travel > 1.3 && shotgun.travel < 1.5)
  assert.ok(shotgun.travel > shoot('Revolver', 0).travel)
  for (const weapon of ['Bat', 'Fire axe']) {
    const near = shoot(weapon, 0.72)
    const far = shoot(weapon, 1.9)
    assert.equal(near.range, null)
    assert.equal(near.travel, far.travel)
  }
  const graze = shoot('Pistol', 0.3, 100)
  assert.ok(!graze.lethal && graze.travel > shoot('Pistol', 12, 100).travel)
})

test('impact strength controls flight, knee flexion, arm spread and settling', () => {
  const { shoot } = rangeTest()
  const near = shoot('Revolver', 0.1),
    far = shoot('Revolver', 14)
  const early = (hit) => impactFrame({ ...hit, time: 0.2 })
  assert.ok(near.duration < far.duration)
  for (const key of ['lift', 'tip', 'slide']) assert.ok(early(near)[key] > early(far)[key], key)
  const hard = landingPose(near),
    soft = landingPose(far)
  assert.ok(hard.limbs.some((l, i) => l.shin.angleTo(soft.limbs[i].shin) > 0.35))
  assert.ok(hard.limbs.some((l, i) => l.arm.angleTo(soft.limbs[i].arm) > 0.54))
  assert.ok(release(0.5, hard.limbs[0].legDelay) !== release(0.5, hard.limbs[1].legDelay))
  assert.deepEqual(landingPose(near), hard)
  for (const hit of [near, far]) {
    const settled = impactFrame({ ...hit, time: hit.duration })
    assert.deepEqual(settled, impactFrame({ ...hit, time: hit.duration + 1 }))
    assert.equal(settled.slide, 1)
    assert.equal(settled.bounce, 0)
  }
})

test('a strike and a change of supporting leg produce different rests at the same range', () => {
  const { a, shoot } = rangeTest()
  a.pose.load = 0.89
  a.action = { hand: 1, kind: 'hook', time: 0.3 }
  const left = landingPose(shoot('Rifle', 4))
  a.pose.load = -0.89
  a.action = { hand: -1, kind: 'hook', time: 0.3 }
  const right = landingPose(shoot('Rifle', 4))
  assert.ok(left.limbs[0].thigh.angleTo(right.limbs[0].thigh) > 0.2)
  assert.ok(left.limbs[0].arm.angleTo(right.limbs[0].arm) > 0.4)
})

test('resting joints stay above the floor for frontal, rear and oblique hits', () => {
  const { shoot } = rangeTest()
  for (const weapon of ['SMG', 'Revolver', 'Shotgun']) {
    const hit = shoot(weapon, weapon === 'SMG' ? 13 : 0.42)
    for (let i = 0; i < 32; i++) {
      const side = Math.sin((i * Math.PI) / 16),
        front = Math.cos((i * Math.PI) / 16)
      const normal = new Vector3(side, 0, front)
      const height = restingHeight(side)
      const { body, limbs } = landingPose({ ...hit, side, front, phase: i * 0.47 })
      for (const [j, limb] of limbs.entries()) {
        const s = j ? 1 : -1
        const descend = (q, length) => new Vector3(0, -length, 0).applyQuaternion(q).dot(normal)
        const knee = height - s * 0.094 * side - descend(limb.thigh, 0.43)
        const ankle = knee - descend(limb.thigh.clone().multiply(limb.shin), 0.43)
        const shoulder = height - new Vector3(s * 0.207, 0.388, 0).applyQuaternion(body).dot(normal)
        const arm = body.clone().multiply(limb.arm)
        const elbow = shoulder - descend(arm, 0.302)
        const wrist = elbow - descend(arm.multiply(limb.fore), 0.324)
        assert.ok(Math.min(knee, ankle, elbow, wrist) > 0.07)
        assert.ok(wrist < 0.125 && ankle < 0.17)
      }
    }
  }
})
