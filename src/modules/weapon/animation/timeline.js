import { state, loop } from '../../animation/index.js'
import { swingPhase } from './trajectory.js'
import { weapons } from '../registry.js'
function reloadPhase(a) {
  const { individual, open, total, interval, missing } = a.refill
  const elapsed = total - a.loading
  if (!individual) return elapsed / total
  // Enter once, loop the cartridge insertion, then close once.
  if (elapsed < open) return elapsed / 1.05
  const rounds = (elapsed - open) / interval
  return rounds < missing ? (open + (rounds % 1) * 0.43) / 1.05 : 1 - a.loading / 1.05
}

export function weaponAction(a, clips, t) {
  const spec = weapons[a.weapon]
  if (a.loading && a.refill && spec?.reloadClip) return state(clips.get(spec.reloadClip), reloadPhase(a))
  if (a.swing && spec?.action === 'swing') return state(clips.get(spec.clip), swingPhase(a))
  if (spec?.activeClip && a.saw?.active) return loop(clips.get(spec.activeClip), t)
  return null
}
export function carry(a, clips, t) {
  const spec = weapons[a.weapon]
  if (!spec) return null
  const clip = clips.get(spec.clip)
  return spec.action === 'swing' ? state(clip, swingPhase(a)) : loop(clip, t)
}
