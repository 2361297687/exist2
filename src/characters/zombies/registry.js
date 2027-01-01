import biter from './biter.js'
import runner from './runner.js'
import limper from './limper.js'
import stalker from './stalker.js'
import brute from './brute.js'
import weaver from './weaver.js'
export const behaviours = [biter, runner, limper, stalker, brute, weaver]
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
