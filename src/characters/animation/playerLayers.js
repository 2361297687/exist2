import { adjustStepLength } from './stepLength.js'
import { animationState } from './playerState.js'
import { playerGait } from './playerGait.js'
import { Quaternion, Vector3 } from 'three'
import { channels, blend, playLayers, resetPose } from '../../modules/animation/index.js'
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
  resetPose(actor, a, a.pose.moving ? a.pose.hips : (a.swing?.heading ?? a.pose.hips))
  const clips = (actor.library.get(actor.behavior) ?? actor.library.get('survivor')).clips
  const state = animationState(a, t, clips)
  if (state.gait) {
    actor.motion = playerGait(state.gait, (name, u, w) => blend(actor, clips.get(name), u, w))
    adjustStepLength(actor, state.gait)
    actor.motionPhase = (state.gait.phase + 0.5) % 1
    actor.mirrored = false
    if (state.upper) movingCarry(actor, state.upper.clip, state.upper.phase, a)
    return
  }
  playLayers(actor, state)
}
