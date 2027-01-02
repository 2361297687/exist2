import { pistol } from '../../core/presets.js'
export default {
  id: 'Revolver',
  ...pistol,
  tip: [0, 0.052, 0.296],
  reloadClip: 'RoundLoad',
  feed: 'cylinder',
  effective: 18,
  range: 35,
  remaining: 0.55,
  penetration: 0.86,
  muzzle: 0.926,
  impulse: 0.93,
  capacity: 6,
  delay: 0.31,
  spread: 0.009,
  damage: 140,
  reload: 1.32,
}
