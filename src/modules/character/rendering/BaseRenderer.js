import { Group } from 'three'
import { mountSkin, swapSkin } from '../skin.js'

export class BaseRenderer {
  constructor(scene, entity, { library, shadows, skin }, behavior, fallback) {
    this.entity = entity
    this.library = library
    this.behavior = behavior
    this.request = 0
    this.root = new Group()
    this.pivot = new Group()
    this.root.add(this.pivot)
    mountSkin(this, skin ?? behavior, fallback)
    this.nodes = this.bones
    shadows.addShadow(this)
    this.shadows = shadows
    scene.add(this.root)
  }

  setSkin(id) {
    return swapSkin(this, id)
  }

  update(entity, time) {
    const data = this.model.userData
    data.poseVersion = (data.poseVersion ?? 0) + 1
    this.draw(entity, time)
  }

  dispose() {
    this.disposed = true
    this.root.removeFromParent()
    this.shadow.material.dispose()
    this.cast.material.dispose()
    this.model.skeleton.dispose()
  }
}
