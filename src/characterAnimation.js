import { Quaternion, MathUtils } from 'three'
import { attacks } from './infected.js'
import { attackClip } from './characterIds.js'

const sampleQ = new Quaternion()
const cache = new WeakMap()
const smooth = MathUtils.smoothstep

// Sample absolute clip time. A controller drawing twice for a muzzle query
// must not advance animation twice. Cached interpolants are read synchronously.
function channels(clip) {
  if (!cache.has(clip)) {
    cache.set(
      clip,
      clip.tracks.flatMap((track) => {
        const [name, property] = track.name.split('.')
        if (name === 'weaponSocket') return []
        const opposite = name.endsWith('-1')
          ? name.slice(0, -2) + '1'
          : name.endsWith('1')
            ? name.slice(0, -1) + '-1'
            : name
        const group = /^(arm|fore|hand|knuckles)/.test(name)
          ? 'arms'
          : /^(pelvis|thigh|shin|foot)/.test(name)
            ? 'legs'
            : 'torso'
        return [
          { name, opposite, position: property === 'position', group, sample: track.createInterpolant() },
        ]
      }),
    )
  }
  return cache.get(clip)
}

function layer(actor, clip, phase, legs, torso, arms, mirror = false) {
  if (!clip || !(legs || arms || torso)) return
  const time = MathUtils.clamp(phase, 0, 1) * clip.duration
  for (const c of channels(clip)) {
    const weight = c.group === 'arms' ? arms : c.group === 'legs' ? legs : torso
    if (!weight) continue
    const bone = actor.bones[mirror ? c.opposite : c.name]
    const v = c.sample.evaluate(time)
    if (c.position) {
      // Hip height belongs to the mesh in the live rig, to pelvis in GLB.
      actor.model.position.y += weight * (v[1] - actor.model.position.y)
      bone.position.x += weight * ((mirror ? -v[0] : v[0]) - bone.position.x)
      bone.position.z += weight * (v[2] - bone.position.z)
    } else {
      sampleQ.fromArray(v)
      if (mirror) {
        sampleQ.y *= -1
        sampleQ.z *= -1
      }
      bone.quaternion.slerp(sampleQ, weight)
    }
  }
  actor.motion = clip.name
}

function bitePhase(time) {
  const { grip, wind, drive, rest } = attacks.bite
  const contact = wind + drive - grip
  const t = (time - grip) % (contact + rest)
  return t < contact ? (0.47 * t) / contact : 0.47 + (0.53 * (t - contact)) / rest
}

// Use authored motion for the base pose and layer the live targeting,
// hand constraints, wounds and hit response on the actual skeleton.
export function applyMotion(actor, a, t) {
  actor.motion = 'dynamic'
  const asset = actor.library?.get(actor.behavior)
  if (!asset || a.hp <= 0 || a.impact || a.interrupted || a.stumble || a.roar || a.tackleHit) return
  const { clips } = asset,
    g = a.pose
  const injuredArm = a.wounds?.arm1 || a.wounds?.['arm-1']
  const act = a.action
  if (act) {
    const spec = attacks[act.kind]
    const weight = (act.weight ?? 1) * smooth(act.time, 0, 0.068)
    if (act.kind === 'bite') {
      const grabbing = act.time < spec.grip
      const phase = grabbing ? act.time / spec.grip : bitePhase(act.time)
      // Live IK retains reach when the target moves during a hold.
      const offset = Math.hypot(act.gripX ?? 0, (act.gripZ ?? 0.74) - 0.74)
      const hands = injuredArm ? 0 : weight * (1 - smooth(offset, 0.025, 0.18))
      layer(actor, clips.get(grabbing ? 'Grab' : 'Bite'), phase, 0.54 * weight, 0.89 * weight, hands)
    } else {
      const name = attackClip[act.kind]
      const clip = clips.get(name)
      const contact = spec.wind + spec.drive
      let phase = act.time / (contact + spec.rest)
      const biter = actor.behavior === 'biter'
      if (biter && act.kind === 'hook')
        phase =
          act.time < contact
            ? (0.435 * act.time) / contact
            : 0.435 + (0.565 * (act.time - contact)) / spec.rest
      const w = weight * (1 - smooth(phase, 0.8, 1))
      // Jump height and planted feet remain in the live attack solver.
      layer(actor, clip, phase, 0, w * 0.84, injuredArm ? 0 : w * 0.85, act.hand !== (biter ? -1 : 1))
    }
    return
  }
  if (a.swing) {
    if (a.weapon === 'Bat' && a.swing.kind === 'sweep') {
      const u = a.swing.time / a.swing.duration
      layer(actor, clips.get('BatSwing'), u, 0, 0.55 * (1 - smooth(u, 0.46, 0.67)) * smooth(u, 0, 0.14), 0)
    }
    return
  }
  if (a.grabbedBy?.action) {
    const phase = bitePhase(a.grabbedBy.action.time)
    layer(actor, clips.get('Resist'), phase, 0, 0.44 * g.struggle, a.weapon ? 0 : g.struggle)
    return
  }
  if (!a.monster && a.hit) {
    const u = 1 - Math.min(1, a.hit / 0.55)
    layer(actor, clips.get('Hit'), u, 0, 0, a.weapon ? 0 : 0.77)
    return
  }
  const speed = Math.hypot(g.vx, g.vz)
  const moving = smooth(speed, 0.04, a.monster ? 0.59 : 1.58)
  const forward = smooth(g.front, 0.52, 0.97) * (1 - smooth(Math.abs(g.turnRate), 1.9, 6))
  const aligned = moving * forward * (1 - (a.limp || 0))
  const hands = a.weapon || injuredArm ? 0 : 1
  const torso = a.weapon ? 0 : 1
  const idle = clips.get('Idle')
  const rest = (1 - moving) * (a.weapon ? 0 : 1)
  layer(actor, idle, ((a.monster ? a.clock : t) % idle.duration) / idle.duration, rest, rest, rest * hands)
  if (a.weapon === 'Pistol' && !a.loading && !a.kick) {
    layer(actor, clips.get('PistolAim'), (t % 3.55) / 3.55, 0.55 * (1 - moving), 0.5 * (1 - moving), 0)
  }
  const run = a.monster ? a.runBlend : g.sprint
  const phase = (g.phase + 0.5) % 1
  layer(actor, clips.get('Walk'), phase, aligned * 0.8, aligned * torso, aligned * hands)
  layer(actor, clips.get('Run'), phase, aligned * run * 0.86, aligned * run * torso, aligned * run * hands)
}
