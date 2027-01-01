import { extraClips } from '../zombies/registry.js'
import { MeshoptSimplifier } from 'meshoptimizer/simplifier'
import { BufferGeometry, BufferAttribute } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { validateHuman, boneNames } from './humanoid.js'
import { attackClip, infectedSkins, weaponClips, playerClips } from '../configs/characterIds.js'
import { behaviours } from '../combat/infected.js'

// Only the index buffer changes. Keep UVs, normals and skinning attributes shared.
function lodGeometry(geometry) {
  let coarse
  return (distant) => {
    if (!distant || !MeshoptSimplifier.supported) return geometry
    if (!coarse) {
      const [indices] = MeshoptSimplifier.simplify(
        new Uint32Array(geometry.index.array),
        geometry.attributes.position.array,
        3,
        3 * Math.floor((geometry.index.count * 0.38) / 3),
        0.012,
        ['Prune'],
      )
      coarse = new BufferGeometry()
      for (const [key, attr] of Object.entries(geometry.attributes)) coarse.setAttribute(key, attr)
      coarse.setIndex(new BufferAttribute(indices, 1))
    }
    return coarse
  }
}
export function characterAsset(gltf, id) {
  const mesh = validateHuman(gltf, id)
  const clips = new Map(gltf.animations.map((c) => [c.name, c]))
  if (clips.size !== gltf.animations.length) throw Error(id + ' · 动作重名')
  for (const clip of clips.values()) {
    const paths = new Set(clip.tracks.map((track) => track.name))
    const expected = ['pelvis.position', ...boneNames.map((key) => key + '.quaternion')]
    if (weaponClips.has(clip.name)) expected.push('weaponSocket.position', 'weaponSocket.quaternion')
    for (const key of expected) if (!paths.has(key)) throw Error(id + ' · ' + clip.name + ' 缺少 ' + key)
    if (paths.size !== clip.tracks.length) throw Error(id + ' · 动作轨道重复 ' + clip.name)
  }
  const role = infectedSkins.indexOf(id)
  const required =
    role < 0 ? playerClips : role === 0 ? ['Claw', 'Grab', 'Bite'] : [attackClip[behaviours[role].attack]]
  if (role >= 0) required.push(...Object.keys(extraClips), ...behaviours[role].variants.map((v) => v.clip))
  if (role === 1) required.push('Run')
  for (const name of role < 0 ? required : ['Idle', 'Walk', ...required]) {
    if (!clips.has(name)) throw Error(id + ' · 缺少动作 ' + name)
  }
  if (!gltf.scene.getObjectByName('weaponSocket')) throw Error(id + ' · 缺少武器挂点')
  return {
    id,
    gltf,
    clips,
    skeleton: mesh.skeleton,
    geometry: lodGeometry(mesh.geometry),
    material: mesh.material,
  }
}

export class CharacterAssets {
  constructor(files, loader = new GLTFLoader()) {
    this.urls = new Map(
      Object.entries(files).map(([path, url]) => [path.split('/').pop().split('.')[0], url]),
    )
    this.loader = loader
    this.loaded = new Map()
    this.pending = new Map()
  }
  get(id) {
    return this.loaded.get(id)
  }
  async importSkin(file) {
    const bytes = await file.arrayBuffer()
    const header = new DataView(bytes)
    if (
      bytes.byteLength < 20 ||
      header.getUint32(8, true) !== bytes.byteLength ||
      header.getUint32(16, true) !== 0x4e4f534a ||
      header.getUint32(0, true) !== 0x46546c67 ||
      header.getUint32(4, true) !== 2
    )
      throw Error('请使用 GLB 2.0 文件')
    const json = JSON.parse(new TextDecoder().decode(new Uint8Array(bytes, 20, header.getUint32(12, true))))
    if ([...(json.images ?? []), ...(json.buffers ?? [])].some((i) => i.uri && !i.uri.startsWith('data:')))
      throw Error('请将资源内嵌到 GLB 文件')
    const gltf = await this.loader.parseAsync(bytes, '')
    const mesh = validateHuman(gltf, file.name)
    if (!mesh.material.isMeshStandardMaterial) throw Error('需要标准 PBR 材质')
    const id = 'local-' + this.loaded.size
    this.loaded.set(id, { id, geometry: () => mesh.geometry, material: mesh.material })
    return id
  }
  async load(id) {
    if (this.loaded.has(id)) return this.get(id)
    if (!this.urls.has(id)) throw Error('未知皮肤 ' + id)
    if (!this.pending.has(id)) {
      const task = Promise.all([this.loader.loadAsync(this.urls.get(id)), MeshoptSimplifier.ready])
        .then(([gltf]) => {
          const asset = characterAsset(gltf, id)
          this.loaded.set(id, asset)
          return asset
        })
        .finally(() => this.pending.delete(id))
      this.pending.set(id, task)
    }
    return this.pending.get(id)
  }
}
