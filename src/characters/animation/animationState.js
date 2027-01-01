import { chargeWeight } from '../configs/strides.js'
import { swingPhase } from '../combat/toolMotion.js'
import { attacks } from '../combat/infected.js'
import { attackClip } from '../configs/characterIds.js'
import { weapons } from '../configs/weapons.js'

// State is derived from absolute simulation clocks. A render skip, skin
// swap or second sample for a shot cannot restart or advance an action.
function state(clip, phase, mirror = false) {
  return { clip, phase, mirror }
}
function loop(clip, t) {
  return state(clip, (t % clip.duration) / clip.duration)
}
function bitePhase(time) {
  const { wind, drive, grip, rest } = attacks.bite
  const contact = wind + drive - grip
  const t = Math.max(0, time - grip) % (contact + rest)
  return t < contact ? (0.47 * t) / contact : 0.47 + (0.53 * (t - contact)) / rest
}
function attack(act, clips, fallback) {
  const spec = attacks[act.kind]
  if (act.kind === 'bite') {
    if (act.time < spec.grip) return state(clips.get('Grab'), act.time / spec.grip)
    return state(clips.get(act.clip) ?? clips.get('Bite'), bitePhase(act.time))
  }
  const name = act.clip ?? attackClip[act.kind]
  const clip = clips.get(name) ?? fallback.get('Claw')
  const claw = clip === fallback.get('Claw') || name === 'GroundStrike'
  const contact = spec.wind + spec.drive
  const phase = claw
    ? act.time < contact
      ? (0.435 * act.time) / contact
      : 0.435 + (0.565 * (act.time - contact)) / spec.rest
    : act.time / (contact + spec.rest)
  return state(clip, phase, act.hand === (claw ? 1 : -1))
}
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
  if (a.grabbedBy?.action) return state(clips.get('Resist'), bitePhase(a.grabbedBy.action.time))
  if (a.hit) return state(clips.get('Hit'), 1 - a.hit / 0.55)
  if (!spec) return null
  const clip = clips.get(spec.clip)
  return spec.action === 'swing' ? state(clip, swingPhase(a)) : loop(clip, t)
}
export function animationState(a, t, clips, fallback) {
  const action = a.action ?? a.interrupted
  if (action?.kind) {
    const current = attack(action, clips, fallback)
    if (action.weight < 1) {
      current.release = a.crawling
        ? state(clips.get('Crawl'), a.pose.phase)
        : a.recovery
          ? state(clips.get('Fall'), Math.min(1, a.recovery.time / 0.46))
          : loop(clips.get(a.idleClip ?? 'Idle'), a.clock)
      current.release.weight = 1 - action.weight
    }
    return current
  }
  const g = a.pose
  if (!a.monster) {
    const upper = playerAction(a, clips, t)
    if (g.moving) return { gait: g, upper }
    return upper ?? loop(clips.get('Idle'), t)
  }
  if (a.recovery) {
    const t = a.recovery.time
    return t < 1.1
      ? state(clips.get('Fall'), Math.min(1, t / 0.46))
      : state(clips.get('Rise'), Math.min(1, (t - 1.1) / 1.22))
  }
  if (a.crawling) return state(clips.get('Crawl'), g.phase)
  if (a.state === 'alert') return state(clips.get('Alert'), Math.min(1, a.stateTime / 0.38))
  if (a.state === 'search') return loop(clips.get('Search'), a.clock)
  if (a.state === 'turn') return state(clips.get('Turn'), Math.min(1, a.stateTime / 0.58))
  if (a.miss) return state(clips.get('Miss'), 1 - a.miss / 0.34)
  if (a.roar && clips.has('Tackle'))
    return state(clips.get('Tackle'), 0.15 * Math.sin((Math.PI * a.roar) / 0.53))
  if (a.stumble) return state(clips.get('Stumble'), 1 - a.stumble / 0.9)
  if (g.moving || g.walkWeight) {
    const phase = (g.phase + 0.5) % 1
    const sprint = clips.has('Run') ? chargeWeight(a.runBlend) : 0
    const current = state(clips.get(sprint > 0.5 ? 'Run' : (a.walkClip ?? 'Walk')), phase)
    if (sprint > 0.001 && sprint < 0.999) {
      current.mix = state(clips.get(sprint > 0.5 ? (a.walkClip ?? 'Walk') : 'Run'), phase)
      current.mix.weight = Math.min(sprint, 1 - sprint)
    }
    if (g.walkWeight < 1) {
      current.release = loop(clips.get(a.idleClip ?? 'Idle'), a.clock)
      current.release.weight = 1 - g.walkWeight
    }
    return current
  }
  return loop(clips.get(a.idleClip ?? 'Idle'), a.clock)
}
