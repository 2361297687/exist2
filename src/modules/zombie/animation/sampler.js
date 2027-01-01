import { Group } from 'three'
import { bindBones } from '../../character/humanoid.js'
import { capture } from '../../combat/targeting.js'
import { applyZombiePose } from './pose.js'

// Simulation and rendering read the same clips. No canvas or player skeleton is needed.
export class ZombieSampler {
  constructor(library) {
    this.library = library
    this.root = new Group()
    this.pivot = new Group()
    this.root.add(this.pivot)
    Object.assign(this, bindBones(this.pivot, library.get('biter').skeleton))
    this.nodes = this.bones
  }
  capture({ entity: a, behavior, game }) {
    this.behavior = behavior
    applyZombiePose(this, a, game.elapsed)
    a.rig = capture(this, a.rig)
  }
}
