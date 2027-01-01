import behavior from './behavior.js'
import animation from './animation.js'
export default {
  id: 'biter',
  label: '撕咬型',
  name: 'shambler',
  speed: 0.92,
  attack: 'bite',
  ...animation,
  ...behavior,
  spec: {
    start: 0.86,
    reach: 0.94,
    arc: 0.67,
    grip: 0.3,
    wind: 0.68,
    drive: 0.18,
    rest: 0.46,
    travel: 0.11,
    damage: 22,
    cool: 0.48,
  },
}
