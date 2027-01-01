import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { AnimationMixer, Group, LoopOnce, Quaternion, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { rigFor } from './rig.js'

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
    ['../src/modules/zombie/types/biter/biter', 0],
  ]) {
    const bytes = await readFile(new URL('../models/' + path + '.glb', import.meta.url))
    const gltf = await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer, '')
    const mesh = gltf.scene.children.find((c) => c.isSkinnedMesh)
    const rig = rigFor(new Group(), variant)
    assert.ok(mesh.material.isMeshStandardMaterial)
    for (const map of [mesh.material.map, mesh.material.normalMap, mesh.material.roughnessMap]) {
      assert.ok(map.image.size > 0)
    }
    assert.equal(mesh.material.roughnessMap, mesh.material.metalnessMap)
    const { tangent, uv } = mesh.geometry.attributes
    for (let i = 0; i < uv.count; i++) {
      assert.ok(uv.getX(i) >= 0 && uv.getX(i) <= 1 && uv.getY(i) >= 0 && uv.getY(i) <= 1)
      assert.ok(Math.abs(new Vector3().fromBufferAttribute(tangent, i).length() - 1) < 1e-5)
      assert.equal(Math.abs(tangent.getW(i)), 1)
    }
    assert.equal(mesh.geometry.index.count, rig.geometry(false).index.count)
    assert.deepEqual(
      mesh.skeleton.bones.map((b) => b.name),
      rig.model.skeleton.bones.map((b) => b.name),
    )
    for (const [i, b] of mesh.skeleton.bones.entries()) {
      if (i) assert.equal(b.parent.name, rig.model.skeleton.bones[i].parent.name)
    }
    skins.push({ scene: gltf.scene, mesh })
    if (variant < 0) clips.push(gltf.animations.find((c) => c.name === 'Run'))
    clips.push(...gltf.animations.slice(0, variant < 0 ? 6 : 5))
  }
  assert.equal(clips.length, 12)
  for (const { scene, mesh } of skins) {
    const mixer = new AnimationMixer(scene)
    let grip
    for (const clip of clips) {
      assert.ok(clip.validate())
      const action = mixer.clipAction(clip).setLoop(LoopOnce, 1)
      action.clampWhenFinished = true
      action.play()
      const first = [],
        palms = []
      const heights = []
      const socket = scene.getObjectByName('weaponSocket')
      const hands = [-1, 1].map((s) => scene.getObjectByName('knuckles' + s))
      for (let i = 0; i <= 60; i++) {
        mixer.setTime((i * clip.duration) / 60)
        scene.updateMatrixWorld(true)
        const phase = i / 60
        heights.push(scene.getObjectByName('pelvis').position.y)
        for (const [n, b] of mesh.skeleton.bones.entries()) {
          if (!i) first.push(b.matrixWorld.clone())
          if (i === 60 && clip.name !== 'Grab') {
            assert.ok(
              b.matrixWorld.elements.every((v, k) => Math.abs(v - first[n].elements[k]) < 1e-5),
              clip.name + ' seam ' + b.name,
            )
          }
          if (/^(hand|head)/.test(b.name))
            assert.ok(b.quaternion.angleTo(new Quaternion()) < 0.85, clip.name + ' ' + b.name)
          if (/^shin/.test(b.name)) assert.ok(b.rotation.x > 0 && b.rotation.x < 2.2)
          if (/^fore/.test(b.name)) assert.ok(b.rotation.x < 0 && b.rotation.x > -2.5)
        }
        for (const [j, hand] of hands.entries()) {
          const point = hand.getWorldPosition(new Vector3())
          if (!i) palms.push(point.clone())
          if (clip.name === 'Bite')
            assert.ok(point.distanceTo(palms[j]) < 0.004, 'lost shoulder contact at ' + phase)
          if (clip.name === 'BatSwing' || clip.name === 'PistolAim') {
            socket.worldToLocal(point)
            assert.ok(Math.hypot(point.x, point.z) < 0.05, 'lost grip ' + clip.name)
          }
        }
        if (i % 6) continue
        mesh.computeBoundingBox()
        const { min, max } = mesh.boundingBox
        assert.ok(
          min.y > -0.15 && min.y < 0.15 && max.y > 1 && max.y < 2.1,
          clip.name + ' ' + min.y + ' ' + max.y,
        )
        if (clip.name === 'Grab' && i === 60) grip = mesh.skeleton.bones.map((b) => b.matrixWorld.clone())
        if (clip.name === 'Bite' && i === 0) {
          for (const [n, b] of mesh.skeleton.bones.entries()) {
            assert.ok(b.matrixWorld.elements.every((v, k) => Math.abs(v - grip[n].elements[k]) < 1e-5))
          }
        }
      }
      const rise = Math.max(...heights) - Math.min(...heights)
      if (clip.name === 'Run') assert.ok(rise > 0.045)
      if (clip.name === 'Walk') assert.ok(rise > 0.031)
      action.stop()
    }
  }
})
