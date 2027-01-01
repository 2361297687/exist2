import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Group, Matrix4, PerspectiveCamera, Ray, Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { CharacterAssets } from '../src/characters/model/characterAssets.js'
import { infectedSkins, skinNames, attackClip } from '../src/characters/configs/characterIds.js'
import { validateHuman } from '../src/modules/character/humanoid.js'
import { Game } from '../src/game.js'
import { attacks } from '../src/modules/zombie/combat/infected.js'
import { Crowd } from '../src/modules/zombie/rendering/crowd.js'

// Load the shipping GLBs. Node only needs stubs for the image and decal surfaces.
globalThis.self = globalThis
globalThis.createImageBitmap = async (b) => ({ size: b.size })
const ctx = new Proxy({}, { get: () => () => ctx })
globalThis.document = { createElement: () => ({ getContext: () => ctx }) }
const { CharacterRenderer } = await import('../src/characters/rendering/characterRenderer.js')
delete globalThis.document
const files = Object.keys(skinNames).map((id) =>
  infectedSkins.includes(id) ? `src/modules/zombie/types/${id}/${id}.glb` : `src/modules/player/models/${id}.glb`,
)
const loader = new GLTFLoader()
let reads = 0
const library = new CharacterAssets(Object.fromEntries(files.map((path) => [path, path])), {
  async loadAsync(path) {
    reads++
    return loader.parseAsync(Uint8Array.from(await readFile(path)).buffer, '')
  },
  parseAsync: loader.parseAsync.bind(loader),
})
await Promise.all(Object.keys(skinNames).flatMap((id) => [library.load(id), library.load(id)]))
const make = (a, scene = new Group()) => new CharacterRenderer(scene, a, false, library)
test('all GLBs pass the rig contract, deduplicate in-flight loads and share LOD attributes', async () => {
  assert.equal(reads, 8)
  for (const asset of library.loaded.values()) {
    const full = asset.geometry(),
      far = asset.geometry(true)
    assert.equal(far, asset.geometry(true))
    assert.equal(full.attributes.skinWeight, far.attributes.skinWeight)
    assert.ok(far.index.count < full.index.count * 0.5)
  }
  const { gltf } = library.get('partner')
  const bone = gltf.scene.getObjectByName('head')
  bone.name = 'renamed'
  assert.throws(() => validateHuman(gltf), /关节/)
  bone.name = 'head'
  const file = new File([await readFile(files[0])], 'custom.glb')
  const id = await library.importSkin(file)
  assert.ok(library.get(id).material.isMeshStandardMaterial)
  await assert.rejects(library.importSkin(new File(['not-a-glb'], 'bad.glb')))
})
test('live skin changes preserve player reload, gun attachment, pose and state, latest selection wins', async () => {
  const g = new Game(),
    p = g.players[0]
  Object.assign(p, { weapon: 'Rifle', ammo: 3, hp: 65 })
  const c = make(p)
  g.player(p, { reload: true }, 0.01)
  c.advance(0.01, 0)
  const { loading, refill, pose } = p
  const { grip, muzzle, model } = c
  assert.ok(loading > 0 && muzzle)
  const stale = c.setSkin('runner')
  const latest = c.setSkin('partner')
  assert.equal(await stale, false)
  assert.equal(await latest, true)
  assert.equal(c.skin, 'partner')
  assert.equal(c.behavior, 'survivor')
  assert.equal(c.grip, grip)
  assert.equal(c.model, model)
  assert.equal(c.muzzle, muzzle)
  assert.equal(p.refill, refill)
  assert.equal(p.pose, pose)
  assert.deepEqual([p.hp, p.ammo, p.loading], [65, 3, loading])
  c.dispose()
})
test('all six attack timelines survive retargeting, held grabs and fatal knockback', async () => {
  for (const [i, id] of infectedSkins.entries()) {
    const game = new Game(() => 0.5, { library })
    const a = game.spawn(19, 12, true, i, i, 0),
      p = game.players[0],
      c = make(a)

    const kind = a.style.attack
    const act = (a.action = {
      kind,
      hand: 1,
      span: 0.7,
      travel: 0.1,
      gripX: 0,
      gripZ: 0.74,
      time: 0.14,
      target: p,
    })
    c.advance(0.14, 8)
    assert.equal(c.motion, kind === 'bite' ? 'Grab' : attackClip[kind])
    act.time = attacks[kind].wind
    if (kind === 'bite') p.grabbedBy = a
    game.character(a).syncPose()
    c.advance(0.5, 8)
    const rig = a.rig
    await c.setSkin('partner')
    assert.equal(a.rig, rig)
    assert.equal(c.behavior, id)
    assert.equal(a.action, act)
    if (kind === 'bite') assert.equal(p.grabbedBy, a)
    c.advance(0.51, 8)
    assert.equal(c.motion, kind === 'bite' ? 'Bite' : attackClip[kind])
    assert.ok(Object.values(rig).every((v) => v.toArray().every(Number.isFinite)))
    const ray = new Ray(rig.skull.clone().add(new Vector3(0, 1, 0)), new Vector3(0, -1, 0))
    assert.ok(
      game
        .character(a)
        .contacts(ray, 3)
        .some((h) => h.region === 'head'),
    )
    p.weapon = 'Rifle'
    game.damage(a, 600, p, Math.PI / 2, 0, 4, { part: 'chest', point: rig.sternum, range: 4 })
    c.advance(0.53, 8)
    const ragdoll = a.ragdoll
    const start = ragdoll.targets.waist.x
    for (let k = 1; k < 121; k++) {
      game.pursue(a, [p], 1 / 120)
      c.advance(0.53 + k / 120, 8)
      if (k === 8) await c.setSkin('brute')
    }
    assert.equal(a.ragdoll, ragdoll)
    assert.ok(ragdoll.targets.waist.x > start + 0.1)
    assert.ok(ragdoll.landed)
    c.dispose()
  }
})
test('instance palette matches individual bone poses, movement bypasses idle throttling and impacts unbatch', () => {
  const g = new Game(Math.random, { library }),
    scene = new Group(),
    crowd = new Crowd(scene)
  const actors = [19, 20].map((x) => make(g.spawn(x, 12, true, 0, 0, 0), scene))
  const camera = new PerspectiveCamera(45, 1, 0.1, 50)
  camera.position.set(19, 1, 20)
  camera.updateMatrixWorld()
  for (const c of actors) c.advance(1, 15)
  const a = actors[0].entity,
    x = a.rig.skull.x
  assert.equal(actors[0].nextPose, 1 + 1 / 12)
  g.move(a, 0.12, 0, 0.01)
  actors[0].advance(1.01, 15)
  assert.ok(Math.abs(a.rig.skull.x - x - 0.12) < 1e-5)
  assert.equal(actors[0].nextPose, 0)
  crowd.draw(actors, camera)
  assert.deepEqual(crowd.stats, { batches: 1, instances: 2 })
  const { batch } = crowd.groups.values().next().value
  for (const [i, c] of actors.entries()) {
    const { bones, boneInverses } = c.model.skeleton
    for (const [j, bone] of bones.entries()) {
      const world = new Matrix4()
      batch.mesh.getMatrixAt(i, world)
      world
        .multiply(new Matrix4().fromArray(batch.palette.image.data, (i * bones.length + j) * 16))
        .multiply(boneInverses[j].clone().invert())
      assert.ok(world.elements.every((v, k) => Math.abs(v - bone.matrixWorld.elements[k]) < 1e-5))
    }
  }
  const version = batch.palette.version
  g.move(a, 0.05, 0, 0.002)
  actors[0].advance(1.012, 15)
  crowd.draw(actors, camera)
  assert.ok(batch.palette.version > version)
  const afterMove = batch.palette.version
  actors[1].advance(1.013, 15)
  crowd.draw(actors, camera)
  assert.equal(batch.palette.version, afterMove)
  crowd.draw([...actors].reverse(), camera)
  assert.ok(batch.palette.version > afterMove)
  g.damage(a, 5, g.players[0], 0, 0, 2)
  actors[0].advance(1.02, 15)
  crowd.draw(actors, camera)
  assert.equal(batch.mesh.visible, false)
  assert.ok(actors.every((c) => c.model.visible))
  for (const c of actors) c.dispose()
})
test('forward locomotion switches from walking to running, retaining live weapon alignment and directional movement', async () => {
  const game = new Game(),
    p = game.players[0],
    c = make(p)
  game.solid = () => false
  const angle = p.angle
  for (let i = 0; i < 145; i++) {
    game.player(p, { angle, dx: Math.sin(angle), dz: Math.cos(angle), run: i > 60 }, 1 / 120)
    c.advance(i / 120, 0)
    if (i === 45) assert.equal(c.motion, 'Walk')
    for (const b of c.model.skeleton.bones) assert.ok(b.quaternion.toArray().every(Number.isFinite))
  }
  assert.equal(c.motion, 'Run')
  assert.ok(Math.abs(Math.hypot(p.drive.x, p.drive.z) - 4.3) < 1e-6)
  p.weapon = 'Rifle'
  c.advance(1.22, 0)
  assert.ok(c.barrel().direction.toArray().every(Number.isFinite))
  c.dispose()
})
