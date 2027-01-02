import { bindHuman } from './humanoid.js'

export function mountSkin(actor, id, fallback) {
  const { library, behavior, pivot } = actor
  // An imported cosmetic may contain no animation skeleton. The actor's
  // original rig drives every skin, including one selected before first draw.
  const rig = library.get(behavior) ?? library.get(fallback)
  const skin = library.get(id) ?? rig
  Object.assign(actor, bindHuman(pivot, { ...skin, skeleton: rig.skeleton }))
  actor.skin = skin.id
  if (skin.id !== id) actor.setSkin(id).catch(console.error)
  if (!library.get(behavior) && id !== behavior)
    library
      .load(behavior)
      .then(() => {
        if (!actor.disposed) actor.nextPose = 0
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
