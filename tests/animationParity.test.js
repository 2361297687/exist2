import test from 'node:test'
import assert from 'node:assert/strict'
import { AnimationMixer, LoopOnce, Matrix4 } from 'three'
import { actorFor, library } from './rig.js'
import { Game } from '../src/game.js'
import { boneNames } from '../src/characters/model/humanoid.js'
import { attacks } from '../src/characters/combat/infected.js'
import { sampleClip } from '../src/characters/animation/animationLayers.js'
import { startPose } from '../src/characters/movement/motion.js'

// Deliberately independent playback paths: the lab uses AnimationMixer,
// gameplay samples at the absolute simulation phase.
function reference(asset, clip) {
  const mixer = new AnimationMixer(asset.gltf.scene)
  const action = mixer.clipAction(clip).setLoop(LoopOnce, 1)
  action.clampWhenFinished = true
  action.play()
  const keys = [...boneNames]
  if (clip.tracks.some((t) => t.name === 'weaponSocket.position')) keys.push('weaponSocket')
  return (actor, t) => {
    mixer.setTime(t * clip.duration)
    asset.gltf.scene.updateMatrixWorld(true)
    actor.root.updateMatrixWorld(true)
    const local = new Matrix4().copy(actor.pivot.matrixWorld).invert()
    for (const key of keys) {
      const world = new Matrix4().multiplyMatrices(local, actor.nodes[key].matrixWorld)
      const ref = asset.gltf.scene.getObjectByName(key).matrixWorld
      assert.ok(
        world.elements.every((v, k) => Math.abs(v - ref.elements[k]) < 0.00001),
        asset.id + ' ' + clip.name + ' ' + key + ' at ' + t,
      )
    }
  }
}
test('all shipped GLB tracks match independent Three.js playback across the entire clip', () => {
  const actor = actorFor(new Game().players[0])
  let count = 0
  for (const asset of library.loaded.values())
    for (const clip of asset.clips.values()) {
      const check = reference(asset, clip)
      for (let i = 0; i <= 60; i++) {
        sampleClip(actor.nodes, clip, i / 60)
        check(actor, i / 60)
      }
      count++
    }
  assert.equal(count, 181)
  actor.dispose()
})
for (const [id, names] of [
  ['survivor', ['Idle', 'Walk', 'Run', 'PistolAim', 'BatSwing', 'Hit', 'Resist']],
  ['biter', ['Idle', 'Walk', 'Claw', 'Grab', 'Bite']],
]) {
  for (const name of names)
    test('game controller matches original GLB · ' + id + ' ' + name, () => {
      const game = new Game()
      const a = id === 'biter' ? game.spawn(19, 12, true, 0, 0, 0) : game.players[0]
      a.angle = 0
      a.pose = startPose(a)
      const asset = library.get(id),
        clip = asset.clips.get(name),
        actor = actorFor(a)
      const check = reference(asset, clip)
      for (let i = 0; i < 48; i++) {
        const u = (i + 0.5) / 48,
          t = u * clip.duration
        a.clock = t
        if (name === 'Walk' || name === 'Run')
          Object.assign(a.pose, {
            moving: true,
            runWeight: Number(name === 'Run'),
            phase: (u + 0.5) % 1,
            vz: 4,
            front: 1,
          })
        if (name === 'PistolAim') a.weapon = 'Pistol'
        if (name === 'BatSwing')
          Object.assign(a, { weapon: 'Bat', swing: { kind: 'sweep', time: u, duration: 1, heading: 0 } })
        if (name === 'Hit') {
          a.fall = 0
          a.hit = 0.55 * (1 - u)
        }
        if (name === 'Resist') a.grabbedBy = { action: { time: attacks.bite.grip + 1.02 * u } }
        if (name === 'Claw') a.action = { kind: 'hook', hand: -1, time: 0.85 * u }
        if (name === 'Grab') a.action = { kind: 'bite', time: attacks.bite.grip * u }
        if (name === 'Bite') a.action = { kind: 'bite', time: attacks.bite.grip + 1.02 * u }
        actor.advance(t, 0)
        assert.equal(actor.motion, name)
        assert.ok(!actor.mirrored)
        if (['Walk', 'Run', 'Idle', 'PistolAim', 'Hit', 'Grab'].includes(name))
          assert.ok(Math.abs(actor.motionPhase - u) < 1e-6)
        check(actor, actor.motionPhase)
      }
      actor.dispose()
    })
}

test('all locomotion tracks close at the loop boundary without a pose jump', () => {
  for (const asset of library.loaded.values())
    for (const clip of asset.clips.values()) {
      if (!/Walk|Run/.test(clip.name)) continue
      for (const track of clip.tracks) {
        const end = track.values.slice(-track.getValueSize())
        const error = (sign) => Math.hypot(...end.map((v, k) => v - sign * track.values[k]))
        // Opposite unit quaternions describe the same rotation.
        const delta = track.getValueSize() === 4 ? Math.min(error(1), error(-1)) : error(1)
        assert.ok(delta < 0.0001, [asset.id, clip.name, track.name, delta].join())
      }
    }
})
