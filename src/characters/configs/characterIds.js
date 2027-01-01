import { weapons } from './weapons.js'
export const infectedSkins = ['biter', 'runner', 'limper', 'stalker', 'brute', 'weaver']
export const skinNames = {
  survivor: '幸存者',
  partner: '蓝衣同伴',
  biter: '撕咬型',
  runner: '冲锋型',
  limper: '跛行型',
  stalker: '跃扑型',
  brute: '重击型',
  weaver: '变向型',
}
export const attackClip = { hook: 'Claw', tackle: 'Tackle', pounce: 'Pounce', hammer: 'Hammer', rake: 'Rake' }
export function motionId(a, second = false) {
  return a.monster ? (a.style.name === 'shambler' ? 'biter' : a.style.name) : second ? 'partner' : 'survivor'
}

// The same mount and equipment are used in the game and the animation lab.
export const clipWeapons = {
  PistolAim: 'Pistol',
  PistolReload: 'Pistol',
  RoundLoad: 'Revolver',
  RifleAim: 'Rifle',
  RifleReload: 'Rifle',
  ShellLoad: 'Shotgun',
  BatSwing: 'Bat',
  AxeSwing: 'Fire axe',
  SawIdle: 'Chainsaw',
  SawCut: 'Chainsaw',
}
// All configured weapon channels, including any future weapon-specific clips.
export const weaponClips = new Set(
  Object.values(weapons)
    .flatMap((w) => [w.clip, w.activeClip, w.reloadClip])
    .filter(Boolean),
)
export const playerClips = [
  'Idle',
  'Walk',
  'Run',
  'Hit',
  'Resist',
  'StepLeft',
  'StepRight',
  'BackStep',
  'RunLeft',
  'RunRight',
  'RunBack',
  ...weaponClips,
]
