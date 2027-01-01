import { behaviours } from '../registry.js'
// label, default, minimum, maximum, step, unit
export const fields = {
  health: ['生命值', 500, 50, 2500, 50, ''],
  speed: ['移动速度', 1, 0.25, 2, 0.05, '倍'],
  damage: ['攻击伤害', 1, 0, 3, 0.05, '倍'],
  attackRate: ['攻击速度', 1, 0.5, 2, 0.05, '倍'],
  impulse: ['受击冲力', 1, 0.2, 2, 0.05, '倍'],
  slide: ['倒地滑行', 1, 0.4, 2, 0.05, '倍'],
  resistance: ['失衡抗性', 1, 0.5, 2, 0.05, '倍'],
  vision: ['视野距离', 18, 2, 35, 1, '米'],
  angle: ['视野角度', 130, 40, 360, 5, '°'],
  hearing: ['听觉范围', 1, 0, 2, 0.05, '倍'],
  memory: ['追踪记忆', 12, 1, 30, 1, '秒'],
}
export function settings(data, health) {
  return Object.fromEntries(
    behaviours.map(({ id }) => {
      const row = data?.[id],
        values = { attack: row?.attack !== false, chase: row?.chase !== false }
      for (const [key, [, base, min, max]] of Object.entries(fields)) {
        const v = row?.[key]
        values[key] = Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : base
      }
      if (health != null) values.health = health
      return [id, values]
    }),
  )
}
export function configure(game, id, patch) {
  const tuning = game.zombieSettings[id]
  const next = settings({ [id]: { ...tuning, ...patch } })[id]
  if (next.health !== tuning.health)
    for (const a of game.enemies) {
      if (a.hp > 0 && a.tuning === tuning)
        a.hp = Math.max(1, Math.round((a.hp * next.health) / tuning.health))
    }
  Object.assign(tuning, next)
}
