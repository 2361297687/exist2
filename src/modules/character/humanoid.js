import * as T from 'three'

// Metres, +Y up, +Z forward, origin at the pelvis in bind space.
// This order is the shader's joint palette, independent of node traversal.
export const joints = [
  ['pelvis', null, 0, 0, 0],
  ['chest', 'pelvis', 0, 0.092, 0],
  ['head', 'chest', 0, 0.489, 0.044],
  ['jaw', 'head', 0, 0.093, 0.034],
  ...[-1, 1].flatMap((s) => [
    ['thigh' + s, 'pelvis', s * 0.094, 0, 0],
    ['shin' + s, 'thigh' + s, 0, -0.43, 0],
    ['foot' + s, 'shin' + s, 0, -0.43, 0],
    ['arm' + s, 'chest', s * 0.207, 0.388, 0],
    ['fore' + s, 'arm' + s, 0, -0.302, 0],
    ['hand' + s, 'fore' + s, 0, -0.324, 0],
    ['knuckles' + s, 'hand' + s, 0, -0.064, 0],
  ]),
]
export const boneNames = joints.map((j) => j[0])

export function rigParts(bones) {
  const { pelvis, chest: body, head, jaw } = bones
  const limbs = [-1, 1].map((s) => ({
    s,
    ...Object.fromEntries(
      ['thigh', 'shin', 'foot', 'arm', 'fore', 'hand', 'knuckles'].map((k) => [k, bones[k + s]]),
    ),
  }))
  return { pelvis, body, head, jaw, limbs }
}

// Clone the validated GLB hierarchy. Restore bind transforms from inverse
// matrices, even when a preview mixer has already animated the source.
export function bindBones(parent, source) {
  const bones = {}
  for (const bone of source.bones) {
    const clone = (bones[bone.name] = bone.clone(false))
    const up = bone.parent?.isBone ? bones[bone.parent.name] : parent
    up.add(clone)
  }
  const skeleton = new T.Skeleton(
    boneNames.map((k) => bones[k]),
    source.boneInverses.map((m) => m.clone()),
  )
  skeleton.pose()
  return { ...rigParts(bones), bones, skeleton }
}
export function bindHuman(parent, { material, geometry, skeleton }) {
  const model = new T.SkinnedMesh(geometry(false), material)
  const rig = bindBones(model, skeleton)
  model.updateMatrixWorld(true)
  model.bind(rig.skeleton, new T.Matrix4())
  model.boundingSphere = new T.Sphere(new T.Vector3(0, 0.85, 0), 1.65)
  parent.add(model)
  return { ...rig, model, geometry }
}

export function validateHuman(gltf, id = 'GLB') {
  const fail = (why) => {
    throw new Error(id + ' · ' + why)
  }
  const meshes = []
  gltf.scene.traverse((o) => {
    if (o.isMesh) meshes.push(o)
  })
  if (meshes.length !== 1 || !meshes[0].isSkinnedMesh) fail('需要单个蒙皮网格')
  const mesh = meshes[0],
    { geometry, skeleton } = mesh
  const { position, skinWeight, skinIndex, normal, uv } = geometry.attributes
  if (
    !geometry.index ||
    !position ||
    !normal ||
    !uv ||
    !skinWeight ||
    !skinIndex ||
    skinWeight.itemSize !== 4 ||
    skinIndex.itemSize !== 4 ||
    [normal, uv, skinWeight, skinIndex].some((a) => a.count !== position.count)
  )
    fail('缺少顶点属性或蒙皮信息')
  if (
    !position.count ||
    position.itemSize !== 3 ||
    normal.itemSize !== 3 ||
    uv.itemSize !== 2 ||
    !geometry.index.count ||
    geometry.index.count % 3 ||
    geometry.index.array.some((i) => i >= position.count)
  )
    fail('网格索引或属性不兼容')
  for (const attr of [position, normal, uv]) {
    for (let i = 0; i < attr.count; i++)
      for (let k = 0; k < attr.itemSize; k++)
        if (!Number.isFinite(attr.getComponent(i, k))) fail('网格数据无效')
  }
  if (skeleton.bones.length !== joints.length) fail('需要 18 根骨骼')
  const rest = {}
  for (const [i, [name, up, x, y, z]] of joints.entries()) {
    const b = skeleton.bones[i]
    if (b.name !== name || (up ? b.parent !== skeleton.bones[boneNames.indexOf(up)] : b.parent?.isBone))
      fail('关节顺序或父级不兼容 ' + name)
    const p = (rest[name] = new T.Vector3(x, y, z))
    if (up) p.add(rest[up])
    const expected = new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z)
    if (!expected.elements.every((v, k) => Math.abs(v - skeleton.boneInverses[i].elements[k]) < 0.0001))
      fail('绑定姿势或单位不兼容 ' + name)
  }
  for (let i = 0; i < position.count; i++) {
    let sum = 0
    for (let k = 0; k < 4; k++) {
      const w = skinWeight.getComponent(i, k),
        j = skinIndex.getComponent(i, k)
      if (!Number.isInteger(j) || j < 0 || j >= joints.length || !(w >= 0 && w <= 1))
        fail('蒙皮索引或权重越界')
      sum += w
    }
    if (Math.abs(sum - 1) > 0.001) fail('权重和不为 1')
  }
  for (const clip of gltf.animations) {
    if (!(clip.duration > 0) || !clip.validate()) fail('无效动作 ' + clip.name)
    for (const track of clip.tracks) {
      const [name, property] = track.name.split('.')
      if (property === 'position' && name !== 'pelvis' && name !== 'weaponSocket')
        fail('仅支持骨盆和挂点的平移')
      if (
        ![...boneNames, 'weaponSocket'].includes(name) ||
        !['position', 'quaternion'].includes(property) ||
        track.getValueSize() !== (property === 'position' ? 3 : 4) ||
        !track.times.every(Number.isFinite) ||
        !track.values.every(Number.isFinite)
      )
        fail('不兼容的轨道 ' + track.name)
    }
  }
  return mesh
}
