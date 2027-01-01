import { attacks } from '../zombies/registry.js'
export { attacks, behaviours } from '../zombies/registry.js'
const smooth = (x) => {
  x = Math.max(0, Math.min(1, x))
  return x * x * (3 - 2 * x)
}

function release(a) {
  const target = a.action?.target
  if (target?.grabbedBy === a) target.grabbedBy = null
}

// A missed catch or an escape is final for this attack. Fade from the
// current hand positions instead of playing the bite against empty air.
function breakGrip(a) {
  release(a)
  a.action.cancelled = true
  a.action.weight = 1
}

// Cancel damage immediately but retain the last pose for the recoil.
export function interrupt(a) {
  if (!a.action && !a.roar) return
  release(a)
  a.interrupted = {
    kind: a.action?.kind,
    clip: a.action?.clip,
    hand: a.action?.hand,
    time: a.action?.time,
    roar: a.roar,
    weight: a.action?.weight ?? 1,
  }
  a.action = null
  a.roar = 0
}

// Retain damage separately for each limb, including pellets that crossed
// an arm on the way to the chest. The underlying behaviour stays intact.
export function wound(a, hit) {
  a.wounds ??= {}
  for (const c of hit.hits) {
    if (c.part !== 'arm' && c.part !== 'leg') continue
    const key = c.part + c.side
    a.wounds[key] = Math.min(1, (a.wounds[key] || 0) + c.damage / 47)
    if (c.part === 'leg') {
      if ((a.runBlend > 0.55 || a.action?.kind === 'tackle') && hit.power > 0.35) {
        a.stumble = 0.9
        a.cool = Math.max(1, a.cool)
      }
      a.rush = 0
    }
  }
  a.limp = Math.max(a.wounds.leg1 || 0, a.wounds['leg-1'] || 0)
}

export function chase(a, d, clear, dt, events) {
  const phase = a.pose.phase * 2 * Math.PI
  a.roar = Math.max(0, a.roar - dt)
  a.rush = Math.max(0, a.rush - dt)
  a.style.prepare?.(a, d, clear, events)
  const sprint = a.rush > 2.35 && clear && !a.roar
  a.runBlend += (Number(sprint) - a.runBlend) * (1 - Math.exp(-dt * 10))
  if (a.stumble || a.hit || a.roar || d < 0.71) return { dx: 0, dz: 0 }
  let { v, side } = a.style.stride(a, phase, d, clear)
  v *= a.tuning?.speed ?? 1
  side *= a.tuning?.speed ?? 1
  if (a.limp) v *= 1 - a.limp * (0.48 + 0.24 * Math.sin(phase))
  if (a.crawling) {
    v = 0.42 * a.tuning.speed
    side = 0
  }
  const s = Math.sin(a.angle),
    c = Math.cos(a.angle)
  return { dx: s * v + c * side, dz: c * v - s * side }
}

// Once committed the attacker cannot turn to follow a dodge or switch
// victims mid-swing. Test the swept distance again when the blow lands.
export function startAttack(a, p, d, clear) {
  if (a.tuning?.attack === false || a.stumble || !clear || a.hit || a.cool || a.roar || a.action) return
  const left = a.wounds?.['arm-1'] || 0,
    right = a.wounds?.arm1 || 0
  const impaired = Math.max(left, right) > 0.52
  if (impaired) a.hand = left > right ? 1 : -1
  const kind = a.crawling || impaired ? 'hook' : (a.style.choose?.(a, d) ?? a.style.attack)
  if (d > (a.crawling ? 0.94 : attacks[kind].start)) return
  if (Math.cos(a.angle - a.pose.aim) < 0.74) return
  // Remember the anticipated contact plane. Once the lunge commits,
  // the hands must not track a player who has dodged the strike.
  // Scale the full drive curve at short range instead of stopping it
  // halfway through when the attacker reaches the target.
  const gap = attacks[kind].grip ? 0.68 : 0.57
  const travel = Math.min(attacks[kind].travel, Math.max(0, d - gap))
  const span = Math.max(0.57, d - travel)
  a.action = { kind, time: 0, angle: a.angle, target: p, hand: a.hand, span, travel }
  if (a.crawling) Object.assign(a.action, { clip: 'GroundStrike', damage: 0.55, travel: 0 })
  else if (kind === a.style.attack) {
    const sequence = a.attackCount++ % (a.style.variants.length + 1)
    if (sequence) Object.assign(a.action, a.style.variants[sequence - 1])
  }
  if (kind === a.style.attack) a.style.begin?.(a)
  a.hand *= -1
}

// A charging runner spends a small part of the existing travel budget
// planting the push foot, then hits at speed instead of easing to a stop.
function travelFraction(act, spec, style) {
  const u = (act.time - spec.wind) / spec.drive
  return act.kind === style.attack && style.travelFraction ? style.travelFraction(act, u) : smooth(u)
}

export function advanceAttack(a, dt, game, unobstructed) {
  const act = a.action
  const spec = attacks[act.kind]
  const p = act.target
  if (act.cancelled) {
    act.weight = Math.max(0, act.weight - dt / 0.24)
    game.move(a, 0, 0, dt)
    if (!act.weight) {
      a.action = null
      a.cool = spec.cool
    }
    return
  }
  const before = travelFraction(act, spec, a.style)
  act.time += dt * (act.rate ?? 1) * (a.tuning?.attackRate ?? 1)
  const drive = travelFraction(act, spec, a.style)
  const dx = Math.sin(act.angle),
    dz = Math.cos(act.angle)
  // Don't let the attacker run through the victim during a short-range leap.
  const sep = Math.hypot(p.x - a.x, p.z - a.z)
  const travel = Math.min(act.travel * (drive - before), Math.max(0, sep - 0.57))
  game.move(a, travel * dx, travel * dz, dt)
  if (spec.grip && !a.style.hold(a, game, unobstructed, dx, dz)) return breakGrip(a)
  const contact = spec.wind + spec.drive
  if (!act.resolved && act.time >= (act.nextBite ?? contact)) {
    if (spec.grip) act.nextBite += contact + spec.rest - spec.grip
    else act.resolved = true
    const x = p.x - a.x,
      z = p.z - a.z,
      r = Math.hypot(x, z)
    game.events.push({ type: 'swipe', kind: act.kind })
    if (
      p.hp > 0 &&
      !p.invincible &&
      r < spec.reach &&
      x * dx + z * dz >= r * Math.cos(spec.arc) &&
      unobstructed(a, p)
    ) {
      p.hp = Math.max(
        0,
        p.hp -
          Math.round(
            spec.damage *
              (act.damage ?? 1) *
              (a.tuning?.damage ?? 1) *
              (1 - 0.65 * (a.wounds?.['arm' + act.hand] || 0)),
          ),
      )
      if (!p.hp && p.grabbedBy) breakGrip(p.grabbedBy)
      act.connected = true
      p.hit = 0.55
      p.invincible = 0.82
      p.fall = act.angle
      const extra = act.kind === a.style.attack ? a.style.onContact?.(a, act, p) : null
      game.events.push({ type: 'hurt', kind: act.kind, ...extra })
    }
  }
  if (act.resolved && act.time >= contact + spec.rest) {
    if (!act.connected) a.miss = 0.34
    a.cool = spec.cool
    a.action = null
  }
}
