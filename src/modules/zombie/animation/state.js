import { state, loop } from '../../animation/index.js'
import { attacks, attackClip, attackTypes } from '../registry.js'
import { chargeWeight } from './motion.js'
function attack(act, clips, fallback) {
  const spec = attacks[act.kind]
  const custom = attackTypes[act.kind].attackPose
  if (custom) return custom(act, clips, spec, state)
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
