import { Crowd } from './crowd.js'
import { distance } from '../../../spatial.js'

// The scene supplies a skinned actor and lighting. Only visuals are pooled.
export class ZombieView {
  spares = []
  constructor(scene, create) {
    this.scene = scene
    this.create = create
    this.crowd = new Crowd(scene)
  }
  acquire(a) {
    const i = !a.skin || a.skin === a.style.id ? this.spares.findIndex((o) => o.behavior === a.style.id) : -1
    if (i < 0) return this.create(a, a.skin)
    const [actor] = this.spares.splice(i, 1)
    actor.recycle(a)
    this.scene.add(actor.root)
    return actor
  }
  release(actor) {
    actor.request++
    if (actor.skin !== actor.behavior || this.spares.length >= 24) {
      actor.dispose()
      return
    }
    actor.root.removeFromParent()
    actor.entity = null
    actor.initialPose = actor.frozen = null
    this.spares.push(actor)
  }
  sync(system, actors, time, range) {
    if (this.system !== system) {
      if (this.system) for (const a of this.system.enemies) this.system.character(a).renderer = null
      this.system = system
    }
    for (const [a, actor] of actors) {
      if (a.monster && !system.character(a)) {
        this.release(actor)
        actors.delete(a)
      }
    }
    for (const a of system.enemies) {
      let actor = actors.get(a)
      if (!actor) {
        actor = this.acquire(a)
        system.character(a).renderer = actor
        actors.set(a, actor)
      }
      let d = Infinity
      for (const p of system.players) d = Math.min(d, distance(a, p))
      actor.root.visible = !!a.ragdoll?.falling || d < range
      if (actor.root.visible) actor.advance(time, d)
    }
  }
}
