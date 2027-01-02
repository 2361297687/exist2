import { files, loader, reads } from './weaponFiles.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Group, Vector3 } from 'three'
import { weapons } from '../src/modules/weapon/registry.js'
import { weaponModel, loadWeaponModels, firearm } from '../src/modules/weapon/rendering/gear.js'
import { equip } from '../src/modules/weapon/rendering/WeaponRenderer.js'
import { lit } from '../src/surfaces.js'

await Promise.all([loadWeaponModels(files, loader), loadWeaponModels(files, loader)])

test('one GLB per registered type, parsed only once, with shared finishes and independent grip transforms', () => {
  assert.equal(Object.keys(files).length, Object.keys(weapons).length)
  assert.equal(reads, Object.keys(weapons).length)
  for (const spec of Object.values(weapons)) {
    const parent = new Group()
    const a = firearm(parent, spec.id),
      b = firearm(parent, spec.id)
    if (a.userData.weaponId) assert.equal(a.userData.weaponId, spec.id)
    const mesh = a.getObjectByProperty('isMesh', true)
    assert.equal(mesh.geometry, b.getObjectByProperty('isMesh', true).geometry)
    if (mesh.geometry.hasAttribute('_surface')) {
      assert.equal(mesh.material, lit)
      assert.equal(mesh.geometry.attributes.surface.count, mesh.geometry.attributes.position.count)
    }
    if (spec.tip) {
      assert.deepEqual(a.getObjectByName('muzzle').getWorldPosition(new Vector3()).toArray(), spec.tip)
      assert.equal(a.getObjectByName('feed').visible, spec.feed !== 'shell')
      a.getObjectByName('feed').position.y = 1
      assert.equal(b.getObjectByName('feed').position.y, 0)
    }
    if (spec.tool) {
      a.scale.y = spec.tool.scale
      assert.equal(a.getObjectByName('tip').getWorldPosition(new Vector3()).y, 0.91 * spec.tool.scale)
    }
  }
})
test('malformed GLB sockets fail before the animated weapon can be equipped', () => {
  const scene = new Group()
  const root = firearm(scene, 'Rifle')
  root.getObjectByName('muzzle').position.z += 0.1
  assert.throws(() => weaponModel(scene, weapons.Rifle), /位置不匹配/)
  root.userData.weaponId = 'Rifle'
  assert.throws(() => weaponModel(scene, weapons.Pistol), /编号不匹配/)
})
test('GLB chainsaws move all 54 teeth independently and release the instance on switching', () => {
  const a = { grip: new Group() },
    b = { grip: new Group() }
  const state = { weapon: 'Chainsaw', saw: { phase: 0 } }
  equip(a, state)
  equip(b, state)
  assert.equal(a.chain.count, 54)
  assert.notEqual(a.chain.instanceMatrix, b.chain.instanceMatrix)
  const before = b.chain.instanceMatrix.array.slice()
  state.saw.phase = 0.75
  equip(a, state)
  assert.notDeepEqual(a.chain.instanceMatrix.array, before)
  assert.deepEqual(b.chain.instanceMatrix.array, before)
  let disposed = false
  a.chain.addEventListener('dispose', () => {
    disposed = true
  })
  equip(a, { weapon: 'Revolver' })
  assert.ok(disposed && a.muzzle && a.feed)
})
