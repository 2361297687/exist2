import { weapons } from '../registry.js'
import { validate } from '../core/validation.js'

// [group, key, label, minimum, maximum, step, unit]. Only these fields can be
// changed by local data. Model sockets, action IDs and contact shapes are fixed.
export function fields(w) {
  const swing = w.action === 'swing'
  const fields = [
    ['打击', 'damage', w.pellets ? '单颗伤害' : '伤害', 1, 500, 1, ''],
    ['打击', 'impulse', '冲击力', 0.05, 3, 0.01, ''],
    ['打击', 'lethalScale', '致死冲量倍率', 0.1, 3, 0.01, '倍'],
    [
      '节奏',
      'delay',
      swing ? '挥击时长' : w.melee ? '切割间隔' : '射击间隔',
      swing ? 0.35 : 0.04,
      swing ? 1.5 : 1,
      0.001,
      '秒',
    ],
  ]
  if (!w.melee) {
    fields.push(
      ['打击', 'penetration', '穿透力', 0.05, 2, 0.01, ''],
      ['节奏', 'capacity', '装弹容量', 1, w.feed ? 12 : 100, 1, '发'],
      ['节奏', 'reload', '空仓换弹', (w.setup ?? 0.62) + 0.3, 8, 0.01, '秒'],
      ['节奏', 'recoil', '后坐力倍率', 0, 3, 0.01, '倍'],
      ['弹道', 'spread', '散布', 0, 0.3, 0.001, '弧度'],
      ['弹道', 'effective', '有效射程', 1, 59, 1, '米'],
      ['弹道', 'range', '最大射程', 2, 60, 1, '米'],
      ['弹道', 'remaining', '最远伤害比例', 0, 1, 0.01, ''],
    )
    if (w.pellets) fields.push(['打击', 'pellets', '单发弹丸数', 1, 20, 1, '颗'])
  }
  return fields
}

export function tune(name, values) {
  const base = weapons[name]
  if (!base) throw new RangeError('未知武器 ' + name)
  const spec = { ...base }
  for (const [, key, , min, max, step] of fields(base)) {
    const value = values?.[key]
    if (!Number.isFinite(value)) continue
    const rounded = Number((Math.round(value / step) * step).toFixed(3))
    spec[key] = Math.min(max, Math.max(min, rounded))
  }
  if (!base.melee) spec.effective = Math.min(spec.effective, spec.range - 1)
  validate(spec)
  return Object.freeze(spec)
}

export function overrides(spec) {
  const base = weapons[spec.id]
  return Object.fromEntries(
    fields(base).flatMap(([, key]) => ((spec[key] ?? 1) === (base[key] ?? 1) ? [] : [[key, spec[key]]])),
  )
}

export function catalog(settings) {
  const specs = Object.create(null)
  for (const name of Object.keys(weapons))
    specs[name] = settings?.[name] ? tune(name, settings[name]) : weapons[name]
  return Object.freeze(specs)
}
