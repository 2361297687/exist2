import { weapons } from '../configs/weapons.js'
import { playerGait } from '../animation/playerGait.js'
import { Quaternion, Vector3, MathUtils } from 'three'
import paths from './weaponPaths.json' with { type: 'json' }

export const toolDuration = (name) => paths[name].duration

export function swingPhase(a) {
  const s = a.swing
  if (!s) {
    if (!a.reverse) return 0
    if (!weapons[a.weapon].returnToGuard) return 0.54
    return 0.54 + 0.46 * MathUtils.clamp(1 - a.chain / 0.38, 0, 1)
  }
  if (s.lift) return 1 - (0.46 * s.lift) / 0.38
  const u = MathUtils.clamp(s.time / s.duration, 0, 1)
  const reverse = s.kind === 'backhand'
  const [start, end] = weapons[a.weapon].swingWindow
  // Load, accelerate through contact, then settle on the other side.
  const x = MathUtils.clamp((u - start) / (end - start), 0, 1)
  const phase = reverse
    ? u < start
      ? 0.54 - (0.04 * u) / start
      : u < end
        ? 0.5 - 0.19 * x
        : 0.31 * (1 - MathUtils.smoothstep(u, end, 1))
    : u < start
      ? (0.31 * u) / start
      : u < end
        ? 0.31 + 0.19 * x
        : 0.5 + 0.04 * MathUtils.smoothstep(u, end, 0.9)
  return s.wall
    ? MathUtils.lerp(phase, reverse ? 0.54 : 0, MathUtils.smoothstep(s.wall.age, 0, 0.264))
    : phase
}

const up = new Vector3(0, 1, 0)
const from = new Vector3(),
  to = new Vector3(),
  pivot = new Vector3()
function anchor(name, phase) {
  const path = paths.anchors[name]
  const t = MathUtils.clamp(phase, 0, 1) * (path.length / 3 - 1)
  const i = Math.floor(t)
  return from.fromArray(path, i * 3).lerp(to.fromArray(path, Math.ceil(t) * 3), t - i)
}
export function socketAt(p, name, phase, heading) {
  const { position, quaternion } = paths[name]
  const at = MathUtils.clamp(phase, 0, 1) * (position.length / 3 - 1)
  const i = Math.floor(at),
    j = Math.ceil(at)
  const q = new Quaternion()
    .fromArray(quaternion, 4 * i)
    .slerp(new Quaternion().fromArray(quaternion, 4 * j), at - i)
  const base = new Vector3().fromArray(position, 3 * i).lerp(new Vector3().fromArray(position, 3 * j), at - i)
  const turn = new Quaternion().setFromAxisAngle(up, heading)
  if (p.pose.moving) {
    // Same chest-relative transform as movingCarry, even between draw calls.
    pivot.set(0, 0, 0)
    playerGait(p.pose, (clip, u, w) => pivot.lerp(anchor(clip, u), w))
    base.sub(anchor(name, phase)).applyQuaternion(turn).add(pivot.applyAxisAngle(up, p.pose.hips))
  } else base.applyQuaternion(turn)
  base.add(new Vector3(p.x, 0, p.z))
  q.premultiply(turn)
  return { base, q, heading }
}
