import { loadWeapons, weaponMenu } from './modules/weapon/settings/menu.js'
import { weapons } from './modules/weapon/registry.js'
import { loadZombies, zombieMenu } from './modules/zombie/settings/menu.js'
import { stateLabels } from './modules/zombie/settings/testing.js'
import { loadMovement, movementMenu } from './modules/player/settings/movementMenu.js'
import { Game } from './game.js'
import { stop } from './levels/nightService.js'
import { distance } from './spatial.js'
import { View, loadAssets } from './render.js'
import { skinNames } from './characterRegistry.js'
import { Sound } from './effects.js'
import { reticle, spreadAngle } from './modules/weapon/firearm/recoil.js'

const $ = (id) => document.getElementById(id)
const audio = new Sound()
const keys = new Set(),
  pressed = new Set()
const pointer = { x: innerWidth * 0.61, y: innerHeight * 0.46, active: false, down: false }
const rangeWeapon = new URLSearchParams(location.search).get('range')
let game,
  view,
  paused = false,
  muted = false,
  previous = 0
let touchRun = false
let move = [0, 0],
  look = [0, 0]

const closeZombies = zombieMenu(
  () => game.zombies,
  () => showOverlay(false),
  () => {
    view.draw(game, 0)
    showOverlay(true)
  },
)
const closeWeapons = weaponMenu(
  () => game.playerSystem.weapons,
  () => showOverlay(false),
  (name) => restart(true, name),
)
const closeMovement = movementMenu(
  () => game.playerSystem,
  () => showOverlay(false),
)

function resetInputs() {
  touchRun = false
  keys.clear()
  pressed.clear()
  pointer.down = false
  move = look = [0, 0]
  document.querySelectorAll('.stick i').forEach((el) => (el.style.transform = ''))
}
function showOverlay(value) {
  paused = value
  resetInputs()
  closeWeapons()
  closeMovement()
  closeZombies()
  $('overlay').hidden = !value
  const end = game.end
  $('openZombies').hidden = !!end
  $('openWeapons').hidden = !!end
  $('wTrial').hidden = !game.rangeTest
  $('openMovement').hidden = !!end
  $('wardrobe').hidden = !!end
  if (value && !end) populateCharacters()
  $('title').textContent =
    {
      escaped: '搭上末班车',
      fallen: game.players.length === 1 ? '你倒下了' : '全员倒下',
      missed: '错过末班车',
    }[end] || '夜班末车'
  $('instructions').hidden = !!end
  $('resume').hidden = !!end
  $('join').hidden = !!end || game.rangeTest || game.players.length === 2
  $('range').textContent = game.rangeTest ? '返回主游戏' : '进入靶场'
  $('restart').textContent = game.rangeTest ? '重置靶场' : '重新开始'
  $('chase').hidden = !!end || !game.holdTargets || !game.enemies.some((a) => a.hp > 0)
  $('instructions').lastElementChild.hidden = game.rangeTest
  $('summary').textContent = end
    ? '击杀 ' + game.players.reduce((n, p) => n + p.kills, 0) + ' 只丧尸　·　用时 ' + timer(900 - game.time)
    : ''
  audio.update(muted || paused, game.started)
  document.body.style.cursor = value ? 'auto' : 'none'
}
function restart(rangeTest = game.rangeTest, weapon = game.players[0].weapon) {
  game = new Game(Math.random, {
    rangeTest,
    rangeWeapon: weapon,
    movement: game.movement,
    weaponSettings: game.playerSystem.weapons.settings(),
    zombies: game.zombieSettings,
    library: view.library,
    cover: view.cover,
  })
  view.reset()
  pointer.active = false
  showOverlay(false)
  view.draw(game, 0)
  hud()
}
function mute() {
  muted = !muted
  $('mute').textContent = muted ? '音效已关' : '音效已开'
  audio.update(muted || paused, game.started)
}
const subject = $('subject'),
  costume = $('costume')
for (const [id, name] of Object.entries(skinNames)) costume.add(new Option(name, id))
function selectedActors() {
  return subject.value === 'all'
    ? game.enemies
    : [...game.players, ...game.enemies].slice(+subject.value, +subject.value + 1)
}
function currentSkin() {
  const actor = view.actors.get(selectedActors()[0])
  if (actor) costume.value = actor.skin
  $('skinState').textContent = '仅更换外观，动作和属性保持不变'
}
function populateCharacters() {
  subject.replaceChildren()
  game.players.forEach((p, i) => subject.add(new Option('玩家 ' + (i + 1), i)))
  if (game.enemies.length) subject.add(new Option('全部在场丧尸', 'all'))
  game.enemies.forEach((a, i) => {
    const label = skinNames[view.actors.get(a)?.behavior] ?? '丧尸'
    subject.add(
      new Option(
        i + 1 + ' · ' + label + ' · ' + (a.hp > 0 ? Math.ceil(a.hp) + ' 点生命' : '倒地'),
        game.players.length + i,
      ),
    )
  })
  currentSkin()
}
subject.onchange = currentSkin
async function changeAppearance(file) {
  const actors = selectedActors()
    .map((a) => view.actors.get(a))
    .filter(Boolean)
  if (!actors.length) return
  $('skinState').textContent = '加载中…'
  $('applySkin').disabled = $('importSkin').disabled = true
  try {
    const id = file ? await view.library.importSkin(file) : costume.value
    if (file) {
      costume.add(new Option(file.name, id))
      costume.value = id
    }
    const applied = await Promise.all(
      actors.map(({ entity }) => {
        const system = entity.monster ? game.zombies : game.playerSystem
        return system.changeSkin(entity, id)
      }),
    )
    if (applied.some(Boolean)) {
      if (paused) view.draw(game, 0)
      $('skinState').textContent = '已应用 · ' + costume.selectedOptions[0].text
    }
  } catch (error) {
    $('skinState').textContent = /[一-龥]/.test(error.message)
      ? error.message
      : '载入失败，请检查模型文件和网络连接'
  } finally {
    $('applySkin').disabled = $('importSkin').disabled = false
  }
}
$('applySkin').onclick = () => changeAppearance()
$('importSkin').onclick = () => $('skinFile').click()
$('skinFile').onchange = (e) => {
  const file = e.target.files[0]
  e.target.value = ''
  if (file) changeAppearance(file)
}

$('pause').onclick = () => showOverlay(true)
$('resume').onclick = () => showOverlay(false)
$('restart').onclick = () => restart()
$('range').onclick = () => restart(!game.rangeTest)
$('chase').onclick = () => {
  game.holdTargets = false
  showOverlay(false)
}
$('join').onclick = () => {
  game.join()
  showOverlay(false)
}
$('mute').onclick = mute
window.addEventListener('blur', () => {
  if (view && !paused) showOverlay(true)
})
window.addEventListener('keydown', (e) => {
  if (!paused && e.code === 'Tab') e.preventDefault()
  if (e.repeat || !view) return
  audio.start()
  if (!paused && game.rangeTest && e.code === 'KeyT') return restart()
  if (e.code === 'Enter' && game.end) {
    restart()
    return
  }
  if (e.code === 'Escape' && !game.end) showOverlay(!paused)
  if (e.code === 'KeyM') mute()
  if (paused) return
  if (e.code === 'KeyJ' && !game.rangeTest) game.join()
  if (e.code === 'KeyG' && game.rangeTest) game.holdTargets = false
  keys.add(e.code)
  pressed.add(e.code)
})
window.addEventListener('keyup', (e) => keys.delete(e.code))
function mouse(e) {
  if (paused || e.pointerType === 'touch') return
  Object.assign(pointer, { x: e.clientX, y: e.clientY, active: true })
}
window.addEventListener('pointermove', mouse)
$('game').addEventListener(
  'wheel',
  (e) => {
    if (!view || paused || game.players.length > 1 || e.ctrlKey) return
    e.preventDefault()
    const steps = e.deltaMode === 0 ? e.deltaY * 0.0015 : Math.sign(e.deltaY) * 0.12
    view.zoomAt(game, { x: e.clientX, y: e.clientY }, Math.exp(steps))
  },
  { passive: false },
)
$('game').onpointerdown = (e) => {
  audio.start()
  if (e.pointerType !== 'touch' && e.button === 0) {
    mouse(e)
    pointer.down = true
    pressed.add('fire')
  }
}
window.addEventListener('pointerup', (e) => {
  if (e.pointerType !== 'touch') pointer.down = false
})
$('run').onpointerdown = (e) => {
  $('run').setPointerCapture(e.pointerId)
  touchRun = true
}
$('run').onlostpointercapture = () => {
  touchRun = false
}
$('use').onpointerdown = () => {
  audio.start()
  pressed.add('KeyE')
}
$('reload').onpointerdown = () => pressed.add('KeyR')
for (const id of ['move', 'aim']) {
  const el = $(id)
  function moveStick(e, released = false) {
    if (!el.hasPointerCapture(e.pointerId) && !released) return
    const r = el.getBoundingClientRect()
    const x = e.clientX - r.x - r.width / 2,
      y = e.clientY - r.y - r.height / 2
    const size = Math.max(32, Math.hypot(x, y))
    const value = released ? [0, 0] : [x / size, y / size]
    el.firstElementChild.style.transform = 'translate(' + value[0] * 32 + 'px,' + value[1] * 32 + 'px)'
    if (id === 'aim') look = value
    else move = value
  }
  el.onpointerdown = (e) => {
    audio.start()
    el.setPointerCapture(e.pointerId)
    moveStick(e)
  }
  el.onpointermove = (e) => moveStick(e)
  el.onlostpointercapture = (e) => moveStick(e, true)
}
const axis = (positive, negative) => Number(keys.has(positive)) - Number(keys.has(negative))
function worldDirection(x, y) {
  const scale = Math.SQRT1_2 / Math.max(1, Math.hypot(x, y))
  return { dx: (x - y) * scale, dz: (x + y) * scale }
}
function inputs(p, i) {
  const two = i === 1
  let dir, angle, sight
  if (two) {
    dir = worldDirection(axis('ArrowRight', 'ArrowLeft'), axis('ArrowDown', 'ArrowUp'))
    const target = game.enemies
      .filter((a) => a.hp > 0 && distance(a, p) < 11)
      .sort((a, b) => distance(a, p) - distance(b, p))[0]
    if (target) angle = Math.atan2(target.x - p.x, target.z - p.z)
  } else {
    dir = worldDirection(axis('KeyD', 'KeyA') + move[0], axis('KeyS', 'KeyW') + move[1])
    if (pointer.active && !look[0] && !look[1]) {
      sight =
        p.weapon && !weapons[p.weapon].melee
          ? view.sight(p, reticle(p, pointer, innerHeight), game.enemies)
          : null
      angle = sight?.angle ?? view.aim(p, pointer)
    }
    if (look[0] || look[1]) {
      const { dx, dz } = worldDirection(look[0], look[1] / 0.74)
      angle = Math.atan2(dx, dz)
    }
  }
  const fire = two ? keys.has('Period') : pointer.down
  return {
    ...dir,
    run: two
      ? keys.has('ShiftRight')
      : touchRun || keys.has('ShiftLeft') || (game.players.length === 1 && keys.has('ShiftRight')),
    sight,
    angle,
    fire,
    pressed: two ? keys.has('Period') : pressed.has('fire') || Math.hypot(...look) > 0.4,
    use: pressed.has(two ? 'Slash' : 'KeyE'),
    reload: pressed.has(two ? 'Comma' : 'KeyR'),
  }
}

const pad = (n) => String(n).padStart(2, '0')
const timer = (s) => pad(Math.floor(Math.ceil(s) / 60)) + ':' + pad(Math.ceil(s) % 60)
function ammo(el, p) {
  const w = game.playerSystem.weapons.specs[p?.weapon]
  el.hidden = !w || !!w.melee
  if (el.hidden) return
  const countdown = p.loading ? (Math.ceil(p.loading * 10) / 10).toFixed(1) : ''
  el.classList.toggle('refilling', !!p.loading)
  if (p.loading) el.style.setProperty('--loaded', (1 - p.loading / p.refill.total) * 100 + '%')
  const id = p.weapon + ':' + w.capacity + ':' + p.ammo + ':' + countdown
  if (el.dataset.state === id) return
  el.dataset.state = id
  const n = Math.min(16, w.capacity)
  el.style.color = p.ammo <= 2 ? '#d6a86f' : ''
  el.innerHTML =
    '<span>' +
    pad(p.ammo) +
    '</span><span class="rounds ' +
    (n > 8 ? 'many' : '') +
    (w.feed === 'shell' ? ' shotgun' : '') +
    '">' +
    Array.from(
      { length: n },
      (_, i) => '<i class="' + ((i * w.capacity) / n >= p.ammo ? 'spent' : '') + '"></i>',
    ).join('') +
    '</span><small>' +
    (p.loading ? '换弹中 ' + countdown + ' 秒' : p.ammo ? '' : '弹匣已空') +
    '</small>'
}
function prompt(el, p) {
  const item = p && game.interaction(p)
  el.hidden = !item
  if (!item) return
  const pos = view.screen(item, 0.47)
  el.style.left = pos.x + 'px'
  el.style.top = pos.y + 'px'
  el.lastElementChild.textContent = item.name
}
function distances(p) {
  const labels = $('distances')
  const targets = game.enemies.filter(
    (a) => a.hp > 0 && a.rig && (game.rangeTest || (game.zombies.zombieInfo && distance(a, p) < 16)),
  )
  while (labels.childElementCount > targets.length) labels.lastChild.remove()
  targets.forEach((a, i) => {
    const label = labels.children[i] || labels.appendChild(document.createElement('span'))
    const pos = view.screen(a.rig.skull, 0.42)
    label.className = 'label'
    label.style.left = pos.x + 'px'
    label.style.top = pos.y + 'px'
    label.textContent =
      (game.zombies.zombieInfo ? a.style.label + ' · ' + stateLabels[a.state] + ' · ' : '') +
      distance(a, p).toFixed(1) +
      ' 米 · ' +
      Math.ceil(a.hp) +
      ' 点生命'
  })
}
function hud() {
  const [p, q] = game.players
  const armed = p.weapon || q?.weapon
  const district =
    p.x < 14 ? '安全屋' : p.x >= 60 ? '士巴丹拿大道' : p.z < 17 && p.x < 25 ? '滑铁卢巷' : '国王西街'
  $('task').textContent = !game.started
    ? armed
      ? '准备好后打开房门'
      : '拿起武器，或直接开门离开'
    : distance(p, stop) < 5
      ? '登上 310 路有轨电车'
      : '前往皇后西街与士巴丹拿大道交口的车站'
  if (game.rangeTest || game.zombies.zombieInfo || $('distances').childElementCount) distances(p)
  if (game.rangeTest)
    $('task').textContent =
      game.holdTargets && game.enemies.some((a) => a.hp > 0) ? 'G 开始追击   ·   T 重置靶场' : 'T 重置靶场'
  if (game.rangeTest && weapons[p.weapon]?.action === 'saw')
    $('task').textContent = '按住攻击键切割   ·   ' + $('task').textContent
  if (p.grabbedBy || q?.grabbedBy) $('task').textContent = '拉开距离或攻击丧尸来挣脱'
  $('clock').hidden = !game.started || game.rangeTest
  $('clock').textContent = timer(game.time)
  $('district').textContent = game.rangeTest ? '靶场' : district
  $('reticle').hidden = !pointer.active || !p.weapon
  const cross = reticle(p, pointer, innerHeight)
  const spread = spreadAngle(p, game.playerSystem.weapons.specs[p.weapon])
  $('reticle').style.setProperty('--gap', Math.min(62, 94 * Math.sqrt(spread)) + 'px')
  $('reticle').style.left = cross.x + 'px'
  $('reticle').style.top = cross.y + 'px'
  $('reticle').classList.toggle('loading', p.loading > 0)
  $('damage').style.opacity = Math.min(1, p.hit * 1.75 + Math.max(0, (55 - p.hp) / 120))
  prompt($('action'), p)
  prompt($('partner'), q)
  ammo($('ammo'), p)
  ammo($('ammo2'), q)
  const compass = $('compass')
  compass.hidden =
    game.rangeTest || !game.started || distance(p, stop) < 2.5 || !(keys.has('Tab') || p.x > 45)
  if (!compass.hidden) {
    const target =
      p.x < 14
        ? { x: 14, z: 4.25 }
        : p.z < 17.9 && p.x < 25
          ? { x: 22, z: 19 }
          : p.x < 42 && p.z > 20.4
            ? { x: 43.9, z: 21.6 }
            : p.x < 51 && p.z > 20.35
              ? { x: 43.9, z: 18.8 }
              : p.x < 60
                ? { x: 63, z: 18.9 }
                : stop
    const a = view.screen(p),
      b = view.screen(target)
    compass.style.transform =
      'translate(-50%,-50%) rotate(' + Math.atan2(b.x - a.x, a.y - b.y) + 'rad) translateY(-95px)'
  }
  document.body.style.cursor = pointer.active && !p.weapon ? 'default' : 'none'
}
function loop(now) {
  const dt = Math.max(0, Math.min((now - previous) / 1000, 0.105))
  previous = now
  if (!paused && dt > 0) {
    const steps = Math.max(1, Math.ceil(dt * 90))
    for (let i = 0; i < steps; i++) {
      game.tick(dt / steps, game.players.map(inputs))
      pressed.clear()
    }
    const events = game.world.drainEvents()
    audio.update(muted, game.started, game.players)
    events.forEach((e) => audio.play(e))
    view.draw(game, dt, events)
    hud()
    if (game.end) showOverlay(true)
  }
  requestAnimationFrame(loop)
}

try {
  view = new View($('game'), await loadAssets())
  game = new Game(Math.random, {
    rangeTest: rangeWeapon !== null,
    movement: loadMovement(),
    weaponSettings: loadWeapons(),
    zombies: loadZombies(),
    rangeWeapon,
    library: view.library,
    cover: view.cover,
  })
  view.draw(game, 0)
  $('loading').hidden = true
  $('hud').hidden = false
  requestAnimationFrame(loop)
  if (import.meta.env.DEV)
    window.nightService = {
      get game() {
        return game
      },
      view,
      restart,
    }
} catch (error) {
  $('loading').textContent = '加载失败，请检查浏览器是否支持 WebGL 2，然后刷新页面。'
  throw error
}
