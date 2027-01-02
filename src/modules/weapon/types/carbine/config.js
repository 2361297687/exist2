import { rifle } from '../../core/presets.js'
export default {
  id: 'Carbine',
  scope: true,
  ...rifle,
  effective: 30,
  range: 50,
  remaining: 0.7,
  penetration: 1.15,
  muzzle: 0.926,
  impulse: 1.04,
  capacity: 10,
  delay: 0.32,
  spread: 0.004,
  damage: 174,
  reload: 1.78,
}
