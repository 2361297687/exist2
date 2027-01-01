import { adjustStepLength } from './stepLength.js'
import { animationState } from './animationState.js'
import { playerGait } from './playerGait.js'
import { Quaternion, Vector3, MathUtils } from 'three'
// Absolute sampling keeps muzzle queries, paused skin changes and distant
// updates deterministic. No actor-specific state belongs to the shared clip.
const cache = new WeakMap()
function channels(clip) {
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
function blend(actor, clip, phase, weight) {
  if (weight === 1) return sampleClip(actor.nodes, clip, phase)
  for (const c of channels(clip)) {
    const v = c.read.evaluate(phase * clip.duration)
    const node = actor.nodes[c.name]
    if (c.property === 'position') node.position.lerp(tmp.fromArray(v), weight)
    else node.quaternion.slerp(q.fromArray(v).normalize(), weight)
  }
}
const up = new Vector3(0, 1, 0),
  turn = new Quaternion(),
  offset = new Vector3(),
  rotation = new Quaternion()
// Keep the moving pelvis and legs. The held weapon and upper body stay in
// the same frame as each other, even while stepping sideways.
function movingCarry(actor, clip, phase, { swing, pose }) {
  turn.setFromAxisAngle(up, swing ? swing.heading - pose.hips : 0)
  offset.copy(actor.pelvis.position)
  rotation.copy(actor.pelvis.quaternion).invert().multiply(turn)
  for (const c of channels(clip)) {
    if (/^(thigh|shin|foot)/.test(c.name)) continue
    const v = c.read.evaluate(phase * clip.duration)
    if (c.name === 'pelvis') {
      if (c.property === 'position') offset.sub(tmp.fromArray(v).applyQuaternion(turn))
      else rotation.multiply(q.fromArray(v))
    } else actor.nodes[c.name][c.property].fromArray(v)
  }
  offset.add(
    tmp
      .copy(actor.body.position)
      .applyQuaternion(rotation)
      .sub(actor.body.position)
      .applyQuaternion(actor.pelvis.quaternion)
      .negate(),
  )
  actor.body.quaternion.premultiply(rotation)
  actor.grip.position.applyQuaternion(turn).add(offset)
  actor.grip.quaternion.premultiply(turn)
  actor.equipmentMotion = clip.name
}
const tmp = new Vector3(),
  q = new Quaternion()
export function applyMotion(actor, a, t) {
  actor.root.position.set(a.x, 0, a.z)
  actor.root.rotation.y = a.pose.moving ? a.pose.hips : (a.swing?.heading ?? a.pose.hips)
  actor.pivot.scale.setScalar(a.build ?? 1)
  actor.pivot.position.set(0, 0, 0)
  actor.pivot.quaternion.identity()
  const asset = actor.library.get(actor.behavior) ?? actor.library.get(a.monster ? 'biter' : 'survivor')
  const clips = asset.clips
  actor.equipmentMotion = null
  const state = animationState(a, t, clips, actor.library.get('biter').clips)
  if (state.gait) {
    actor.motion = playerGait(state.gait, (name, u, w) => blend(actor, clips.get(name), u, w))
    adjustStepLength(actor, state.gait)
    actor.motionPhase = (state.gait.phase + 0.5) % 1
    actor.mirrored = false
    if (state.upper) movingCarry(actor, state.upper.clip, state.upper.phase, a)
    return
  }
  play(actor, state.clip, state.phase, state.mirror)
  if (state.mix) blend(actor, state.mix.clip, state.mix.phase, state.mix.weight)
  if (state.release) blend(actor, state.release.clip, state.release.phase, state.release.weight)
}
