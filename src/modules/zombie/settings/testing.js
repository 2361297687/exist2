import { distance, angleTo } from '../../../spatial.js'
import { behaviours } from '../registry.js'

export function spawnTests(game, style, count) {
  const p = game.players.find((p) => p.hp > 0)
  if (!p) return 0
  let placed = 0
  for (let i = 0; i < 160 && placed < count; i++) {
    const angle = p.angle + ((i % 16) * Math.PI) / 8
    const r = 2.4 + Math.floor(i / 16) * 0.91
    const point = { x: p.x + Math.sin(angle) * r, z: p.z + Math.cos(angle) * r }
    if (game.solid(point.x, point.z, 0.42) || game.obstructed(p, point)) continue
    if (
      game.players.some((b) => distance(b, point) < 1.4) ||
      game.enemyQueries.nearby(point, 0.9, false).some((b) => distance(b, point) < 0.9)
    )
      continue
    const type = style ?? placed % behaviours.length
    const a = game.spawn(type, {
      ...point,
      alert: true,
      variant: typeof type === 'number' ? type : behaviours.findIndex((b) => b.id === type),
      facing: angleTo(point, p),
    })
    if (!a) continue
    a.test = true
    placed++
  }
  return placed
}
export function clearTests(system) {
  for (const a of [...system.enemies]) if (a.test) system.remove(a)
}
export const stateLabels = {
  idle: '待机',
  wander: '游荡',
  alert: '警觉',
  turn: '转身',
  search: '搜索',
  investigate: '调查',
  chase: '追击',
  roar: '嘶吼',
  charge: '冲锋',
  windup: '蓄力',
  attack: '出击',
  bite: '撕咬',
  recover: '收势',
  miss: '扑空',
  stagger: '踉跄',
  flinch: '轻伤',
  recoil: '击退',
  down: '倒地',
  fall: '失衡',
  rise: '起身',
  crawl: '爬行',
  dead: '死亡',
}
