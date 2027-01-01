import * as T from 'three'
import { boneNames } from '../../character/humanoid.js'

// Each row is one actor's palette in mesh-local space. The regular Three
// skinning chunks still apply weights to positions, normals and tangents.
const skinning = `
#define USE_SKINNING
attribute vec4 skinIndex;
attribute vec4 skinWeight;
const mat4 bindMatrix=mat4(1.0);
const mat4 bindMatrixInverse=mat4(1.0);
uniform highp sampler2D crowdBones;
mat4 getBoneMatrix(const in float i) {
 int x=int(i)*4;
 int y=gl_InstanceID;
 return mat4(texelFetch(crowdBones,ivec2(x,y),0),
             texelFetch(crowdBones,ivec2(x+1,y),0),
             texelFetch(crowdBones,ivec2(x+2,y),0),
             texelFetch(crowdBones,ivec2(x+3,y),0));
}
`
const local = new T.Matrix4(),
  inverse = new T.Matrix4()
class Batch {
  constructor(scene, model, count) {
    this.ids = new Int32Array(T.MathUtils.ceilPowerOfTwo(count)).fill(-1)
    this.versions = new Float64Array(this.ids.length)
    this.capacity = T.MathUtils.ceilPowerOfTwo(count)
    const width = boneNames.length * 4
    this.palette = new T.DataTexture(
      new Float32Array(this.capacity * width * 4),
      width,
      this.capacity,
      T.RGBAFormat,
      T.FloatType,
    )
    const material = model.material.clone()
    material.onBeforeCompile = (shader) => {
      shader.uniforms.crowdBones = { value: this.palette }
      shader.vertexShader = shader.vertexShader.replace('#include <skinning_pars_vertex>', skinning)
    }
    material.customProgramCacheKey = () => 'human-palette-v1'
    this.mesh = new T.InstancedMesh(model.geometry, material, this.capacity)
    this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    this.mesh.frustumCulled = false
    scene.add(this.mesh)
  }
  draw(models) {
    this.mesh.visible = true
    this.mesh.count = models.length
    let dirty = false
    models.forEach((m, i) => {
      m.visible = false
      this.mesh.setMatrixAt(i, m.matrixWorld)
      // World translation changes every simulation tick. Local palettes
      // only change when this slot is reassigned or another pose is sampled.
      const version = m.userData.poseVersion
      if (this.ids[i] === m.id && this.versions[i] === version) return
      this.ids[i] = m.id
      this.versions[i] = version
      dirty = true
      inverse.copy(m.matrixWorld).invert()
      const { bones, boneInverses } = m.skeleton
      for (let j = 0; j < bones.length; j++) {
        local.multiplyMatrices(inverse, bones[j].matrixWorld).multiply(boneInverses[j])
        local.toArray(this.palette.image.data, (i * bones.length + j) * 16)
      }
    })
    this.mesh.instanceMatrix.needsUpdate = true
    if (dirty) this.palette.needsUpdate = true
  }
  dispose() {
    this.mesh.removeFromParent()
    this.mesh.dispose()
    this.mesh.material.dispose()
    this.palette.dispose()
  }
}

export class Crowd {
  constructor(scene) {
    this.scene = scene
    this.groups = new Map()
    this.frustum = new T.Frustum()
    this.bounds = new T.Sphere(new T.Vector3(), 1.65)
    this.projection = new T.Matrix4()
  }
  draw(actors, camera) {
    this.frustum.setFromProjectionMatrix(
      this.projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse),
    )
    for (const group of this.groups.values()) group.models.length = 0
    for (const actor of actors.values()) {
      const m = actor.model
      m.visible = true
      if (!actor.root.visible || !actor.distant || m.material.transparent || actor.skin.startsWith('local-'))
        continue
      this.bounds.copy(m.boundingSphere).applyMatrix4(m.matrixWorld)
      if (!this.frustum.intersectsSphere(this.bounds)) continue
      let group = this.groups.get(m.geometry)
      if (!group) this.groups.set(m.geometry, (group = { models: [] }))
      group.models.push(m)
    }
    this.stats = { batches: 0, instances: 0 }
    for (const group of this.groups.values()) {
      const { models, batch } = group
      if (models.length < 2) {
        if (batch) batch.mesh.visible = false
        continue
      }
      if (!batch || batch.capacity < models.length) {
        batch?.dispose()
        group.batch = new Batch(this.scene, models[0], models.length)
      }
      group.batch.draw(models)
      this.stats.batches++
      this.stats.instances += models.length
    }
  }
}
