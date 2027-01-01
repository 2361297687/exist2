import { clipLabels } from '../src/modules/zombie/registry.js'
import * as T from 'three'
import { CharacterAssets } from '../src/characters/model/characterAssets.js'
import { clipWeapons } from '../src/modules/player/configs/models.js'
import { skinNames } from '../src/characters/configs/characterIds.js'
import { rigParts } from '../src/modules/character/humanoid.js'
import { capture, bodyContacts, multipliers } from '../src/modules/combat/targeting.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import { tools } from '../src/modules/player/combat/melee.js'
import { firearm } from '../src/modules/player/rendering/gear.js'
const canvas = document.querySelector('canvas')
const skin = document.querySelector('#skin'),
  motion = document.querySelector('#motion')
const play = document.querySelector('#play'),
  slider = document.querySelector('input')
const speed = document.querySelector('#speed')
const renderer = new T.WebGLRenderer({ canvas, antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
const scene = new T.Scene()
scene.background = new T.Color(0x252e35)
scene.fog = new T.Fog(0x252e35, 5, 10)
const camera = new T.PerspectiveCamera(32, 1, 0.01, 40)
const controls = new OrbitControls(camera, canvas)
controls.minDistance = 0.45
controls.maxDistance = 7
controls.maxPolarAngle = Math.PI * 0.54
let closeUp = false
let modelsReady = false,
  interacting = false
function reset() {
  if (closeUp) {
    closeUp = false
    show()
  }
  const bat = modelsReady && !!tools[clipWeapons[models[0].clip?.name]]
  const distance = bat ? 4.65 : 3.82
  camera.position.set(
    0.67,
    1.33,
    Math.max(
      distance,
      (bat ? (skin.selectedIndex ? 6.2 : 9.65) : skin.selectedIndex ? 2.91 : 4.95) / camera.aspect,
    ),
  )
  if (modelsReady && paired()) camera.position.set(1.64, 1.39, Math.max(3.31, 2.9 / camera.aspect))
  controls.maxDistance = Math.max(7, camera.position.length() + 2)
  controls.target.set(0, 0.89, 0)
  controls.update()
}
document.querySelector('#reset').onclick = reset
document.querySelector('#detail').onclick = detail
function detail() {
  if (!modelsReady) return
  closeUp = true
  show()
  const d = Math.max(1.65, (paired() ? 2.45 : skin.selectedIndex ? 1.26 : 2.45) / camera.aspect)
  controls.maxDistance = Math.max(7, d + 1)
  controls.target.set(0, 1.396, 0.101)
  camera.position.set(0.085, 1.56, d + 0.101)
  controls.update()
}
function resize() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
  if (closeUp) return detail()
  reset()
}
new ResizeObserver(resize).observe(canvas)
resize()
scene.add(new T.HemisphereLight(0xfff7ed, 0xa4b4cd, 1.55))
for (const [x, y, z, color, power] of [
  [-3, 4, 4, 0xffe2bc, 2.12],
  [2, 3, -3, 0xbddfff, 3.4],
  [3, 1, 2, 0xcadfff, 0.84],
]) {
  const light = new T.DirectionalLight(color, power)
  light.position.set(x, y, z)
  scene.add(light)
}
scene.add(new T.GridHelper(22, 88, 0x50606b, 0x34404a))
const library = new CharacterAssets(
  import.meta.glob(['../src/modules/player/models/*.glb', '../src/modules/zombie/types/*/*.glb'], {
    eager: true,
    query: '?url',
    import: 'default',
  }),
)
const assets = await Promise.all(Object.keys(skinNames).map((id) => library.load(id)))
const models = ['survivor', 'biter'].map((id) => library.get(id).gltf)
const result = document.querySelector('#result')
const marker = new T.Mesh(
  new T.SphereGeometry(0.026),
  new T.MeshBasicMaterial({ color: 0xffbb4b, depthTest: false }),
)
marker.renderOrder = 10
scene.add(marker)
function clearHit() {
  marker.visible = false
  result.value = '点击身体暂停并检查命中区域'
}
clearHit()
const propMaterial = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.57 })
const shade = document.createElement('canvas')
shade.width = shade.height = 128
const ctx = shade.getContext('2d')
const fade = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
fade.addColorStop(0, '#000a')
fade.addColorStop(1, '#0000')
ctx.fillStyle = fade
ctx.fillRect(0, 0, 128, 128)
const shadow = new T.Mesh(
  new T.PlaneGeometry(0.49, 0.69),
  new T.MeshBasicMaterial({ map: new T.CanvasTexture(shade), transparent: true, depthWrite: false }),
)
shadow.rotation.x = -Math.PI / 2
const sole = new T.Vector3()
for (const model of models) {
  model.scene.traverse((o) => {
    if (o.isSkinnedMesh) model.mesh = o
  })
  model.parts = {
    root: model.scene,
    ...rigParts(Object.fromEntries(model.mesh.skeleton.bones.map((b) => [b.name, b]))),
  }
  const socket = model.scene.getObjectByName('weaponSocket')
  model.props = Object.fromEntries(
    [...new Set(Object.values(clipWeapons))].map((weapon) => {
      const item = firearm(socket, weapon)
      if (tools[weapon]) item.scale.y = tools[weapon].scale
      return [weapon, item]
    }),
  )
  socket.traverse((o) => {
    if (o.isMesh) o.material = propMaterial
  })
  model.feet = [-1, 1].map((s) => {
    const contact = shadow.clone()
    model.scene.add(contact)
    return { contact, bone: model.scene.getObjectByName('foot' + s) }
  })
  scene.add(model.scene)
  model.mixer = new T.AnimationMixer(model.scene)
}
const labels = {
  ...clipLabels,
  WalkForwardLeft: '左前方行走',
  WalkForwardRight: '右前方行走',
  WalkBackLeft: '左后方行走',
  WalkBackRight: '右后方行走',
  WalkLeft: '向左行走',
  WalkRight: '向右行走',
  WalkBack: '后退行走',
  RunForwardLeft: '左前方奔跑',
  RunForwardRight: '右前方奔跑',
  RunBackLeft: '左后方奔跑',
  RunBackRight: '右后方奔跑',
  RunLeft: '向左奔跑',
  RunRight: '向右奔跑',
  RunBack: '后退奔跑',
  RifleAim: '长枪瞄准',
  PistolReload: '手枪换弹',
  RifleReload: '长枪换弹',
  ShellLoad: '霰弹装填',
  RoundLoad: '左轮装填',
  SawIdle: '手持电锯',
  SawCut: '电锯切割',
  AxeSwing: '消防斧挥击',
  Idle: '待机',
  Walk: '行走',
  Run: '奔跑',
  PistolAim: '双手瞄准',
  BatSwing: '挥棍',
  Hit: '受击',
  Resist: '抵抗撕咬',
  Claw: '横爪',
  Grab: '抓取（单次）',
  Bite: '持续撕咬',
  Tackle: '冲锋扑咬',
  Pounce: '飞扑',
  Hammer: '重砸',
  Rake: '扫爪',
}
const choices = [
  { text: '各自待机', clips: models.map((m) => m.animations[0]) },
  { text: '各自移动', clips: models.map((m) => m.animations[1]) },
]
for (const { id, clips } of assets) {
  for (const clip of clips.values()) {
    choices.push({ text: skinNames[id] + ' · ' + labels[clip.name], clips: [clip, clip] })
  }
}
for (const [i, id] of ['left', 'right'].entries()) {
  const picker = document.getElementById(id)
  for (const [key, name] of Object.entries(skinNames)) picker.add(new Option(name, key))
  picker.value = i ? 'biter' : 'survivor'
  const model = models[i]
  model.id = picker.value
  picker.onchange = () => {
    const asset = library.get(picker.value)
    model.id = asset.id
    model.mesh.geometry = asset.geometry()
    model.mesh.material = asset.material
    choices[0].clips[i] = asset.clips.get('Idle')
    choices[1].clips[i] = asset.clips.get('Walk')
    const time = seconds
    if (motion.selectedIndex < 2) select()
    seconds = time
    clearHit()
  }
}
// Play the catch once and loop the held portion without re-grabbing.
const grab = models[1].animations.find((c) => c.name === 'Grab')
const bite = models[1].animations.find((c) => c.name === 'Bite')
choices.push({ text: '互动 · 抓住并持续撕咬', clips: [grab, grab], hold: true })
for (const item of choices) motion.add(new Option(item.text))
let seconds = 0,
  playing = true
function paired() {
  return !skin.selectedIndex && !!choices[motion.selectedIndex].hold
}
function show() {
  clearHit()
  for (const [i, m] of models.entries()) {
    m.scene.visible = !skin.selectedIndex || skin.selectedIndex === i + 1
    const gap = closeUp ? 0.321 : tools[clipWeapons[m.clip?.name]] ? 1.04 : 0.61
    m.scene.rotation.y = paired() ? ((i ? -1 : 1) * Math.PI) / 2 : 0
    m.scene.position.x = skin.selectedIndex ? 0 : (i ? 1 : -1) * (paired() ? 0.384 : gap)
  }
}
skin.onchange = () => {
  if (choices[motion.selectedIndex].hold) select()
  else show()
  if (closeUp) return detail()
  reset()
}
show()
function select() {
  seconds = 0
  const wasPaired = interacting
  interacting = paired()
  const wasBat = !!tools[clipWeapons[models[0].clip?.name]]
  for (const [i, m] of models.entries()) {
    m.mixer.stopAllAction()
    m.clip =
      interacting && !i
        ? m.animations.find((c) => c.name === 'Resist')
        : choices[motion.selectedIndex].clips[i]
    for (const [key, prop] of Object.entries(m.props)) prop.visible = key === clipWeapons[m.clip.name]
    m.action = m.mixer.clipAction(m.clip).setEffectiveWeight(1).play()
    if (interacting && !i) m.action.setEffectiveWeight(0)
  }
  show()
  if (wasPaired !== interacting || wasBat !== !!tools[clipWeapons[models[0].clip.name]]) reset()
}
modelsReady = true
motion.onchange = select
select()
function pause(value) {
  clearHit()
  playing = !value
  play.textContent = playing ? '暂停' : '播放'
}
play.onclick = () => {
  if (!playing && seconds === grab.duration && reference() === grab) seconds = 0
  pause(playing)
}
function reference() {
  return models[interacting || skin.selectedIndex === 2 ? 1 : 0].clip
}
slider.oninput = () => {
  pause(true)
  seconds = +slider.value * reference().duration
}
let previous = performance.now()
renderer.setAnimationLoop((now) => {
  const choice = choices[motion.selectedIndex]
  const delta = Math.max(0, (now - previous) / 1000)
  previous = now
  if (playing) {
    seconds += Math.min(delta, 0.25) * Number(speed.value)
    if (choice.hold && reference() === grab && seconds >= grab.duration) {
      seconds -= grab.duration
      for (const m of models) {
        if (interacting && m === models[0]) continue
        m.mixer.stopAllAction()
        m.clip = bite
        m.mixer.clipAction(bite).play()
      }
    } else if (!choice.hold && reference() === grab && seconds >= grab.duration) {
      pause(true)
      seconds = grab.duration
    }
  }
  for (const m of models) {
    const end = m.clip.duration
    const atEnd = !playing && Math.abs(seconds - end) < 0.00001
    let time = atEnd ? end - 0.00001 : seconds % end
    if (interacting && m === models[0]) {
      // Raise the guard once during Grab, then run Resist in sync with Bite.
      const catching = reference() === grab
      m.action.setEffectiveWeight(catching ? T.MathUtils.smoothstep(seconds / grab.duration, 0.16, 0.98) : 1)
      if (catching) time = 0
    }
    m.mixer.setTime(time)
    for (const { bone, contact } of m.feet) {
      bone.localToWorld(sole.set(0, -0.088, 0.063))
      m.scene.worldToLocal(sole)
      contact.position.set(sole.x, 0.003, sole.z)
      contact.scale.setScalar(1 / (1 + Math.max(0, sole.y) * 5))
    }
  }
  const span = reference().duration
  slider.value = !playing && Math.abs(seconds - span) < 0.00001 ? 1 : (seconds % span) / span
  renderer.render(scene, camera)
})

const regions = {
  head: '头部',
  chest: '躯干',
  leftArm: '左臂',
  rightArm: '右臂',
  leftLeg: '左腿',
  rightLeg: '右腿',
}
const pointer = new T.Vector2(),
  caster = new T.Raycaster()
canvas.addEventListener('pointerdown', (e) => pointer.set(e.clientX, e.clientY))
canvas.addEventListener('pointerup', (e) => {
  if (e.button !== 0 || Math.hypot(pointer.x - e.clientX, pointer.y - e.clientY) > 4) return
  const rect = canvas.getBoundingClientRect()
  caster.setFromCamera(
    { x: (2 * (e.clientX - rect.left)) / rect.width - 1, y: 1 - (2 * (e.clientY - rect.top)) / rect.height },
    camera,
  )
  const hit = models
    .filter((m) => m.scene.visible)
    .flatMap((m) => bodyContacts({ hp: 1, id: m.id, rig: capture(m.parts) }, caster.ray, 40))
    .sort((a, b) => a.depth - b.depth)[0]
  if (!hit) {
    clearHit()
    result.value = '未命中'
    return
  }
  pause(true)
  marker.position.copy(hit.point)
  marker.visible = true
  result.value = skinNames[hit.a.id] + ' · ' + regions[hit.region] + ' × ' + multipliers[hit.region]
})
