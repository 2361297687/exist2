import { bindHuman } from './humanoid.js'

export function mountSkin(actor, id) {
  const { library, behavior, pivot, entity } = actor
  const skin = library.get(id) ?? library.get(entity.monster ? 'biter' : 'survivor')
  Object.assign(actor, bindHuman(pivot, skin.material, skin.geometry))
  actor.skin = skin.id
  if (skin.id !== id) actor.setSkin(id).catch(console.error)
  if (id !== behavior)
    library
      .load(behavior)
      .then(() => {
        actor.nextPose = 0
      })
      .catch(console.error)
}

// A late network response must never overwrite a newer user selection.
export async function swapSkin(actor, id) {
  const version = ++actor.request
  const asset = await actor.library.load(id)
  if (version !== actor.request || actor.disposed) return false
  const geometry = asset.geometry(actor.distant)
  actor.geometry = asset.geometry
  actor.model.geometry = geometry
  actor.model.material = asset.material
  actor.skin = asset.id
  actor.nextPose = 0
  return true
}
