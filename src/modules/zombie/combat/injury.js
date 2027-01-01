import { transition } from '../ai/perception.js'

// Four levels of nonfatal response plus lethal handoff to the rigid body.
export function classify(a, hit) {
  if (hit.lethal) return 'death'
  const force =
    (hit.power * (hit.part === 'leg' ? 1.23 : hit.part === 'head' ? 1.14 : 1)) / a.tuning.resistance
  const disabled = a.wounds?.leg1 >= 0.8 && a.wounds?.['leg-1'] >= 0.8
  if (a.recovery && a.recovery.time < 1.1) {
    a.recovery.permanent ||= disabled
    return 'down'
  }
  if (!a.crawling && (disabled || force >= 1.45)) {
    a.recovery = { time: 0, permanent: disabled }
    a.stumble = a.rush = a.runBlend = 0
    return 'down'
  }
  if (force >= 0.93 || a.stumble) {
    if (!a.crawling) a.stumble = 0.9
    return 'stagger'
  }
  return force >= 0.38 ? 'recoil' : 'flinch'
}
export function recover(a, dt) {
  const r = a.recovery
  if (!r) return false
  r.time += dt
  if (r.time < 0.46) transition(a, 'fall')
  else if (r.permanent) {
    a.crawling = true
    transition(a, 'crawl')
    a.recovery = null
  } else if (r.time < 1.1) transition(a, 'down')
  else if (r.time < 2.32) transition(a, 'rise')
  else {
    a.recovery = null
    return false
  }
  return true
}
