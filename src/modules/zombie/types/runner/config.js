import behavior from './behavior.js'
import animation from './animation.js'
export default {
  id: 'runner',
  label: '冲锋型',
  name: 'runner',
  speed: 1.66,
  attack: 'tackle',
  ...animation,
  ...behavior,
  spec: {
    start: 1.78,
    reach: 1.08,
    arc: 0.58,
    // Faster launch, same complete attack cycle and time between hits.
    wind: 0.18,
    drive: 0.2,
    rest: 0.61,
    travel: 1.06,
    damage: 21,
    cool: 0.51,
  },
}
