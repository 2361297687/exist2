import { rifle } from '../../core/presets.js'
export default {
  id: 'LMG',
  heavy: true,
  ...rifle,
  setup: 0.92,
  effective: 22,
  range: 45,
  remaining: 0.6,
  penetration: 1.08,
  muzzle: 0.926,
  impulse: 0.85,
  capacity: 60,
  delay: 0.081,
  spread: 0.064,
  damage: 51,
  reload: 3.84,
  auto: true,
}
