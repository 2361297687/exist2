import { Quaternion, Vector3, MathUtils } from 'three'
const tmp = new Vector3(),
  q = new Quaternion()
// State is derived from absolute simulation clocks. A render skip, skin
// swap or second sample for a shot cannot restart or advance an action.
export function state(clip, phase, mirror = false) {
  return { clip, phase, mirror }
}
export function loop(clip, t) {
  return state(clip, (t % clip.duration) / clip.duration)
}
// Absolute sampling keeps muzzle queries, paused skin changes and distant
// updates deterministic. No actor-specific state belongs to the shared clip.
const cache = new WeakMap()
export function channels(clip) {
  if (!cache.has(clip))
    cache.set(
      clip,
      clip.tracks.map((track) => {
        const [name, property] = track.name.split('.')
        const opposite = name.endsWith('-1')
          ? name.slice(0, -2) + '1'
          : name.endsWith('1')
            ? name.slice(0, -1) + '-1'
            : name
        return { name, opposite, property, read: track.createInterpolant() }
      }),
    )
  return cache.get(clip)
}
export function sampleClip(nodes, clip, phase, mirror = false) {
  const at = MathUtils.clamp(phase, 0, 1) * clip.duration
  for (const { name, opposite, property, read } of channels(clip)) {
    const destination = nodes[mirror ? opposite : name][property]
    destination.fromArray(read.evaluate(at))
    if (property === 'quaternion') destination.normalize()
    if (mirror) {
      if (property === 'position') destination.x *= -1
      else {
        destination.y *= -1
        destination.z *= -1
      }
    }
  }
}
function play(actor, clip, phase, mirror = false) {
  actor.motion = clip.name
  actor.motionPhase = phase
  actor.mirrored = mirror
  sampleClip(actor.nodes, clip, phase, mirror)
}
export function blend(actor, clip, phase, weight) {
  if (weight === 1) return sampleClip(actor.nodes, clip, phase)
  for (const c of channels(clip)) {
    const v = c.read.evaluate(phase * clip.duration)
    const node = actor.nodes[c.name]
    if (c.property === 'position') node.position.lerp(tmp.fromArray(v), weight)
    else node.quaternion.slerp(q.fromArray(v).normalize(), weight)
  }
}

export function playLayers(actor, state) {
  play(actor, state.clip, state.phase, state.mirror)
  if (state.mix) blend(actor, state.mix.clip, state.mix.phase, state.mix.weight)
  if (state.release) blend(actor, state.release.clip, state.release.phase, state.release.weight)
}

export function resetPose(actor, entity, heading) {
  actor.root.position.set(entity.x, 0, entity.z)
  actor.root.rotation.y = heading
  actor.pivot.scale.setScalar(entity.build ?? 1)
  actor.pivot.position.set(0, 0, 0)
  actor.pivot.quaternion.identity()
  actor.equipmentMotion = null
}
