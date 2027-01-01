import behavior from './behavior.js'
import animation from './animation.js'
export default {
  id: 'brute',
  label: '重击型',
  name: 'brute',
  speed: 1.02,
  attack: 'hammer',
  ...animation,
  ...behavior,
  spec: {
    start: 1.39,
    reach: 1.1,
    arc: 0.95,
    wind: 0.63,
    drive: 0.2,
    rest: 0.7,
    travel: 0.49,
    damage: 32,
    cool: 0.46,
  },
}
