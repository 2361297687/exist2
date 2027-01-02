import { Vector3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { finish, lit } from '../../../surfaces.js'
import { weapons } from '../registry.js'
import { meleeSockets } from '../melee/sockets.js'

const models = new Map()
let pending

export function weaponModel(scene, spec) {
  const fail = (msg) => {
    throw new Error(spec.id + ' · 武器模型' + msg)
  }
  const grip = scene.getObjectByName('grip')
  if (!grip || grip.parent !== scene || scene.children.length !== 1) fail('必须有唯一根节点 grip')
  if (grip.userData.weaponId && grip.userData.weaponId !== spec.id) fail('编号不匹配')
  scene.updateMatrixWorld(true)
  function socket(name, coords) {
    const node = grip.getObjectByName(name)
    if (!node || node.parent !== grip) fail('缺少挂点 ' + name)
    if (node.getWorldPosition(new Vector3()).distanceTo(new Vector3(...coords)) > 0.0001)
      fail('挂点位置不匹配 ' + name)
    return node
  }
  if (!grip.matrixWorld.equals(scene.matrixWorld)) fail('握把变换必须归零')
  if (spec.tip) {
    const muzzle = socket('muzzle', spec.tip)
    if (muzzle.getWorldDirection(new Vector3()).z < 0.99999) fail('枪口方向必须为正 Z 轴')
    const feed = socket('feed', [0, 0, 0])
    if (!feed.children.length) fail('缺少装填部件')
    feed.visible = spec.feed !== 'shell'
  }
  for (const [name, point] of Object.entries(meleeSockets(spec))) socket(name, point)
  if (spec.action === 'saw') {
    const chain = socket('chain', [0, 0, 0])
    if (!chain.isInstancedMesh || !chain.count) fail('缺少实例化链齿')
    chain.material = finish('steel', 0x61616a)
  }
  let meshes = 0
  grip.traverse((node) => {
    if (!node.isMesh) return
    meshes++
    const geometry = node.geometry
    const surface = geometry.getAttribute('_surface')
    // Our baked props use the scene shader. External models without the
    // custom channel keep their standard glTF material and textures.
    if (surface) {
      if (surface.itemSize !== 3 || !geometry.hasAttribute('color')) fail('材质数据不完整')
      geometry.setAttribute('surface', surface)
      node.material = lit
    }
  })
  if (!meshes) fail('没有网格')
  return grip
}

export function loadWeaponModels(files, loader = new GLTFLoader()) {
  if (pending) return pending
  files ??= import.meta.glob('../types/*/*.glb', { eager: true, query: '?url', import: 'default' })
  const urls = new Map(Object.entries(files).map(([path, url]) => [path.split('/').pop().slice(0, -4), url]))
  pending = Promise.all(
    Object.values(weapons).map(async (spec) => {
      const url = urls.get(spec.id)
      if (!url) throw new Error('缺少武器文件 ' + spec.id)
      const { scene } = await loader.loadAsync(url)
      return [spec.id, weaponModel(scene, spec)]
    }),
  )
    .then((entries) => {
      for (const [id, model] of entries) models.set(id, model)
    })
    .catch((error) => {
      pending = null
      throw error
    })
  return pending
}

export function firearm(parent, name) {
  const model = models.get(name)
  if (!model) throw new Error('武器模型尚未加载 ' + name)
  const item = model.clone()
  parent.add(item)
  return item
}
