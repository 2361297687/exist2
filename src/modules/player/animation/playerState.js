import { state, loop } from '../../animation/index.js'
import { weaponAction, carry } from '../../weapon/animation/timeline.js'
function playerAction(a, clips, t) {
  const attacking = weaponAction(a, clips, t)
  if (attacking) return attacking
  if (a.grabbedBy?.action) return state(clips.get('Resist'), a.grabbedBy.action.resistPhase ?? 0)
  if (a.hit) return state(clips.get('Hit'), 1 - a.hit / 0.55)
  return carry(a, clips, t)
}
export function animationState(a, t, clips) {
  const g = a.pose
  const upper = playerAction(a, clips, t)
  if (g.moving) return { gait: g, upper }
  return upper ?? loop(clips.get('Idle'), t)
}
