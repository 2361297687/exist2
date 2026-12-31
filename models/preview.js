import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import survivor from './player/survivor.glb?url'
import biter from './zombies/biter.glb?url'

const canvas = document.querySelector('canvas')
const skin = document.querySelector('#skin'),
  motion = document.querySelector('#motion')
const play = document.querySelector('#play'),
  slider = document.querySelector('input')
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
function reset() {
  camera.position.set(0.48, 1.22, Math.max(3.65, (skin.selectedIndex ? 1.9 : 3.5) / camera.aspect))
  controls.target.set(0, 0.89, 0)
  controls.update()
}
document.querySelector('#reset').onclick = reset
function resize() {
  const w = canvas.clientWidth,
    h = canvas.clientHeight
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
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
const loader = new GLTFLoader()
const models = await Promise.all([survivor, biter].map((url) => loader.loadAsync(url)))
for (const model of models) {
  scene.add(model.scene)
  model.mixer = new T.AnimationMixer(model.scene)
}
const labels = {
  Idle: '待机',
  Walk: '行走',
  Run: '奔跑',
  PistolAim: '持枪姿势',
  BatSwing: '挥棍姿势',
  Hit: '受击',
  Claw: '横爪',
  Grab: '抓住',
  Bite: '持续撕咬',
}
const choices = [
  { text: '各自待机', clips: models.map((m) => m.animations[0]) },
  { text: '各自行走', clips: models.map((m) => m.animations[1]) },
]
for (const [i, model] of models.entries()) {
  for (const clip of model.animations) {
    choices.push({ text: (i ? '丧尸' : '玩家') + ' · ' + labels[clip.name], clips: [clip, clip] })
  }
}
// Play the catch once and loop the held portion without re-grabbing.
const grab = models[1].animations.find((c) => c.name === 'Grab')
const bite = models[1].animations.find((c) => c.name === 'Bite')
choices.push({ text: '丧尸 · 抓住并持续撕咬', clips: [grab, grab], hold: true })
for (const item of choices) motion.add(new Option(item.text))
let elapsed = 0,
  playing = true
function show() {
  for (const [i, m] of models.entries()) {
    m.scene.visible = !skin.selectedIndex || skin.selectedIndex === i + 1
    m.scene.position.x = skin.selectedIndex ? 0 : i ? 0.61 : -0.61
  }
}
skin.onchange = () => {
  show()
  reset()
}
show()
function select() {
  elapsed = 0
  for (const [i, m] of models.entries()) {
    m.mixer.stopAllAction()
    m.clip = choices[motion.selectedIndex].clips[i]
    m.mixer.clipAction(m.clip).play()
  }
}
motion.onchange = select
select()
function pause(value) {
  playing = !value
  play.textContent = playing ? '暂停' : '播放'
}
play.onclick = () => pause(playing)
slider.oninput = () => {
  pause(true)
  elapsed = +slider.value
}
let previous = performance.now()
renderer.setAnimationLoop((now) => {
  const duration = models[skin.selectedIndex === 2 ? 1 : 0].clip.duration
  if (playing) {
    elapsed += Math.max(0, Math.min(0.1, (now - previous) / 1000)) / duration
    if (elapsed >= 1 && choices[motion.selectedIndex].hold && models[0].clip === grab) {
      for (const m of models) {
        m.mixer.stopAllAction()
        m.clip = bite
        m.mixer.clipAction(bite).play()
      }
      elapsed = ((elapsed - 1) * duration) / bite.duration
    }
    elapsed %= 1
  }
  previous = now
  for (const m of models) m.mixer.setTime(Math.min(0.99999, elapsed) * m.clip.duration)
  slider.value = elapsed
  renderer.render(scene, camera)
})
