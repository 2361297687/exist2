import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { AnimationMixer, Group, LoopOnce } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { dress } from '../src/people.js'

test('portable skins accept both sets of clips and preserve the gameplay rig', async (t) => {
  // The Node test checks the embedded image bytes, not browser image decoding.
  globalThis.self = globalThis
  globalThis.createImageBitmap = async (blob) => ({ size: blob.size })
  t.after(() => {
    delete globalThis.self
    delete globalThis.createImageBitmap
  })
  const clips = []
  const skins = []
  for (const [path, variant] of [
    ['player/survivor', -1],
    ['zombies/biter', 0],
  ]) {
    const bytes = await readFile(new URL('../models/' + path + '.glb', import.meta.url))
    const gltf = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '')
    const mesh = gltf.scene.children.find((c) => c.isSkinnedMesh)
    const rig = dress(new Group(), undefined, variant)
    assert.ok(mesh.material.map.image.size > 0)
    assert.equal(mesh.geometry.index.count, rig.geometry(false).index.count)
    assert.deepEqual(
      mesh.skeleton.bones.map((b) => b.name),
      rig.model.skeleton.bones.map((b) => b.name),
    )
    for (const [i, b] of mesh.skeleton.bones.entries()) {
      if (i) assert.equal(b.parent.name, rig.model.skeleton.bones[i].parent.name)
    }
    skins.push({ scene: gltf.scene, mesh })
    clips.push(...gltf.animations)
  }
  assert.equal(clips.length, 11)
  for (const { scene, mesh } of skins) {
    const mixer = new AnimationMixer(scene)
    let grip
    for (const clip of clips) {
      assert.ok(clip.validate())
      const action = mixer.clipAction(clip).setLoop(LoopOnce, 1)
      action.clampWhenFinished = true
      action.play()
      for (let i = 0; i <= 10; i++) {
        mixer.setTime((i * clip.duration) / 10)
        scene.updateMatrixWorld(true)
        mesh.computeBoundingBox()
        const { min, max } = mesh.boundingBox
        assert.ok(
          min.y > -0.15 && min.y < 0.15 && max.y > 1 && max.y < 2.1,
          clip.name + ' ' + min.y + ' ' + max.y,
        )
        if (clip.name === 'Grab' && i === 10) grip = mesh.skeleton.bones.map((b) => b.matrixWorld.clone())
        if (clip.name === 'Bite' && i === 0) {
          for (const [n, b] of mesh.skeleton.bones.entries()) {
            assert.ok(b.matrixWorld.elements.every((v, k) => Math.abs(v - grip[n].elements[k]) < 1e-5))
          }
        }
      }
      action.stop()
    }
  }
})
