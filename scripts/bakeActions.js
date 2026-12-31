// Add animation channels directly to the independent GLBs. Original accessors,
// textures and the first seven authored clips stay byte-for-byte intact.
import { readFile, writeFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Quaternion, Vector3, Matrix4, MathUtils, Euler } from 'three'
import { boneNames, rigParts } from '../src/humanoid.js'
import { reloadFrame } from '../src/reload.js'
globalThis.self = globalThis
globalThis.createImageBitmap = async (blob) => ({ size: blob.size })
const tau = 2 * Math.PI
const { sin, cos, PI } = Math
const vec = (...v) => new Vector3(...v)
const rot = (pitch = 0, yaw = 0, roll = 0) =>
  new Quaternion().setFromEuler(new Euler(pitch, yaw, roll, 'YXZ'))
const ease = (t, a, b) => MathUtils.smoothstep(t, a, b)
const pulse = (t, a, b, c) => ease(t, a, b) - ease(t, b, c)
const mix = MathUtils.lerp

// Two-link reach with a prescribed bend plane. The upper bone carries
// rotation and the knee/elbow remains a hinge, even across the midline.
function reach(upper, lower, parent, target, pole, leg = false, palm = 0) {
  const sign = leg ? 1 : -1
  const a = -lower.position.y,
    b = leg ? 0.43 : 0.324 + palm
  const dir = target.clone().sub(upper.getWorldPosition(vec()))
  const limit = a + b - 0.002
  const distance = dir.length()
  const soft = leg ? 0 : 0.079 * (1 - palm / 0.064)
  const d =
    soft && distance > limit - soft
      ? limit - soft * Math.exp(-(distance - limit + soft) / soft)
      : MathUtils.clamp(distance, 0.21, limit)
  dir.normalize()
  const x = pole.cross(dir).normalize().multiplyScalar(sign)
  const bend = dir.clone().cross(x).multiplyScalar(sign)
  const along = (a * a + d * d - b * b) / (2 * d)
  const up = dir
    .multiplyScalar(-along)
    .addScaledVector(bend, -Math.sqrt(Math.max(0, a * a - along * along)))
    .normalize()
  const q = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, up, x.clone().cross(up)))
  upper.quaternion.copy(parent.clone().invert()).multiply(q)
  lower.rotation.set(sign * Math.acos((d * d - a * a - b * b) / (2 * a * b)), 0, 0)
  return q.multiply(lower.quaternion)
}

function placeFoot(s, x, z, yaw, pitch = 0, lift = 0) {
  // Rotate the boot about the heel on touchdown and the toe on push-off.
  const pivot = pitch < 0 ? -0.076 : 0.198
  const dz = pivot * (1 - cos(pitch)) + 0.088 * sin(pitch)
  return {
    s,
    yaw,
    pitch,
    ankle: vec(x + sin(yaw) * dz, 0.088 * cos(pitch) + pivot * sin(pitch) + lift, z + cos(yaw) * dz),
  }
}

function balance(rig, pos, hip, chest, head, feet, jaw = 0) {
  const { pelvis, body } = rig
  // Limit pelvic rise using both actual ankle targets before solving knees.
  for (const f of feet) {
    const joint = vec(f.s * 0.094, 0, 0).applyQuaternion(hip)
    const dx = pos.x + joint.x - f.ankle.x,
      dz = pos.z + joint.z - f.ankle.z
    const bound = f.ankle.y - joint.y + Math.sqrt(0.854 ** 2 - dx * dx - dz * dz)
    const margin = Math.max(0, 0.038 - Math.abs(pos.y - bound))
    pos.y = Math.min(pos.y, bound) - (margin * margin) / (4 * 0.038)
  }
  pelvis.position.copy(pos)
  pelvis.quaternion.copy(hip)
  body.quaternion.copy(hip).invert().multiply(chest)
  rig.head.quaternion.copy(chest).invert().multiply(head)
  rig.jaw.rotation.x = jaw
  for (const [i, l] of rig.limbs.entries()) {
    const { yaw, pitch, ankle } = feet[i]
    const shin = reach(l.thigh, l.shin, hip, ankle, vec(sin(yaw), 0, cos(yaw)), true)
    l.foot.quaternion.copy(shin).invert().multiply(rot(pitch, yaw))
  }
  return chest
}

const actions = {
  StepLeft: 1,
  StepRight: 1,
  BackStep: 1.09,
  RifleAim: 3.55,
  PistolReload: 1.8,
  RifleReload: 2.1,
  ShellLoad: 1.05,
  RoundLoad: 1.05,
  SawIdle: 2,
  SawCut: 0.56,
  AxeSwing: 1.24,
}
function frame(rig, name, t, duration, source) {
  const socket = rig.socket
  const wave = t * tau
  const lateral = name === 'StepLeft' ? 1 : name === 'StepRight' ? -1 : 0
  if (lateral || name === 'BackStep') {
    source('Walk', lateral ? t : 1 - t)
    if (!lateral) return
    const chest = rig.body.getWorldQuaternion(new Quaternion())
    const head = rig.head.getWorldQuaternion(new Quaternion())
    const feet = [-1, 1].map((s) => {
      const phase = (t + (s < 0 ? 0.5 : 0)) % 1
      const swing = sin(PI * Math.max(0, (phase - 0.55) / 0.45)) ** 2
      return placeFoot(
        s,
        s * 0.169 + lateral * 0.097 * cos(phase * tau),
        s * 0.071,
        s * 0.105,
        0.055 * swing,
        0.081 * swing,
      )
    })
    balance(
      rig,
      vec(0.038 * sin(wave), 0.89 - 0.018 * cos(2 * wave), 0),
      rot(0, 0.07 * lateral, 0.048 * lateral),
      chest,
      head,
      feet,
    )
    return
  }
  const axe = name === 'AxeSwing',
    saw = name.startsWith('Saw')
  const pistol = name === 'PistolReload' || name === 'RoundLoad'
  if (axe) {
    source('BatSwing', t)
    const blade = vec(0, 1, 0).applyQuaternion(socket.quaternion)
    const yaw = Math.atan2(blade.x, blade.z)
    const level = ease(t, 0.2, 0.33) * (1 - ease(t, 0.57, 0.83))
    socket.position.y = mix(socket.position.y, 1.21, level)
    socket.quaternion.copy(rot(mix(Math.acos(blade.y), PI / 2, level), yaw))
  } else source('PistolAim', t)
  const chest = rig.body.getWorldQuaternion(new Quaternion())
  let frame
  if (saw) {
    const cut = name === 'SawCut' ? 1 : 0
    socket.position.set(-0.102 + 0.054 * cut, 1.035 + 0.106 * cut + 0.005 * sin(wave), 0.239 + 0.082 * cut)
    socket.quaternion.copy(rot(0.254 * (1 - cut), 0.42 * (1 - cut), -0.035))
  } else if (!axe) {
    const individual = name.endsWith('Load')
    const weapon = {
      ShellLoad: 'Shotgun',
      RoundLoad: 'Revolver',
      PistolReload: 'Pistol',
      RifleReload: 'Rifle',
    }[name]
    if (weapon)
      frame = reloadFrame({
        weapon,
        refill: { individual, total: duration, open: 0.31, interval: duration - 0.62, missing: 1 },
        loading: duration * (1 - t),
      })
    const lift = frame?.raise ?? 0
    if (!pistol) socket.position.set(-0.09, 1.427 + 0.005 * sin(wave), 0.364)
    socket.position.add(vec(-0.02, -0.162, -(pistol ? 0.31 : 0.105)).multiplyScalar(lift))
    socket.quaternion.multiply(rot(-0.39 * lift - 0.15 * (frame?.rack ?? 0), 0.42 * lift, 0.74 * lift))
  }
  for (const l of rig.limbs) {
    const s = l.s
    const local = axe
      ? vec(0, s < 0 ? 0.066 : -0.042, 0)
      : saw
        ? s < 0
          ? vec()
          : vec(0.105, 0.161, 0.224)
        : pistol
          ? vec(s * 0.039, s < 0 ? -0.058 : -0.096, s < 0 ? -0.016 : 0.014)
          : s < 0
            ? vec(-0.014, -0.052, 0)
            : vec(0.02, -0.034, 0.216)
    const goal = local.applyQuaternion(socket.quaternion).add(socket.position)
    if (frame && s > 0) {
      const pickup =
        name === 'RoundLoad'
          ? vec(0.132, 0.042, -0.018 - frame.slide)
          : name === 'ShellLoad'
            ? vec(0.035, -0.033, 0.119)
            : vec(0.025, -0.132 - frame.slide, pistol ? -0.02 : 0.139)
      pickup.lerp(vec(0.045, 0.057, 0.076 - 0.078 * frame.rack), frame.rack)
      pickup
        .applyQuaternion(socket.quaternion)
        .add(socket.position)
        .lerp(vec(0.245, 0.96, 0.13), frame.belt)
      goal.lerp(pickup, frame.assist)
    }
    reach(l.arm, l.fore, chest, goal, vec(0.76 * s, -1, -0.1), false, 0.064)
    l.hand.rotation.set(0, -s * 0.153, 0)
    l.knuckles.rotation.z = -s * 0.39
  }
}
function chunk(type, bytes) {
  const body = Buffer.alloc(Math.ceil(bytes.length / 4) * 4, type === 'JSON' ? 32 : 0)
  bytes.copy(body)
  const header = Buffer.alloc(8)
  header.writeUInt32LE(body.length)
  header.write(type, 4)
  return Buffer.concat([header, body])
}
for (const id of ['survivor', 'partner']) {
  const file = 'models/player/' + id + '.glb'
  const data = await readFile(file)
  const gltf = await new GLTFLoader().parseAsync(Uint8Array.from(data).buffer, '')
  const end = 20 + data.readUInt32LE(12)
  const doc = JSON.parse(data.toString('utf8', 20, end))
  const base = doc.extras?.actionSource ?? {
    animation: doc.animations.length,
    accessor: doc.accessors.length,
    view: doc.bufferViews.length,
    length: doc.buffers[0].byteLength,
  }
  doc.extras = { ...doc.extras, actionSource: base }
  doc.animations.length = base.animation
  doc.accessors.length = base.accessor
  doc.bufferViews.length = base.view
  let bytes = Math.ceil(base.length / 4) * 4
  const blocks = [data.subarray(end + 8, end + 8 + bytes)]
  const nodes = Object.fromEntries(
    [...boneNames, 'weaponSocket'].map((k) => [k, gltf.scene.getObjectByName(k)]),
  )
  const rig = { ...rigParts(nodes), socket: nodes.weaponSocket }
  const sources = new Map(
    gltf.animations
      .slice(0, base.animation)
      .map((c) => [
        c.name,
        {
          duration: c.duration,
          tracks: c.tracks.map((track) => [...track.name.split('.'), track.createInterpolant()]),
        },
      ]),
  )
  function sample(name, phase) {
    const c = sources.get(name)
    for (const [key, property, interp] of c.tracks)
      nodes[key][property].fromArray(interp.evaluate(c.duration * phase))
  }
  function add(values, arity) {
    const array = new Float32Array(values)
    const bufferView =
      doc.bufferViews.push({ buffer: 0, byteOffset: bytes, byteLength: array.byteLength }) - 1
    blocks.push(Buffer.from(array.buffer))
    bytes += array.byteLength
    return (
      doc.accessors.push({
        bufferView,
        componentType: 5126,
        count: values.length / arity,
        type: arity === 1 ? 'SCALAR' : 'VEC' + arity,
        ...(arity === 1 ? { min: [0], max: [array.at(-1)] } : {}),
      }) - 1
    )
  }
  for (const [name, duration] of Object.entries(actions)) {
    const count = Math.ceil(duration * 60)
    const input = add(
      Array.from({ length: count + 1 }, (_, i) => (i * duration) / count),
      1,
    )
    const channels = boneNames.map((k) => [k, 'quaternion', []])
    channels.push(['pelvis', 'position', []])
    if (!/Step/.test(name))
      channels.push(['weaponSocket', 'position', []], ['weaponSocket', 'quaternion', []])
    for (let i = 0; i <= count; i++) {
      frame(rig, name, i / count, duration, sample)
      for (const [key, prop, out] of channels) {
        const value = nodes[key][prop]
        if (prop === 'quaternion' && i && value.dot(new Quaternion().fromArray(out, out.length - 4)) < 0)
          out.push(...value.toArray().map((v) => -v))
        else out.push(...value.toArray())
      }
    }
    const samplers = channels.map(([, prop, values]) => ({
      input,
      output: add(values, prop === 'position' ? 3 : 4),
    }))
    doc.animations.push({
      name,
      samplers,
      channels: channels.map(([key, prop], sampler) => ({
        sampler,
        target: {
          node: doc.nodes.findIndex((n) => n.name === key),
          path: prop === 'position' ? 'translation' : 'rotation',
        },
      })),
    })
  }
  doc.buffers[0].byteLength = bytes
  const result = Buffer.concat([
    data.subarray(0, 12),
    chunk('JSON', Buffer.from(JSON.stringify(doc))),
    chunk('BIN\0', Buffer.concat(blocks)),
  ])
  result.writeUInt32LE(result.length, 8)
  await writeFile(file, result)
}
// Headless simulation has no renderer or GLTFLoader. Export the very same
// socket samples for collision substeps, including the first tick after spawn.
const file = await readFile('models/player/survivor.glb')
const { animations } = await new GLTFLoader().parseAsync(Uint8Array.from(file).buffer, '')
const paths = {}
for (const clip of animations.filter((c) => ['BatSwing', 'AxeSwing', 'SawIdle', 'SawCut'].includes(c.name))) {
  const props = clip.tracks.filter((track) => track.name.startsWith('weaponSocket.'))
  // GLTFExporter drops redundant keys separately for each property.
  const steps = Math.max(...props.map((track) => track.times.length)) - 1
  paths[clip.name] = Object.fromEntries(
    props.map((track) => {
      const sampler = track.createInterpolant(),
        out = []
      for (let i = 0; i <= steps; i++)
        out.push(...Array.from(sampler.evaluate((clip.duration * i) / steps), (v) => +v.toFixed(7)))
      return [track.name.split('.')[1], out]
    }),
  )
}
await writeFile('src/weaponPaths.json', JSON.stringify(paths) + '\n')
