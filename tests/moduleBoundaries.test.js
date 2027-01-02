import { weaponClips } from '../src/modules/weapon/registry.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve, relative, dirname } from 'node:path'
import { Group } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { HumanoidAssets } from '../src/modules/character/assets.js'
import { PlayerView } from '../src/modules/player/rendering/PlayerView.js'
import { PlayerSystem } from '../src/modules/player/PlayerSystem.js'
import { playerClips, playerSkins } from '../src/modules/player/configs/models.js'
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

test('role modules never import each other or the game and shared modules only depend on lower layers', () => {
  const allowed = {
    entity: [],
    collision: [],
    navigation: [],
    world: ['collision', 'navigation'],
    map: [],
    animation: [],
    combat: ['collision'],
    physics: [],
    character: ['combat', 'physics'],
    weapon: ['animation', 'character', 'combat'],
    player: ['collision', 'entity', 'weapon', 'combat', 'physics', 'character', 'animation'],
    zombie: ['navigation', 'collision', 'entity', 'combat', 'physics', 'character', 'animation'],
  }
  for (const [name, others] of Object.entries(allowed)) {
    const dir = 'modules/' + name
    for (const path of readdirSync(resolve(root, dir), { recursive: true })) {
      if (!path.endsWith('.js')) continue
      const file = dir + '/' + path
      for (const dep of edges(file)) {
        if (['player', 'zombie', 'world'].includes(name) && dep === 'spatial.js') continue
        if (/^modules\/weapon\/(rendering|effects)\//.test(file) && ['art.js', 'surfaces.js'].includes(dep))
          continue
        assert.ok(
          [name, ...others].some((layer) => dep.startsWith('modules/' + layer + '/')),
          file + ' -> ' + dep,
        )
      }
    }
  }
})
test('player controller and player animation can load without any zombie module', () => {
  const files = new Set(['modules/player/PlayerSystem.js'])
  for (const file of files) {
    assert.ok(
      file === 'spatial.js' ||
        /^modules\/(player|collision|entity|weapon|animation|character|combat|physics)\//.test(file),
      file,
    )
    if (file.endsWith('.js')) for (const dep of edges(file)) files.add(dep)
  }
  assert.ok(files.has('modules/animation/index.js'))
  assert.ok(files.has('modules/combat/ballistics.js'))
})
test('players move, fire, reload and revive without a map, browser or enemies', () => {
  const world = new PlayerSystem({ solid: (x) => x < 0 })
  assert.equal(world.spawn({ x: -1, z: 0 }), undefined)
  const first = world.spawn({ x: 0, z: 0, weapon: 'Pistol' })
  const second = world.spawn({ x: 2, z: 0 })
  assert.equal(world.character(first).behavior, 'survivor')
  assert.equal(world.character(second).behavior, 'partner')
  assert.equal(world.spawn({ x: 1, z: 1 }), undefined)
  const full = first.ammo
  for (let i = 0; i < 90; i++) world.update(1 / 90, [{ dz: 1 }, { dz: 1, run: true }])
  assert.ok(first.z > 1.8 && first.z < 2)
  assert.ok(second.z > 3.7 && second.z < 4.3)
  world.update(1 / 90, [{ pressed: true }])
  assert.equal(first.ammo, full - 1)
  assert.ok(world.events.some((e) => e.type === 'shot'))
  world.update(1 / 90, [{ reload: true }])
  assert.ok(first.loading > 0)
  for (let i = 0; i < 270; i++) world.update(1 / 90)
  assert.equal(first.ammo, full)
  second.hp = 0
  world.update(1 / 90)
  world.character(second).revive()
  assert.equal(second.hp, 55)
  assert.equal(second.dead, 0)
})

test('a player can hit a supplied target with no zombie registry or Game instance', () => {
  const target = { x: 0, z: 4, hp: 100 }
  const hits = []
  const world = new PlayerSystem({
    targets: () => [target],
    damage: (...hit) => hits.push(hit),
    random: () => 0.5,
  })
  const actor = world.spawn({ x: 0, z: 0, angle: 0, weapon: 'Pistol' })
  world.update(1 / 90, [{ pressed: true }])
  assert.equal(hits.length, 1)
  assert.equal(hits[0][0], target)
  assert.ok(hits[0][1] > 0)
  assert.equal(hits[0][2], actor)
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
function modelLibrary(t, files, contract) {
  globalThis.self = globalThis
  globalThis.createImageBitmap = async (blob) => ({ size: blob.size })
  t.after(() => {
    delete globalThis.self
    delete globalThis.createImageBitmap
  })
  const loader = new GLTFLoader()
  return new HumanoidAssets(Object.fromEntries(files.map((f) => [f, f])), contract, {
    async loadAsync(path) {
      return loader.parseAsync(Uint8Array.from(readFileSync(path)).buffer, '')
    },
  })
}

test('both player models provide animated muzzle poses without loading a zombie GLB', async (t) => {
  const ids = Object.keys(playerSkins)
  const files = ids.map((id) => `src/modules/player/models/${id}.glb`)
  const library = modelLibrary(t, files, () => ({ required: playerClips, weaponClips }))
  await Promise.all(ids.map((id) => library.load(id)))
  const world = new PlayerSystem({ library })
  const actors = ids.map((_, x) => world.spawn({ x, z: 0, weapon: 'Rifle' }))
  world.update(1 / 90, [{ dx: 1 }, { dz: 1 }])
  for (const a of actors) {
    const { origin, direction } = world.character(a).barrel()
    assert.ok(origin.y > 0 && Math.abs(direction.length() - 1) < 1e-6)
  }
  const [first] = actors
  const before = { pose: first.pose, ammo: first.ammo, weapon: first.weapon }
  const stale = world.changeSkin(first, 'survivor')
  assert.equal(await world.changeSkin(first, 'partner'), true)
  assert.equal(await stale, false)
  assert.equal(world.character(first).behavior, 'survivor')
  assert.equal(first.skin, 'partner')
  assert.equal(first.pose, before.pose)
  assert.equal(first.weapon, before.weapon)
  assert.equal(first.ammo, before.ammo)
  assert.equal(library.get('biter'), undefined)
})

test('zombie GLBs, six hit rigs and skin state work without any player asset, Game or DOM', async (t) => {
  const files = behaviours.map(({ id }) => `src/modules/zombie/types/${id}/${id}.glb`)
  const library = modelLibrary(t, files, (id) => ({ required: requiredClips(id), weaponClips: new Set() }))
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

test('player view releases both players on restart and leaves other actors alone', () => {
  const original = new PlayerSystem()
  const first = original.spawn({ x: 0, z: 0 })
  const second = original.spawn({ x: 1, z: 0 })
  const replacement = new PlayerSystem()
  const next = replacement.spawn({ x: 0, z: 0 })
  const unrelated = {}
  const actors = new Map([[unrelated, {}]])
  const disposed = []
  const view = new PlayerView((player, partner) => ({
    partner,
    advance() {},
    dispose() {
      disposed.push(player)
    },
  }))
  view.sync(original, actors)
  assert.equal(actors.get(second).partner, true)
  view.sync(replacement, actors)
  assert.deepEqual(disposed, [first, second])
  assert.equal(original.character(first).renderer, null)
  assert.deepEqual([...actors.keys()], [unrelated, next])
})

test('each renderer depends only on its own role, shared layers and rendering utilities', () => {
  for (const role of ['player', 'zombie']) {
    const name = role === 'player' ? 'PlayerRenderer' : 'ZombieRenderer'
    const files = new Set([`modules/${role}/rendering/${name}.js`])
    for (const file of files) {
      assert.ok(
        file.startsWith('modules/' + role + '/') ||
          (role === 'player' && file.startsWith('modules/weapon/')) ||
          /^modules\/(animation|character|combat|physics)\//.test(file) ||
          ['art.js', 'surfaces.js', 'spatial.js'].includes(file),
        name + ' -> ' + file,
      )
      if (file.endsWith('.js')) for (const dep of edges(file)) files.add(dep)
    }
    assert.ok(files.has('modules/character/rendering/BaseRenderer.js'))
    assert.ok(files.has('modules/character/skin.js'))
  }
})

test('the shared renderer and skin loader can load without role catalogs or the game scene', () => {
  const files = new Set([
    'modules/character/rendering/BaseRenderer.js',
    'modules/character/rendering/shadow.js',
    'modules/character/assets.js',
  ])
  for (const file of files) {
    assert.ok(file.startsWith('modules/character/'), file)
    for (const dep of edges(file)) files.add(dep)
  }
  assert.ok(!readdirSync(root).includes('characters'))
})

test('weapon simulation has no dependency on a specific owner, target, DOM or scene', () => {
  const files = new Set(['modules/weapon/WeaponSystem.js'])
  for (const file of files) {
    assert.match(file, /^modules\/(weapon|character|combat|collision|animation)\//)
    assert.doesNotMatch(file, /\/(rendering|effects)\//)
    if (file.endsWith('.js')) for (const dep of edges(file)) files.add(dep)
  }
  assert.ok(files.has('modules/combat/ballistics.js'))
  assert.ok(files.has('modules/weapon/animation/weaponPaths.json'))
})

test('the world and level data have no transitive game, actor, UI or renderer dependencies', () => {
  const entries = ['modules/world/WorldSystem.js', 'levels/nightService.js']
  for (const entry of entries) {
    const files = new Set([entry])
    for (const path of files) {
      const code = readFileSync(resolve(root, path), 'utf8')
      assert.doesNotMatch(code, /(?:from\s*|import\s*\(?\s*)['"][^.]/)
      for (const dep of edges(path)) {
        assert.ok(
          dep.startsWith('modules/world/') ||
            dep.startsWith('modules/navigation/') ||
            dep.startsWith('modules/collision/') ||
            dep === 'spatial.js',
          path + ' -> ' + dep,
        )
        files.add(dep)
      }
    }
  }
})

test('map queries and chunk lifetimes require no renderer, actors, level or DOM', () => {
  const files = new Set(['modules/map/MapSystem.js', 'modules/map/ChunkStream.js'])
  for (const path of files) {
    assert.match(path, /^modules\/map\/[^/]+\.js$/)
    const code = readFileSync(resolve(root, path), 'utf8')
    assert.doesNotMatch(code, /(?:from\s*|import\s*\(?\s*)['"][^.]|\b(?:document|window)\./)
    for (const dep of edges(path)) files.add(dep)
  }
  assert.ok(files.has('modules/map/ChunkIndex.js'))
})

test('the entity system is pure JS and independent of gameplay, rendering and the DOM', () => {
  const files = new Set(['modules/entity/EntitySystem.js'])
  for (const path of files) {
    assert.match(path, /^modules\/entity\//)
    const code = readFileSync(resolve(root, path), 'utf8')
    assert.doesNotMatch(code, /(?:from\s*|import\s*\(?\s*)['"][^.]|\b(?:document|window)\./)
    for (const dep of edges(path)) files.add(dep)
  }
})

test('collision queries are standalone, with Three.js restricted to the two 3D adapters', () => {
  const dir = 'modules/collision'
  for (const name of readdirSync(resolve(root, dir))) {
    const file = dir + '/' + name
    const code = readFileSync(resolve(root, file), 'utf8')
    assert.doesNotMatch(code, /\b(?:document|window)\./)
    if (!['CoverSystem.js', 'SurfaceContacts.js'].includes(name)) {
      assert.doesNotMatch(code, /(?:from\s*|import\s*\(?\s*)['"][^.]/)
      for (const dep of edges(file)) assert.doesNotMatch(dep, /\/(?:CoverSystem|SurfaceContacts)\.js$/)
    }
  }
})

test('navigation and local avoidance use only internal JS modules with no actor, scene or world dependency', () => {
  const dir = 'modules/navigation'
  for (const path of readdirSync(resolve(root, dir))) {
    const file = dir + '/' + path
    const code = readFileSync(resolve(root, file), 'utf8')
    assert.doesNotMatch(code, /(?:from\s*|import\s*\(?\s*)['"][^.]|\b(?:document|window)\./)
    for (const dep of edges(file)) assert.ok(dep.startsWith(dir + '/'), file + ' -> ' + dep)
  }
})
