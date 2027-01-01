import { clamp, wrap, measure, mix } from '../../character/pose.js'
export function chargeWeight(runBlend) {
  const t = Math.max(0, Math.min(1, runBlend / 0.92))
  return t * t * (3 - 2 * t)
}

export function advanceMotion(a, dx, dz, dt) {
  const g = a.pose
  const act = a.action
  const planted = (act?.kind === 'bite' || act?.kind === 'hook') && !act.cancelled
  const { speed, rate, moving } = measure(g, planted ? 0 : dx, planted ? 0 : dz, dt)
  const denom = Math.max(0.3, Math.hypot(g.vx, g.vz)),
    x = g.vx / denom,
    z = g.vz / denom
  g.walkWeight = clamp((g.walkWeight ?? 0) + (moving ? 9 : -9) * dt, 0, 1)
  const look = wrap(g.aim + clamp(wrap(a.angle - g.aim) * (1 - Math.exp(-dt * 16)), -8 * dt, 8 * dt))
  const front = Math.sin(look) * x + Math.cos(look) * z
  const side = Math.cos(look) * x - Math.sin(look) * z
  const desired = look + (moving ? side * (0.36 + 0.49 * front) : 0)
  const turn = wrap(desired - g.hips)
  g.turnRate = mix(g.turnRate, clamp(turn * (moving ? 13 : 10), -9, 9), 1 - Math.exp(-dt * 30))
  g.hips = wrap(g.hips + g.turnRate * dt)
  g.aim = wrap(g.hips + clamp(wrap(look - g.hips), -0.98, 0.98))
  g.front = mix(g.front, moving ? front : 0, rate)
  g.side = mix(g.side, moving ? side : 0, rate)
  if (!moving) return
  const [walk, sprint = walk] = a.style.cycle
  const length = a.crawling ? 0.7 : mix(walk, sprint, chargeWeight(a.runBlend)) * a.build
  g.phase = (g.phase + dt * Math.min(1.95, speed / length)) % 1
}
