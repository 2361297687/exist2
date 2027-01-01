import { playerGait } from './playerGait.js'
import { swingPhase } from './toolMotion.js'
import { Quaternion, Vector3, MathUtils } from 'three'
import { attacks } from './infected.js'
import { attackClip } from './characterIds.js'

// Absolute sampling keeps muzzle queries, paused skin changes and distant
// updates deterministic. No actor-specific state belongs to the shared clip.
const cache = new WeakMap()
function channels(clip) {
  if (!cache.has(clip))
    cache.set(
      clip,
      clip.tracks.map((track) => {
        const [name, property] = track.name.split('.')
        const opposite = name.endsWith('-1')
          ? name.slice(0, -2) + '1'
          : name.endsWith('1')
            ? name.slice(0, -1) + '-1'
            : name
        return { name, opposite, property, read: track.createInterpolant() }
      }),
    )
  return cache.get(clip)
}
export function sampleClip(nodes, clip, phase, mirror = false) {
  const at = MathUtils.clamp(phase, 0, 1) * clip.duration
  for (const { name, opposite, property, read } of channels(clip)) {
    const destination = nodes[mirror ? opposite : name][property]
    destination.fromArray(read.evaluate(at))
    if (property === 'quaternion') destination.normalize()
    if (mirror) {
      if (property === 'position') destination.x *= -1
      else {
        destination.y *= -1
        destination.z *= -1
      }
    }
  }
}
function play(actor, clip, phase, mirror = false) {
  actor.motion = clip.name
  actor.motionPhase = phase
  actor.mirrored = mirror
  sampleClip(actor.nodes, clip, phase, mirror)
}
function bitePhase(time) {
  const { wind, drive, grip, rest } = attacks.bite
  const contact = wind + drive - grip
  const t = Math.max(0, time - grip) % (contact + rest)
  return t < contact ? (0.47 * t) / contact : 0.47 + (0.53 * (t - contact)) / rest
}
function attack(actor, act, clips) {
  const spec = attacks[act.kind]
  if (act.kind === 'bite') {
    if (act.time < spec.grip) return play(actor, clips.get('Grab'), act.time / spec.grip)
    return play(actor, clips.get('Bite'), bitePhase(act.time))
  }
  const name = attackClip[act.kind]
  const fallback = actor.library.get('biter').clips
  const clip = clips.get(name) ?? fallback.get('Claw')
  const claw = clip === fallback.get('Claw')
  const contact = spec.wind + spec.drive
  const phase = claw
    ? act.time < contact
      ? (0.435 * act.time) / contact
      : 0.435 + (0.565 * (act.time - contact)) / spec.rest
    : act.time / (contact + spec.rest)
  play(actor, clip, phase, act.hand === (claw ? 1 : -1))
}
function blend(actor, clip, phase, weight) {
  if (weight === 1) return sampleClip(actor.nodes, clip, phase)
  for (const c of channels(clip)) {
    const v = c.read.evaluate(phase * clip.duration)
    const node = actor.nodes[c.name]
    if (c.property === 'position') node.position.lerp(tmp.fromArray(v), weight)
    else node.quaternion.slerp(q.fromArray(v).normalize(), weight)
  }
}
function reloadPhase(a) {
  const { individual, open, total, interval, missing } = a.refill
  const elapsed = total - a.loading
  if (!individual) return elapsed / total
  // Enter once, loop the cartridge insertion, then close once.
  if (elapsed < open) return elapsed / 1.05
  const rounds = (elapsed - open) / interval
  return rounds < missing ? (open + (rounds % 1) * 0.43) / 1.05 : 1 - a.loading / 1.05
}
function equipment(a, clips, t) {
  const sidearm = a.weapon === 'Pistol' || a.weapon === 'Revolver'
  if (a.loading && a.refill) {
    const name =
      a.weapon === 'Revolver'
        ? 'RoundLoad'
        : a.weapon === 'Shotgun'
          ? 'ShellLoad'
          : sidearm
            ? 'PistolReload'
            : 'RifleReload'
    return [clips.get(name), reloadPhase(a)]
  }
  if (a.weapon === 'Bat' || a.weapon === 'Fire axe')
    return [clips.get(a.weapon === 'Bat' ? 'BatSwing' : 'AxeSwing'), swingPhase(a)]
  const name =
    a.weapon === 'Chainsaw' ? (a.saw?.active ? 'SawCut' : 'SawIdle') : sidearm ? 'PistolAim' : 'RifleAim'
  const clip = clips.get(name)
  return [clip, (t % clip.duration) / clip.duration]
}
const up = new Vector3(0, 1, 0),
  turn = new Quaternion(),
  offset = new Vector3(),
  rotation = new Quaternion()
// Keep the moving pelvis and legs. The held weapon and upper body stay in
// the same frame as each other, even while running sideways.
function movingCarry(actor, clip, phase) {
  const { swing, pose } = actor.entity
  turn.setFromAxisAngle(up, swing ? swing.heading - pose.hips : 0)
  offset.copy(actor.pelvis.position)
  rotation.copy(actor.pelvis.quaternion).invert().multiply(turn)
  for (const c of channels(clip)) {
    if (/^(thigh|shin|foot)/.test(c.name)) continue
    const v = c.read.evaluate(phase * clip.duration)
    if (c.name === 'pelvis') {
      if (c.property === 'position') offset.sub(tmp.fromArray(v).applyQuaternion(turn))
      else rotation.multiply(q.fromArray(v))
    } else actor.nodes[c.name][c.property].fromArray(v)
  }
  offset.add(
    tmp
      .copy(actor.body.position)
      .applyQuaternion(rotation)
      .sub(actor.body.position)
      .applyQuaternion(actor.pelvis.quaternion)
      .negate(),
  )
  actor.body.quaternion.premultiply(rotation)
  actor.grip.position.applyQuaternion(turn).add(offset)
  actor.grip.quaternion.premultiply(turn)
  actor.equipmentMotion = clip.name
}
const tmp = new Vector3(),
  q = new Quaternion()
export function applyMotion(actor, a, t) {
  const asset = actor.library.get(actor.behavior) ?? actor.library.get(a.monster ? 'biter' : 'survivor')
  const clips = asset.clips
  actor.equipmentMotion = null
  const action = a.action ?? a.interrupted
  if (action?.kind) {
    attack(actor, action, clips)
    // A broken hold or interrupted strike releases toward the matching GLB
    // rest pose. Neither clip is synthesized from procedural joint angles.
    if (action.weight < 1) {
      const idle = clips.get('Idle')
      blend(actor, idle, (a.clock % idle.duration) / idle.duration, 1 - action.weight)
    }
    return
  }
  const g = a.pose
  const phase = (g.phase + 0.5) % 1
  if (a.monster) {
    if (a.roar && clips.has('Tackle'))
      return play(actor, clips.get('Tackle'), 0.15 * Math.sin((Math.PI * a.roar) / 0.53))
    if (a.stumble)
      return play(actor, clips.get('Tackle') ?? actor.library.get('biter').clips.get('Grab'), 0.18)
    if (g.moving && Math.hypot(g.vx, g.vz) >= 0.04)
      return play(actor, clips.get(clips.has('Run') && a.runBlend > 0.5 ? 'Run' : 'Walk'), phase)
  } else {
    if (g.moving) {
      actor.motion = playerGait(g, (name, u, w) => blend(actor, clips.get(name), u, w))
      actor.motionPhase = phase
      actor.mirrored = false
    }
    // Only stationary actions take over the legs. A paused swing or a
    // looping saw must never stop the independent locomotion clock.
    const apply = g.moving ? movingCarry : play
    if (!a.swing && !a.loading && !(a.weapon === 'Chainsaw' && a.saw?.active)) {
      if (a.grabbedBy?.action) return apply(actor, clips.get('Resist'), bitePhase(a.grabbedBy.action.time))
      if (a.hit) return apply(actor, clips.get('Hit'), 1 - a.hit / 0.55)
    }
    if (a.weapon) return apply(actor, ...equipment(a, clips, t))
    if (g.moving) return
  }
  const idle = clips.get('Idle')
  play(actor, idle, ((a.monster ? a.clock : t) % idle.duration) / idle.duration)
}
