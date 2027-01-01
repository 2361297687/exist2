import behavior from './behavior.js'
import animation from './animation.js'
export default {
  id: 'weaver',
  label: '变向型',
  name: 'weaver',
  speed: 1.79,
  attack: 'rake',
  ...animation,
  ...behavior,
  spec: {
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
