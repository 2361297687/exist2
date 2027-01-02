import { playerStep } from '../movement/motion.js'
export function updatePlayer(game, p, input, dt) {
  if (p.tackleHit) {
    p.tackleHit.time += dt
    if (p.hit <= dt || p.hp <= 0) p.tackleHit = null
  }
  if (p.hp <= 0) {
    game.weapons.beginStep(p, dt)
    p.drive = null
    p.dead += dt
    return
  }
  p.clock = game.elapsed
  if (input.use) game.use(p)
  game.weapons.beginStep(p, dt)
  p.hit = Math.max(0, p.hit - dt)
  p.invincible = Math.max(0, p.invincible - dt)
  const dx = input.dx || 0,
    dz = input.dz || 0
  const oldAngle = p.angle
  if (input.angle != null) p.angle = input.angle
  else if (dx || dz) p.angle = Math.atan2(dx, dz)
  const turn = Math.abs(Math.atan2(Math.sin(p.angle - oldAngle), Math.cos(p.angle - oldAngle)))
  p.turnBlur = Math.max((p.turnBlur || 0) * Math.exp(-dt * 10), Math.min(1, turn / (dt * 8)))
  p.aimPoint = input.sight?.focus?.point
  p.aimPitch += (Math.atan(input.sight?.slope ?? 0) - p.aimPitch) * (1 - Math.exp(-dt * 23))
  const drive = playerStep(p, dx, dz, dt, input.run, game.movement)
  const x = p.x,
    z = p.z
  game.move(p, drive.x * dt, drive.z * dt, dt)
  if (p.x === x) drive.x = 0
  if (p.z === z) drive.z = 0
  game.weapons.act(p, input, dt)
}
