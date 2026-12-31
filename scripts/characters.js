// Run in a browser served by Vite. Use the same pose solver as gameplay,
// but keep weapon meshes, shadows and world-space movement out of the skin.
import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { Actor } from '../src/actors.js'
import { Game, weapons } from '../src/game.js'
import { attacks } from '../src/infected.js'
import { startSwing } from '../src/melee.js'
import { advanceFeet, startPose } from '../src/motion.js'
import { dress } from '../src/people.js'
import people from '../assets/people.webp'
import detail from '../assets/detail.webp'

// A portable base color atlas replaces the game's two shader samplers.
// Only pack the tiles used by this skin. Leave a gutter around each tile.
// Reserve the outer and upper bands of the face tile for scalp skin.
// In-game the shader blends this in using bind-pose position.
function portrait(ctx, faces, fabric, x, y, size, slot) {
  ctx.drawImage(fabric, 0, 0, fabric.width / 2, fabric.height / 2, x, y, size, size)
  const layer = document.createElement('canvas')
  layer.width = layer.height = size
  const c = layer.getContext('2d')
  const crop = faces.width / 3
  c.drawImage(faces, slot * crop, 0, crop, crop, 0.19 * size, 0.3 * size, 0.62 * size, 0.7 * size)
  c.globalCompositeOperation = 'destination-in'
  for (const [horizontal, stops] of [
    [true, [0.24, 0.325, 0.675, 0.76]],
    [false, [0.303, 0.401, 1, 1]],
  ]) {
    const fade = c.createLinearGradient(0, 0, horizontal ? size : 0, horizontal ? 0 : size)
    stops.forEach((t, i) => fade.addColorStop(t, i === 0 || i === 3 ? 'transparent' : 'black'))
    c.fillStyle = fade
    c.fillRect(0, 0, size, size)
  }
  ctx.drawImage(layer, x, y)
}

async function materialFor(geometry) {
  const [faces, fabric] = await Promise.all(
    [people, detail].map(async (url) => {
      const image = new Image()
      image.src = url
      await image.decode()
      return image
    }),
  )
  const { surface, uv, color, position } = geometry.attributes
  const canvas = document.createElement('canvas')
  const size = 682,
    gap = 6,
    span = size - 2 * gap
  canvas.width = canvas.height = 2048
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = 'white'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  const tiles = new Map()
  for (let i = 0; i < uv.count; i++) {
    const tile = surface.getX(i)
    const source = tile >= 10 ? fabric : faces
    const cols = tile >= 10 ? 2 : 3
    const slot = tile >= 10 ? tile - 10 : tile === 9 ? 8 : tile
    const x = slot % cols,
      y = Math.floor(slot / cols)
    if (!tiles.has(tile)) {
      const k = tiles.size
      if (k >= 9) throw Error('Too many character textures')
      const left = (k % 3) * size + gap,
        top = Math.floor(k / 3) * size + gap
      tiles.set(tile, { left, top })
      if (tile !== 9) {
        const crop = source.width / cols
        if (tile < 2) portrait(ctx, faces, fabric, left, top, span, tile)
        else ctx.drawImage(source, x * crop, y * crop, crop, crop, left, top, span, span)
        for (const offset of [0, span - 1]) {
          ctx.drawImage(canvas, left + offset, top, 1, span, left + (offset ? span : -gap), top, gap, span)
          ctx.drawImage(
            canvas,
            left - gap,
            top + offset,
            size,
            1,
            left - gap,
            top + (offset ? span : -gap),
            size,
            gap,
          )
        }
      }
    }
    const { left, top } = tiles.get(tile)
    let u = uv.getX(i) * cols - x,
      v = (1 - uv.getY(i)) * cols - y
    if (tile < 2) {
      const z = position.getZ(i)
      u = 0.19 + 0.62 * u + Math.sign(u - 0.5) * 0.205 * (1 - T.MathUtils.smoothstep(z, -0.055, 0.085))
      v = 0.3 + (0.7 * (0.79 - position.getY(i))) / 0.188
    }
    uv.setXY(i, (left + u * span) / canvas.width, (top + v * span) / canvas.height)
    // glTF vertex colours are linear and restricted to [0,1].
    const tint = new T.Color().fromBufferAttribute(color, i)
    if (tile === 1 || tile === 6) {
      const px = position.getX(i),
        py = position.getY(i),
        pz = position.getZ(i)
      const d =
        tile === 1
          ? Math.hypot(px - 0.003, py - 0.643) / 0.067
          : Math.hypot((px - 0.014) * 1.26, (py - 0.522) * 0.84) / 0.208
      const stain =
        (1 - T.MathUtils.smoothstep(d, 0.32, 1)) *
        T.MathUtils.smoothstep(pz, tile === 1 ? 0.075 : -0.087, 0.14)
      tint.multiply(new T.Color(1 - 0.33 * stain, 1 - 0.77 * stain, 1 - 0.82 * stain))
    }
    color.setXYZ(i, Math.min(1, tint.r), Math.min(1, tint.g), Math.min(1, tint.b))
  }
  geometry.deleteAttribute('surface')
  const map = new T.CanvasTexture(canvas)
  map.flipY = false
  map.colorSpace = T.SRGBColorSpace
  map.userData.mimeType = 'image/jpeg'
  return new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.81 })
}

const { wind, drive, rest, grip } = attacks.bite
const biteEnd = wind + drive + rest
const hook = attacks.hook
const playerClips = [
  { name: 'Idle', duration: 3.4 },
  { name: 'Walk', speed: 3.82 },
  { name: 'Run', speed: 5.45 },
  { name: 'PistolAim', weapon: 'Pistol', duration: 2.4 },
  { name: 'BatSwing', weapon: 'Bat', duration: weapons.Bat.delay, once: true },
  { name: 'Hit', duration: 0.6, once: true },
]
const biterClips = [
  { name: 'Idle', duration: 4.6 },
  { name: 'Walk', speed: 0.92 },
  { name: 'Claw', kind: 'hook', duration: hook.wind + hook.drive + hook.rest, once: true },
  { name: 'Grab', kind: 'bite', duration: grip, once: true },
  { name: 'Bite', kind: 'bite', duration: biteEnd - grip, offset: grip },
]

function bake(zombie, { name, speed = 0, weapon = null, kind, duration, offset = 0, once }) {
  const game = new Game(() => 0.5)
  const a = zombie ? game.spawn(19, 12, true, 0, 0, 0) : game.players[0]
  Object.assign(a, { angle: 0, weapon, clock: 0 })
  a.pose = startPose(a)
  if (kind) a.action = { kind, hand: 1, span: 0.7, travel: 0, gripX: 0, gripZ: 0.7, time: 0 }
  if (weapon === 'Bat') startSwing(a, weapons.Bat)
  const actor = new Actor(new T.Group(), a, false, new T.MeshBasicMaterial())
  const bones = actor.model.skeleton.bones
  const channels = bones.map((b) => [b, 'quaternion', T.QuaternionKeyframeTrack, []])
  for (const b of [actor.pelvis, actor.head]) channels.push([b, 'position', T.VectorKeyframeTrack, []])
  // Sample after the gait has reached a steady stride. Detect the actual
  // cycle boundary so clips stay in sync with changes to motion.js.
  const dt = 1 / 120
  const times = []
  let start = 0,
    cycles = 0
  for (let frame = 0; frame < 1200; frame++) {
    const t = frame * dt
    a.clock = t
    if (kind) a.action.time = t
    if (a.swing) a.swing.time = t
    if (name === 'Hit') {
      a.hit = Math.max(0, 0.55 - t)
      a.fall = Math.PI
    }
    const phase = a.pose.phase
    a.z += speed * dt
    advanceFeet(a, 0, speed * dt, dt)
    actor.update(a, t)
    if (speed && a.pose.phase < phase && ++cycles === 3) start = t
    if (speed && cycles < 3) continue
    if (!speed && t < offset - 1e-6) continue
    const time = t - (speed ? start : offset)
    const done = speed ? cycles === 4 : time >= duration - 1e-6
    if (!done && times.length && time < times.at(-1) + 0.0249) continue
    times.push(done && !speed ? duration : time)
    for (const [bone, prop, , values] of channels) {
      const value = bone[prop].clone()
      // The game moves the skinned mesh up and down. glTF needs this
      // vertical motion on the root joint instead.
      if (bone === actor.pelvis && prop === 'position') value.y += actor.model.position.y
      values.push(value)
    }
    if (done) break
  }
  actor.dispose()
  if (times.length < 2 || (speed && cycles !== 4)) throw Error('Incomplete clip ' + name)
  const tracks = channels.map(([bone, prop, Track, values]) => {
    if (!once) {
      // Blend out non-periodic breathing and idle sway at the seam.
      const first = values[0],
        last = values.at(-1)
      for (const [i, v] of values.entries()) {
        const f = T.MathUtils.smoothstep(times[i] / times.at(-1), 0.72, 1)
        if (v.isQuaternion) v.multiply(new T.Quaternion().slerp(last.clone().invert().multiply(first), f))
        else v.addScaledVector(first.clone().sub(last), f)
      }
    }
    return new Track(
      bone.name + '.' + prop,
      times,
      values.flatMap((v) => v.toArray()),
    )
  })
  return new T.AnimationClip(name, -1, tracks).optimize()
}

export async function characterGLB(id) {
  if (!['survivor', 'biter'].includes(id)) throw Error('Unknown character')
  const zombie = id === 'biter'
  const scene = new T.Scene()
  const { model, pelvis, geometry } = dress(scene, undefined, zombie ? 0 : -1)
  model.name = id
  model.geometry = geometry(false).clone()
  const { skinIndex, skinWeight } = model.geometry.attributes
  for (let i = 0; i < skinWeight.array.length; i++) {
    if (skinWeight.array[i] === 0) skinIndex.array[i] = 0
  }
  model.material = await materialFor(model.geometry)
  model.material.name = id + '-cloth-and-skin'
  // Siblings keep the mesh at identity. Preserve the original bind matrices.
  scene.add(pelvis)
  const animations = (zombie ? biterClips : playerClips).map((options) => bake(zombie, options))
  const mixer = new T.AnimationMixer(scene)
  mixer.clipAction(animations[0]).play()
  mixer.update(0)
  scene.updateMatrixWorld(true)
  return new GLTFExporter().parseAsync(scene, { binary: true, animations })
}
