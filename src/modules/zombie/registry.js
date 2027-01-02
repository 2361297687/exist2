import biter from './types/biter/config.js'
import runner from './types/runner/config.js'
import limper from './types/limper/config.js'
import stalker from './types/stalker/config.js'
import brute from './types/brute/config.js'
import weaver from './types/weaver/config.js'
export const behaviours = [biter, runner, limper, stalker, brute, weaver]
for (const field of ['id', 'name', 'attack']) {
  if (new Set(behaviours.map((type) => type[field])).size !== behaviours.length)
    throw new Error('重复的丧尸配置字段 ' + field)
}
export const zombieSkins = Object.fromEntries(behaviours.map((b) => [b.id, b.label]))
export const infectedSkins = behaviours.map((b) => b.id)
export const attackTypes = Object.fromEntries(behaviours.map((b) => [b.attack, b]))
export const attacks = Object.fromEntries(behaviours.map((b) => [b.attack, b.spec]))
export const extraClips = {
  IdleSway: '摇晃待机',
  IdleHang: '垂臂喘息',
  IdleTwitch: '颈部抽动',
  WalkDrag: '拖步',
  WalkReach: '伸手逼近',
  WalkSlack: '垂肩行进',
  Alert: '警觉',
  Search: '环顾搜索',
  Turn: '转身探查',
  Stumble: '失衡踉跄',
  Miss: '扑空收势',
  Fall: '扑倒',
  Rise: '撑地起身',
  Crawl: '匍匐',
  GroundStrike: '伏地抓击',
}
export const clipLabels = {
  ...extraClips,
  ...Object.fromEntries(behaviours.flatMap((b) => b.variants.map((v) => [v.clip, v.label]))),
}
export const attackClip = Object.fromEntries(behaviours.map((b) => [b.attack, b.clip]))

export function requiredClips(id) {
  const type = behaviours.find((b) => b.id === id)
  if (!type) return
  return [
    'Idle',
    'Walk',
    type.clip,
    ...type.additional,
    ...Object.keys(extraClips),
    ...type.variants.map((v) => v.clip),
  ]
}
