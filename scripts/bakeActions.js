import { zombieActions, zombieFrame } from './zombieActions.js'
// Refit locomotion on the existing GLB timelines and regenerate supplemental
// actions. Keep mesh, textures and non-locomotion source clips intact.
import {
  infectedCycle,
  headings,
  walkLengths,
  runLengths,
  playerPace,
  authoredGait,
} from '../src/characters/configs/strides.js'
import { readFile, writeFile } from 'node:fs/promises'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { Quaternion, Vector3, Matrix4, MathUtils, Euler } from 'three'
import { boneNames, rigParts, joints } from '../src/characters/model/humanoid.js'
import { weapons } from '../src/characters/configs/weapons.js'
import { reloadFrame } from '../src/characters/combat/reload.js'
const checking = process.argv.includes('--check')
async function output(path, bytes) {
  if (!checking) return writeFile(path, bytes)
  if (!(await readFile(path)).equals(Buffer.from(bytes)))
    throw new Error(path + ' is stale. Run npm run bake and commit the generated files.')
}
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

// Periodic Hermite recovery matches the velocity at both ends of stance.
// The shoe has zero world speed until push-off; no pause at the loop seam.
function travel(phase, contact, length) {
  if (phase <= contact) return length * (contact / 2 - phase)
  const u = (phase - contact) / (1 - contact)
  return length * (contact / 2 - phase + u * u * (3 - 2 * u) + 1.85 * u * u * (1 - u) ** 2 * (1 - 2 * u))
}
const zombieGait = {
  // stance fraction, foot clearance, shift onto supporting leg, pelvis height
  shambler: [0.56, 0.063, 0.046, 0.863],
  runner: [0.48, 0.091, 0.029, 0.862],
  limper: [0.55, 0.072, 0.056, 0.851],
  stalker: [0.47, 0.085, 0.032, 0.825],
  brute: [0.55, 0.068, 0.052, 0.855],
  weaver: [0.46, 0.097, 0.041, 0.854],
}
// The feet move in two parallel lanes fixed to the direction of travel.
// A diagonal is a rotated stride or backpedal with the same lane spacing.
function playerStride(rig, name, t) {
  const side = name.endsWith('Left') ? 1 : name.endsWith('Right') ? -1 : 0
  const back = name.includes('Back')
  const run = name.startsWith('Run')
  const direction = headings.find(([, walk, sprint]) => name === (run ? sprint : walk))[0]
  const length = (run ? runLengths : walkLengths)[direction]
  const shuffle = direction === 'side'
  const yaw = shuffle ? 0 : (side * (back ? -1 : 1) * PI) / 4
  const wave = t * tau
  // A walk has double support around each heel strike. A run loads
  // the stance leg sooner, leaving a flight interval before the next step.
  const contact = shuffle ? (run ? 0.125 : 0.235) : run ? 0.26 : back ? 0.55 : 0.57
  const lean = cos(wave - PI * contact)
  const load = run || shuffle ? cos(2 * (wave - PI * contact)) : cos(2 * wave + 0.03)
  const rhythm = shuffle ? sin(wave - 0.16) : (back ? -1 : 1) * cos(wave + (run ? 0.51 : -0.15))
  const feet = [-1, 1].map((s) => {
    const phase = (t + (s < 0 ? 0.5 : 0)) % 1
    const u = MathUtils.clamp((phase - contact) / (1 - contact), 0, 1)
    if (shuffle) {
      // Anchor the supporting foot through landing and push-off. The other
      // foot follows its arc at a varying separation, then takes the load.
      const lift = sin(PI * u) ** (run ? 1.44 : 1.23)
      const clock = ((phase - contact / 2 + 1.5) % 1) - 0.5
      const planted = -length * clock
      const following = -length * (clock - Math.sign(clock) * 0.5) - 0.2 * sin(tau * clock)
      const x =
        s * 0.1825 +
        side *
          MathUtils.lerp(planted, following, ease(Math.abs(clock), run ? 0.105 : 0.18, run ? 0.395 : 0.32))
      return placeFoot(
        s,
        x,
        -s * side * 0.058 - lift ** 1.5 * 0.105,
        s * 0.026,
        0.35 * lift ** 1.8,
        (run ? 0.138 : 0.08) * lift,
      )
    }

    // Roll off the forefoot, fold the shin early in recovery, and bring
    // the heel down under the knee before accepting the next load.
    const stride = travel(phase, contact, length)
    const landing = ease(phase, 0.83, 0.995) + 1 - ease(phase, 0, 0.085)
    const recovery = sin(PI * u) ** 1.4
    let pitch, lift, along
    if (!run) {
      const heel = ease(phase, 0.85, 0.992) + 1 - ease(phase, 0, 0.108)
      pitch = back
        ? 0.265 * heel + 0.29 * pulse(u, 0, 0.66, 1)
        : 0.83 * pulse(phase, 0.36, 0.635, 0.84) - 0.22 * heel
      lift = (back ? 0.08 : 0.052) * recovery
      along = back ? -stride - 0.029 : stride - 0.101
    } else if (back) {
      pitch = 0.31 * landing + 0.38 * pulse(u, 0, 0.69, 1)
      lift = 0.18 * recovery
      along = -stride - 0.033
    } else {
      pitch = 1.14 * pulse(phase, 0.12, 0.44, 0.815) - 0.13 * landing
      lift = 0.228 * recovery * (1 + 0.32 * cos(PI * u))
      along = stride - 0.092
    }
    const across = s * (back ? 0.092 : 0.078)
    return placeFoot(
      s,
      across * cos(yaw) + along * sin(yaw),
      along * cos(yaw) - across * sin(yaw),
      yaw + s * 0.026,
      pitch,
      lift,
    )
  })
  const sway = (run ? 0.019 : 0.025) * lean
  const height = shuffle ? 0.889 : run ? 0.894 : 0.931
  const pos = vec(sway * cos(yaw), height - load * (run ? 0.039 : 0.018), -sway * sin(yaw))
  const hip = rot(0.016, yaw - 0.1 * rhythm, 0.023 * lean)
  const chest = rot(
    (run ? (back ? 0.075 : 0.165) : 0.055) + 0.012 * load,
    yaw * 0.34 + 0.125 * rhythm,
    -0.017 * lean - side * 0.045,
  )
  const head = rot(0.019 + 0.005 * load, 0.019 * rhythm, -0.009 * lean)
  balance(rig, pos, hip, chest, head, feet)
  for (const l of rig.limbs) {
    const s = l.s
    const swing = s * rhythm * (shuffle ? 0.64 : 1)
    if (!run) {
      l.arm.quaternion.copy(rot(0.128 + 0.35 * swing, s * 0.052, s * (0.103 - 0.038 * swing)))
      l.fore.rotation.set(-0.376 + 0.125 * swing - 0.06 * s * sin(wave - 0.26), 0, 0)
      continue
    }
    l.arm.quaternion.copy(rot(0.452 + 0.64 * swing, s * 0.047, s * (0.128 - 0.052 * swing)))
    l.fore.rotation.set(-1.25 + 0.187 * swing - 0.081 * s * sin(wave - 0.24), 0, 0)
  }
}

function gait(rig, name, t, type) {
  if (!type) return playerStride(rig, name, t)
  const run = name === 'Run'
  const length = infectedCycle(type, +run)
  const [stance, clearance, sway, height] = run ? [0.208, 0.238, 0.025, 0.872] : zombieGait[type]
  const wave = t * tau
  const limp = type === 'limper'
  const lean = sin(wave + (stance < 0.36 ? 0.72 : 0))
  const load = cos(2 * wave - (stance < 0.36 ? 1.36 : 0.38))
  const bob = height - load * (run ? 0.036 : 0.019) + (limp ? 0.026 * lean : 0)
  const feet = [-1, 1].map((s) => {
    const phase = (t + (s < 0 ? 0.5 : 0)) % 1
    const contact = stance + (limp ? s * 0.036 : 0)
    const u = MathUtils.clamp((phase - contact) / (1 - contact), 0, 1)
    const lift = sin(PI * u) ** 1.5
    const stride = travel(phase, contact, length)
    const dragging = limp && s > 0
    const raised = clearance * lift * (dragging ? 0.62 : 1)
    // Roll onto the toe, tuck the heel, then unfold into heel strike.
    const toe = pulse(phase, contact * 0.58, contact + 0.14, contact + 0.42)
    const heel = ease(phase, 0.82, 0.99) + 1 - ease(phase, 0, 0.11)
    const pitch = (run ? 0.87 : 0.36) * toe - (run ? 0.09 : 0.15) * heel
    const x = s * (type === 'brute' ? 0.148 : 0.104) + s * 0.015 * lift
    const z = stride - 0.041
    return placeFoot(s, x, z, s * 0.125, pitch, raised)
  })
  // The charging arms already counteract the original pelvis translation.
  const pos = run ? rig.pelvis.position.clone() : vec(sway * lean, bob, 0)
  // Preserve the six authored upper-body performances and hip rotation.
  balance(
    rig,
    pos,
    rig.pelvis.quaternion.clone(),
    rig.body.getWorldQuaternion(new Quaternion()),
    rig.head.getWorldQuaternion(new Quaternion()),
    feet,
    rig.jaw.rotation.x,
  )
}

// Match the model viewer to a full-input stride in the game.
const gaitTimes = {}
for (const [i, [direction, walk, run]] of headings.entries()) {
  const angle = (i * PI) / 4
  gaitTimes[walk] = walkLengths[direction] / playerPace(cos(angle), sin(angle), false, authoredGait)
  gaitTimes[run] = runLengths[direction] / playerPace(cos(angle), sin(angle), true, authoredGait)
}
const actions = {
  ...Object.fromEntries(Object.entries(gaitTimes).filter(([name]) => name !== 'Walk')),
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
  if (Object.hasOwn(gaitTimes, name)) {
    source('Walk', t)
    return gait(rig, name, t)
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
for (const id of ['survivor', 'partner', ...Object.keys(zombieGait)]) {
  const type = zombieGait[id] ? id : null
  const file = type
    ? 'models/zombies/' + (id === 'shambler' ? 'biter' : id) + '.glb'
    : 'models/player/' + id + '.glb'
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
    gltf.animations.slice(0, base.animation).map((c) => [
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
  // Existing clips use separate, tightly packed float accessors. Replace only
  // the chosen channels in place so successive bakes never accumulate data.
  for (const clip of doc.animations.filter((a) =>
    type ? a.name === 'Walk' || a.name === 'Run' : a.name === 'Walk',
  )) {
    const tracks = []
    for (const { sampler, target } of clip.channels) {
      if (!type) {
        const input = doc.accessors[clip.samplers[sampler].input]
        const view = doc.bufferViews[input.bufferView]
        if (
          input.type !== 'SCALAR' ||
          input.componentType !== 5126 ||
          input.byteOffset ||
          view.byteStride ||
          view.byteLength !== input.count * 4
        )
          throw Error('Unexpected walk timeline ' + file)
        const times = Float32Array.from(
          { length: input.count },
          (_, i) => (gaitTimes[clip.name] * i) / (input.count - 1),
        )
        input.max = [times.at(-1)]
        blocks[0].set(new Uint8Array(times.buffer), view.byteOffset)
      }
      const key = doc.nodes[target.node].name
      const prop = target.path === 'translation' ? 'position' : 'quaternion'
      if (type && clip.name === 'Run' && prop === 'position') continue
      const leg = /^(thigh|shin|foot)/.test(key) || prop === 'position'
      if (!leg && (type || !/^(pelvis|chest|head|arm|fore)/.test(key))) continue
      const accessor = doc.accessors[clip.samplers[sampler].output]
      const view = doc.bufferViews[accessor.bufferView]
      const width = prop === 'position' ? 3 : 4
      const values = new Float32Array(accessor.count * width)
      if (
        accessor.componentType !== 5126 ||
        view.byteLength !== values.byteLength ||
        accessor.byteOffset ||
        view.byteStride
      )
        throw Error('Unexpected locomotion buffer ' + key)
      tracks.push({ node: nodes[key], prop, accessor, view, values, width })
    }
    const count = tracks[0].accessor.count
    if (tracks.some((t) => t.accessor.count !== count)) throw Error('Inconsistent gait timeline ' + file)
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1)
      sample(clip.name, t)
      gait(rig, clip.name, t, type)
      for (const { node, prop, values, width } of tracks) node[prop].toArray(values, i * width)
    }
    for (const { accessor, view, values, width } of tracks) {
      if (!values.every(Number.isFinite)) throw Error('Invalid gait ' + file)
      const columns = Array.from({ length: width }, (_, k) => values.filter((_, i) => i % width === k))
      accessor.min = columns.map((v) => Math.min(...v))
      accessor.max = columns.map((v) => Math.max(...v))
      blocks[0].set(new Uint8Array(values.buffer), view.byteOffset)
    }
  }
  const extra = type && zombieActions(type, sources)
  for (const [name, duration] of Object.entries(type ? extra.durations : actions)) {
    const count = Math.ceil(duration * (type ? 30 : 60))
    const input = add(
      Array.from({ length: count + 1 }, (_, i) => (i * duration) / count),
      1,
    )
    const channels = boneNames.map((k) => [k, 'quaternion', []])
    channels.push(['pelvis', 'position', []])
    if (!type && !Object.hasOwn(gaitTimes, name))
      channels.push(['weaponSocket', 'position', []], ['weaponSocket', 'quaternion', []])
    for (let i = 0; i <= count; i++) {
      if (type) zombieFrame(rig, name, i / count, extra.style, sample)
      else frame(rig, name, i / count, duration, sample)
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
  await output(file, result)
}
// The two playable skins share the same collision paths. Check both
// before accepting the generated data, even when editing a source clip.
const tools = new Set(
  Object.values(weapons)
    .filter((w) => w.melee)
    .flatMap((w) => [w.clip, w.activeClip])
    .filter(Boolean),
)
async function collisionPaths(id) {
  const file = await readFile('models/player/' + id + '.glb')
  const { animations } = await new GLTFLoader().parseAsync(Uint8Array.from(file).buffer, '')
  const paths = {}
  for (const name of tools) {
    const clip = animations.find((c) => c.name === name)
    if (!clip) throw Error(id + ' missing melee clip ' + name)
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
    paths[clip.name].duration = clip.duration
  }
  // Also export the chest pivot for headless tests of layered melee poses.
  // Translation at the base of the chest follows the legs, not the weapon.
  const chest = vec(...joints.find(([name]) => name === 'chest').slice(2))
  paths.anchors = {}
  for (const clip of animations) {
    if (!paths[clip.name] && clip.name !== 'Idle' && !Object.hasOwn(gaitTimes, clip.name)) continue
    const sampler = (key) => clip.tracks.find((t) => t.name === 'pelvis.' + key).createInterpolant()
    const pos = sampler('position'),
      rot = sampler('quaternion')
    const steps = clip.name === 'Idle' ? 1 : pos.parameterPositions.length - 1
    const out = (paths.anchors[clip.name] = [])
    for (let i = 0; i <= steps; i++) {
      const t = (clip.duration * i) / steps
      const pivot = chest
        .clone()
        .applyQuaternion(new Quaternion().fromArray(rot.evaluate(t)))
        .add(vec().fromArray(pos.evaluate(t)))
      out.push(...pivot.toArray().map((v) => +v.toFixed(5)))
    }
  }
  return JSON.stringify(paths) + '\n'
}
const reference = await collisionPaths('survivor')
if (reference !== (await collisionPaths('partner'))) throw Error('Player melee tracks diverge')
await output('src/characters/combat/weaponPaths.json', reference)
