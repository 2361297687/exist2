import { bodyContacts } from './targeting.js'
import { Ragdoll } from './ragdoll.js'

// Headless simulation and renderable characters use the same hit/physics path.
// State lives on the entity so loading a new mesh cannot reset an impulse.
export class CharacterBody {
  constructor(entity) {
    this.entity = entity
  }
  static for(game, entity) {
    return game.controllers?.get(entity) ?? new CharacterBody(entity)
  }
  contacts(ray, limit) {
    return bodyContacts(this.entity, ray, limit)
  }
  knockDown(hit) {
    const a = this.entity
    return (a.ragdoll ??= new Ragdoll(a.rig, hit))
  }
  strike(hit) {
    this.entity.ragdoll.strike(hit)
  }
  advanceFall() {
    const a = this.entity,
      rag = a.ragdoll
    const landed = rag.landed
    rag.advance(a.dead)
    const left = rag.points['hip-1'],
      right = rag.points.hip1
    a.x = (left.x + right.x) * 0.5
    a.z = (left.z + right.z) * 0.5
    return !landed && rag.landed
  }
}
