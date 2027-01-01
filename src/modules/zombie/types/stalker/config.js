import behavior from './behavior.js'
import animation from './animation.js'
export default {
  id: 'stalker',
  label: '跃扑型',
  name: 'stalker',
  speed: 1.53,
  attack: 'pounce',
  ...animation,
  ...behavior,
  spec: {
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
}
