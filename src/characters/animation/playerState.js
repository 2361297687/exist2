import { state, loop } from '../../modules/animation/index.js'
import { swingPhase } from '../combat/toolMotion.js'
import { weapons } from '../configs/weapons.js'
function reloadPhase(a) {
  const { individual, open, total, interval, missing } = a.refill
  const elapsed = total - a.loading
  if (!individual) return elapsed / total
  // Enter once, loop the cartridge insertion, then close once.
  if (elapsed < open) return elapsed / 1.05
  const rounds = (elapsed - open) / interval
  return rounds < missing ? (open + (rounds % 1) * 0.43) / 1.05 : 1 - a.loading / 1.05
}

function playerAction(a, clips, t) {
  const spec = weapons[a.weapon]
  if (a.loading && a.refill && spec?.reloadClip) return state(clips.get(spec.reloadClip), reloadPhase(a))
  if (a.swing && spec?.action === 'swing') return state(clips.get(spec.clip), swingPhase(a))
  if (spec?.activeClip && a.saw?.active) return loop(clips.get(spec.activeClip), t)
  if (a.grabbedBy?.action) return state(clips.get('Resist'), a.grabbedBy.action.resistPhase ?? 0)
  if (a.hit) return state(clips.get('Hit'), 1 - a.hit / 0.55)
  if (!spec) return null
  const clip = clips.get(spec.clip)
  return spec.action === 'swing' ? state(clip, swingPhase(a)) : loop(clip, t)
}
export function animationState(a, t, clips) {
  const g = a.pose
  const upper = playerAction(a, clips, t)
  if (g.moving) return { gait: g, upper }
  return upper ?? loop(clips.get('Idle'), t)
}
