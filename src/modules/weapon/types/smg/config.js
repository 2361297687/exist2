import { rifle } from '../../core/presets.js'
export default {
  id: 'SMG',
  compact: true,
  ...rifle,
  tip: [0, 0.064, 0.367],
  effective: 10,
  range: 25,
  remaining: 0.35,
  penetration: 0.38,
  muzzle: 0.79,
  impulse: 0.49,
  capacity: 32,
  delay: 0.085,
  spread: 0.061,
  damage: 37,
  reload: 2.04,
  auto: true,
}
