import behavior from './behavior.js'
import animation from './animation.js'
export default {
  id: 'limper',
  label: '跛行型',
  name: 'limper',
  speed: 1.08,
  attack: 'hook',
  ...animation,
  ...behavior,
  spec: {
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
}
