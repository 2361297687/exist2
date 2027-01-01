import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve, relative, dirname } from 'node:path'
import { Group } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { HumanoidAssets } from '../src/modules/character/assets.js'
import { ZombieSystem } from '../src/modules/zombie/ZombieSystem.js'
import { behaviours, requiredClips } from '../src/modules/zombie/registry.js'
import { ZombieView } from '../src/modules/zombie/rendering/ZombieView.js'

const root = resolve('src')
function edges(file) {
  const code = readFileSync(resolve(root, file), 'utf8')
  return [...code.matchAll(/(?:\bfrom\s*|\bimport\s*\(?\s*)['"](\.[^'"]+)['"]/g)].map(([, name]) =>
    relative(root, resolve(root, dirname(file), name)),
  )
}

test('shared modules only depend on lower layers and zombie code never imports the host', () => {
  const allowed = {
    animation: [],
    combat: [],
    physics: [],
    character: ['combat', 'physics'],
    zombie: ['combat', 'physics', 'character', 'animation'],
  }
  for (const [name, others] of Object.entries(allowed)) {
    const dir = 'modules/' + name
    for (const path of readdirSync(resolve(root, dir), { recursive: true })) {
      if (!path.endsWith('.js')) continue
      const file = dir + '/' + path
      for (const dep of edges(file)) {
        if (name === 'zombie' && dep === 'spatial.js') continue
        assert.ok(
          [name, ...others].some((layer) => dep.startsWith('modules/' + layer + '/')),
          file + ' -> ' + dep,
        )
      }
    }
  }
})
test('player controller and player animation can load without any zombie module', () => {
  const files = new Set(['characters/playerController.js', 'characters/animation/poseSampler.js'])
  for (const file of files) {
    assert.ok(!file.startsWith('modules/zombie/'), file)
    if (file.endsWith('.js')) for (const dep of edges(file)) files.add(dep)
  }
  assert.ok(files.has('modules/animation/index.js'))
  assert.ok(files.has('modules/combat/ballistics.js'))
})
test('empty-world API supports ID lookup, interrupts a grip on removal and expires a corpse', () => {
  const source = { x: 0, z: 0.72, hp: 100, kills: 0 }
  const sim = new ZombieSystem({ players: [source] })
  const a = sim.spawn('biter', { x: 0, z: 0, facing: 0, alert: true })
  for (let i = 0; i < 40; i++) sim.update(1 / 90)
  assert.equal(source.grabbedBy, a)
  assert.equal(sim.remove(a.id), true)
  assert.equal(source.grabbedBy, null)
  assert.equal(sim.remove(a.id), false)
  const b = sim.spawn('runner', { x: 1, z: 3 })
  assert.notEqual(a.id, b.id)
  assert.equal(sim.applyHit(a.id, { amount: 700, source }), false)
  assert.equal(sim.applyHit(b.id, { amount: 700, source }), true)
  assert.equal(source.kills, 1)
  assert.ok(b.impact.lethal)
  for (let i = 0; i < 2800; i++) sim.update(1 / 90, [])
  assert.equal(sim.enemies.length, 0)
  assert.equal(sim.character(b.id), undefined)
})
test('zombie GLBs, six hit rigs and skin state work without any player asset, Game or DOM', async (t) => {
  globalThis.self = globalThis
  globalThis.createImageBitmap = async (blob) => ({ size: blob.size })
  t.after(() => {
    delete globalThis.self
    delete globalThis.createImageBitmap
  })
  const files = behaviours.map(({ id }) => `src/modules/zombie/types/${id}/${id}.glb`)
  const loader = new GLTFLoader()
  const library = new HumanoidAssets(
    Object.fromEntries(files.map((f) => [f, f])),
    (id) => ({ required: requiredClips(id), weaponClips: new Set() }),
    {
      async loadAsync(path) {
        return loader.parseAsync(Uint8Array.from(readFileSync(path)).buffer, '')
      },
    },
  )
  await Promise.all(behaviours.map((b) => library.load(b.id)))
  assert.equal(library.get('survivor'), undefined)
  const source = { x: 0, z: 4, hp: 100 }
  const sim = new ZombieSystem({ library, players: [source] })
  const actors = behaviours.map((b, i) => sim.spawn(b.id, { x: i, z: 0, facing: 0, alert: true }))
  sim.update(1 / 90)
  for (const a of actors) assert.ok(a.rig.skull.y > 1)
  const runner = actors[1]
  sim.applyHit(runner.id, { amount: 8, source })
  const { impact, hp, style } = runner
  assert.equal(await sim.changeSkin(runner.id, 'brute'), true)
  assert.equal(runner.skin, 'brute')
  assert.equal(runner.hp, hp)
  assert.equal(runner.style, style)
  assert.equal(runner.impact, impact)
  const pending = sim.changeSkin(runner.id, 'weaver')
  sim.remove(runner.id)
  assert.equal(await pending, false)
  assert.equal(runner.skin, 'brute')
})
test('a new world cannot inherit the preceding actor or skin even when the spawn ID matches', () => {
  const scene = new Group(),
    actors = new Map(),
    view = new ZombieView(scene, (entity, skin) => ({
      entity,
      skin: skin ?? entity.style.id,
      behavior: entity.style.id,
      root: new Group(),
      request: 0,
      recycle(a) {
        this.entity = a
      },
      advance() {},
      dispose() {
        this.disposed = true
      },
    }))
  const old = new ZombieSystem(),
    next = new ZombieSystem()
  const a = old.spawn('runner', { x: 0, z: 0 }),
    b = next.spawn('runner', { x: 2, z: 0 })
  view.sync(old, actors, 0, 30)
  const instance = actors.get(a)
  view.sync(next, actors, 0, 30)
  assert.equal(old.character(a).renderer, null)
  assert.equal(next.character(a), undefined)
  assert.equal(actors.get(b), instance)
  assert.equal(instance.entity, b)
  assert.equal(actors.has(a), false)
})
