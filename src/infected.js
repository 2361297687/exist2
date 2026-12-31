// Behaviour and costume are independent. Each group of six spawns has a mix
// of different rhythms, ranges and silhouette changes.
export const behaviours = [
  { name: 'shambler', speed: 0.92, cadence: 0.72, lift: 0.57, attack: 'bite' },
  { name: 'runner', speed: 1.66, cadence: 1.07, lift: 1.04, attack: 'tackle' },
  { name: 'limper', speed: 1.08, cadence: 0.86, lift: 0.69, attack: 'hook' },
  { name: 'stalker', speed: 1.53, cadence: 1.14, lift: 0.85, attack: 'pounce' },
  { name: 'brute', speed: 1.02, cadence: 0.77, lift: 0.83, attack: 'hammer' },
  { name: 'weaver', speed: 1.79, cadence: 1.05, lift: 0.97, attack: 'rake' },
]

// A lunge is measured in metres. Windup, contact and recovery share a clock
// between collision detection, the articulated pose and the sound effects.
export const attacks = {
  bite: {
    start: 0.86,
    reach: 0.94,
    arc: 0.67,
    grip: 0.3,
    wind: 0.68,
    drive: 0.18,
    rest: 0.46,
    travel: 0.11,
    damage: 22,
    cool: 0.48,
  },
  tackle: {
    start: 1.78,
    reach: 1.08,
    arc: 0.58,
    // Faster launch, same complete attack cycle and time between hits.
    wind: 0.18,
    drive: 0.2,
    rest: 0.61,
    travel: 1.06,
    damage: 21,
    cool: 0.51,
  },
  hook: {
    start: 1.26,
    reach: 1.27,
    arc: 1.21,
    wind: 0.28,
    drive: 0.18,
    rest: 0.39,
    travel: 0.25,
    damage: 17,
    cool: 0.41,
  },
  pounce: {
    start: 2.31,
    reach: 1.02,
    arc: 0.63,
    wind: 0.47,
    drive: 0.36,
    rest: 0.58,
    travel: 1.53,
    damage: 24,
    cool: 0.52,
  },
  hammer: {
    start: 1.39,
    reach: 1.1,
    arc: 0.95,
    wind: 0.63,
    drive: 0.2,
    rest: 0.7,
    travel: 0.49,
    damage: 32,
    cool: 0.46,
  },
  rake: {
    start: 1.18,
    reach: 1.21,
    arc: 1.07,
    wind: 0.21,
    drive: 0.16,
    rest: 0.33,
    travel: 0.26,
    damage: 15,
    cool: 0.36,
  },
}
const smooth = (x) => {
  x = Math.max(0, Math.min(1, x))
  return x * x * (3 - 2 * x)
}
// The initial reach and step happen once. Only the motion between a
// secured grip and the end of the recoil repeats on subsequent bites.
const bitePeriod = attacks.bite.wind + attacks.bite.drive + attacks.bite.rest - attacks.bite.grip

export function attackFrame(action) {
  const { wind, drive, rest, grip } = attacks[action.kind]
  const t = grip && action.time >= grip ? grip + ((action.time - grip) % bitePeriod) : action.time
  const pull = smooth(action.time / wind)
  const swing = smooth((t - wind) / drive)
  const strike = swing * (1 - smooth((t - wind - drive) / rest))
  // The arms follow through after contact while the jaw closes sharply.
  const after = t - wind - drive
  const follow = smooth(after / 0.115) * (1 - smooth((after - 0.115) / (rest - 0.115)))
  const clampJaw = smooth((after + 0.032) / 0.068) * (1 - smooth((after - 0.135) / 0.14))
  const gape = grip ? smooth((t - grip - 0.045) / 0.26) * (1 - smooth(after / 0.1)) : 0
  return {
    after,
    gape,
    follow,
    clampJaw,
    windup: grip ? pull - strike : pull * (1 - swing),
    strike,
    flight: Math.sin(Math.PI * swing),
    swing,
  }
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
    hand: a.action?.hand,
    time: a.action?.time,
    roar: a.roar,
    span: a.action?.span,
    connected: a.action?.connected,
    travel: a.action?.travel,
    gripX: a.action?.gripX,
    gripZ: a.action?.gripZ,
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
  const type = a.style.name
  const phase = a.pose.phase * 2 * Math.PI
  a.roar = Math.max(0, a.roar - dt)
  a.rush = Math.max(0, a.rush - dt)
  if (!(a.limp > 0.48) && type === 'runner' && clear && d > 2.4 && d < 8.3 && !a.rush && !a.hit && !a.cool) {
    a.roar = 0.53
    a.rush = 5.6
    events.push({ type: 'roar', strength: Math.min(1, 3.5 / d) })
  }
  const sprint = a.rush > 2.35 && clear && !a.roar
  // Lift the hands during the warning itself. Keep that reach through
  // acceleration, then ease it away if line of sight breaks.
  if (type === 'runner') {
    const goal = a.roar ? smooth((0.53 - a.roar) / 0.36) : Number(sprint)
    a.grasp += (goal - a.grasp) * (1 - Math.exp(-dt * (goal > a.grasp ? 23 : 7)))
  }
  a.runBlend += (Number(sprint) - a.runBlend) * (1 - Math.exp(-dt * 10))
  if (a.stumble || a.hit || a.roar || d < 0.71) return { dx: 0, dz: 0 }
  let v = a.pace,
    side = 0
  if (type === 'shambler') v *= 1 - 0.31 * Math.sin(2 * phase + 0.53)
  if (type === 'limper') v *= 1 + 0.42 * Math.sin(phase) * (a.variant % 2 ? -1 : 1)
  if (type === 'runner') v += a.runBlend * (2.28 + 0.26 * Math.sin(2 * phase))
  if (type === 'stalker') v *= 1 + 0.13 * Math.sin(2 * phase)
  if (type === 'weaver' && clear && d > 1.55) side = 0.81 * Math.sin(a.clock * 4.1)
  if (type === 'brute') v *= 1 + 0.24 * Math.cos(phase * 2)
  if (a.limp) v *= 1 - a.limp * (0.48 + 0.24 * Math.sin(phase))
  const s = Math.sin(a.angle),
    c = Math.cos(a.angle)
  return { dx: s * v + c * side, dz: c * v - s * side }
}

// Once committed the attacker cannot turn to follow a dodge or switch
// victims mid-swing. Test the swept distance again when the blow lands.
export function startAttack(a, p, d, clear) {
  if (!clear || a.hit || a.cool || a.roar || a.action) return
  const left = a.wounds?.['arm-1'] || 0,
    right = a.wounds?.arm1 || 0
  const impaired = Math.max(left, right) > 0.52
  if (impaired) a.hand = left > right ? 1 : -1
  const kind =
    impaired || (a.limp > 0.48 && ['tackle', 'pounce'].includes(a.style.attack))
      ? 'hook'
      : a.style.attack === 'bite' && d > attacks.bite.start
        ? 'hook'
        : a.style.attack
  if (d > attacks[kind].start) return
  if (Math.cos(a.angle - a.pose.aim) < 0.74) return
  // Remember the anticipated contact plane. Once the lunge commits,
  // the hands must not track a player who has dodged the strike.
  // Scale the full drive curve at short range instead of stopping it
  // halfway through when the attacker reaches the target.
  const gap = kind === 'bite' ? 0.68 : 0.57
  const travel = Math.min(attacks[kind].travel, Math.max(0, d - gap))
  const span = Math.max(0.57, d - travel)
  a.action = { kind, time: 0, angle: a.angle, target: p, hand: a.hand, span, travel }
  if (kind === 'tackle') {
    a.action.carry = 0.14 * a.runBlend
    a.action.origin = { x: a.x, z: a.z }
  }
  if (kind === 'bite') {
    a.action.gripZ = d
    a.action.nextBite = attacks.bite.wind + attacks.bite.drive
  }
  a.hand *= -1
}

// A charging runner spends a small part of the existing travel budget
// planting the push foot, then hits at speed instead of easing to a stop.
function travelFraction(act, spec) {
  const u = (act.time - spec.wind) / spec.drive
  if (act.kind !== 'tackle') return smooth(u)
  const carry = act.carry ?? 0
  if (u < 0) return carry * (1 - (1 - act.time / spec.wind) ** 4)
  if (u >= 1) return 1
  return carry + (1 - carry) * u * u * (2 - u)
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
  const before = travelFraction(act, spec)
  act.time += dt
  const drive = travelFraction(act, spec)
  const dx = Math.sin(act.angle),
    dz = Math.cos(act.angle)
  // Don't let the attacker run through the victim during a short-range leap.
  const sep = Math.hypot(p.x - a.x, p.z - a.z)
  const travel = Math.min(act.travel * (drive - before), Math.max(0, sep - 0.57))
  game.move(a, travel * dx, travel * dz, dt)
  // Check both hands before opening the jaw and throughout the hold.
  // The player can still move, so leaving the grasp cancels the bite.
  if (act.kind === 'bite') {
    const x = p.x - a.x,
      z = p.z - a.z
    const across = x * dz - z * dx,
      forward = x * dx + z * dz
    if (act.time >= spec.grip) {
      if (
        p.hp <= 0 ||
        // Hit immunity after a bite blocks damage, never an existing hold.
        (p.grabbedBy !== a && (p.grabbedBy || p.invincible)) ||
        forward < 0 ||
        Math.abs(across) > 0.27 ||
        Math.hypot(x, z) >= spec.reach ||
        !unobstructed(a, p)
      )
        return breakGrip(a)
      if (!p.grabbedBy) {
        p.grabbedBy = a
        game.events.push({ type: 'grab' })
      }
    }
    // Follow small shifts in the target's shoulders, not a dodging target.
    // Smooth the approach so neither wrist snaps on the catch frame.
    const track = 1 - Math.exp(-38 * dt)
    const side = Math.max(-0.22, Math.min(0.22, across))
    act.gripX = (act.gripX ?? 0) * (1 - track) + side * track
    act.gripZ += (Math.max(0.54, Math.min(spec.reach, forward)) - act.gripZ) * track
  }
  const contact = spec.wind + spec.drive
  if (!act.resolved && act.time >= (act.nextBite ?? contact)) {
    if (act.kind === 'bite') act.nextBite += bitePeriod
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
      p.hp = Math.max(0, p.hp - Math.round(spec.damage * (1 - 0.65 * (a.wounds?.['arm' + act.hand] || 0))))
      if (!p.hp && p.grabbedBy) breakGrip(p.grabbedBy)
      p.hit = 0.55
      p.invincible = 0.82
      p.fall = act.angle
      if (act.kind === 'tackle') {
        act.connected = true
        // A short-range snap has less momentum than a full run-up.
        const distance = Math.hypot(a.x - act.origin.x, a.z - act.origin.z)
        const strength = 0.48 + 0.52 * Math.min(1, distance / spec.travel)
        p.tackleHit = { strength, time: 0, angle: act.angle }
        game.events.push({ type: 'hurt', kind: act.kind, strength })
      } else game.events.push({ type: 'hurt', kind: act.kind })
    }
  }
  if (act.resolved && act.time >= contact + spec.rest) {
    a.cool = spec.cool
    a.action = null
  }
}
