import test from 'node:test'
import assert from 'node:assert/strict'
import { Ray, Vector3 } from 'three'
import { Game, weapons } from '../src/game.js'
import { actorFor, library } from './rig.js'
import { capture } from '../src/characters/combat/targeting.js'
import { attacks } from '../src/characters/combat/infected.js'

test('all six variants have animated hit zones and simulate death without a draw call', () => {
  for (let i = 0; i < 6; i++) {
    const game = new Game(() => 0.5, { library })
    const p = game.players[0]
    const a = game.spawn(19, 12, true, i, i, 0)
    const body = game.character(a)
    assert.equal(body, game.character(a))
    const before = a.rig.skull.clone()
    const kind = a.style.attack
    a.action = { kind, time: attacks[kind].wind, hand: 1, span: 0.7 }
    body.syncPose()
    assert.ok(before.distanceTo(a.rig.skull) > 0.001)
    const ray = new Ray(a.rig.skull.clone().add(new Vector3(0, 1, 0)), new Vector3(0, -1, 0))
    assert.ok(body.contacts(ray, 3).some((h) => h.region === 'head'))
    game.character(p).equip('Rifle')
    body.takeDamage(600, p, Math.PI / 2, 0, 4, { part: 'head', point: a.rig.skull, range: 4 })
    assert.ok(a.ragdoll)
    const x = a.x
    for (let n = 0; n < 150; n++) body.updateInfected([p], 1 / 120)
    assert.ok(a.ragdoll.landed && a.x > x + 0.1)
  }
})
test('render LOD, skin changes and disposal cannot move or clear simulation hit zones', async () => {
  const game = new Game(() => 0.5, { library })
  const a = game.spawn(19, 12, true, 1, 1, 0)
  const actor = actorFor(a)
  const p = game.players[0]
  actor.advance(0, 15)
  const initial = a.rig.skull.clone()
  game.pursue(a, [p], 1 / 120)
  const position = a.rig.skull.clone()
  assert.ok(position.distanceTo(initial) > 0.0001)
  actor.advance(1 / 120, 15)
  assert.equal(actor.nextPose, 1 / 12)
  await actor.setSkin('partner')
  actor.advance(1 / 60, 0)
  const rendered = capture(actor)
  for (const key in rendered) assert.ok(rendered[key].distanceTo(a.rig[key]) < 1e-5, key)
  actor.dispose()
  assert.deepEqual(a.rig.skull, position)
  game.pursue(a, [p], 1 / 120)
  assert.ok(a.rig.skull.distanceTo(position) > 0.0001)
})
test('simulation muzzle agrees with the held mesh for every firearm before and during motion', () => {
  const game = new Game(() => 0.5, { library })
  const p = game.players[0],
    controller = game.character(p)
  const actor = actorFor(p)
  for (const [name, w] of Object.entries(weapons)) {
    if (w.melee) continue
    controller.equip(name)
    for (let i = 0; i < 60; i++) {
      game.tick(1 / 120, [{ angle: i * 0.07, dx: i > 5 ? 1 : 0, run: i > 24, sight: { slope: 0.12 } }])
      const muzzle = controller.barrel()
      actor.advance(game.elapsed, 0)
      const visual = actor.barrel()
      for (const k of ['origin', 'direction'])
        assert.ok(muzzle[k].distanceTo(visual[k]) < 1e-5, name + ' ' + k)
    }
  }
  actor.dispose()
})
