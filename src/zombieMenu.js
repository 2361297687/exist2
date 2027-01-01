import { behaviours } from './characters/zombies/registry.js'
import { fields, settings, configure } from './characters/zombies/settings.js'
import { spawnTests, clearTests } from './characters/zombies/testing.js'
const storage = 'night-service.zombies.v1'
const $ = (id) => document.getElementById(id)
export function loadZombies() {
  try {
    return settings(JSON.parse(localStorage.getItem(storage)))
  } catch {
    return settings()
  }
}
export function zombieMenu(getGame, resume, refresh) {
  const panel = $('zombies'),
    menu = $('pauseMenu'),
    type = $('zType'),
    status = $('zStatus')
  const controls = []
  for (const b of behaviours) type.add(new Option(b.label, b.id))
  function render() {
    const g = getGame(),
      values = g.zombieSettings[type.value]
    for (const { key, input, output, unit, step } of controls) {
      input.value = values[key]
      output.value = values[key].toFixed(step < 1 ? 2 : 0) + ' ' + unit
      input.setAttribute('aria-valuetext', output.value)
    }
    $('zAttack').checked = values.attack
    $('zChase').checked = values.chase
    $('zInfo').checked = !!g.zombieInfo
    $('zCount').textContent = '场上测试丧尸 ' + g.enemies.filter((a) => a.test && a.hp > 0).length + ' 只'
    $('zHint').textContent = g.holdTargets
      ? '靶场已暂停追击，返回游戏后按 G 启动。'
      : '修改对同类丧尸立即生效。生成的测试丧尸会攻击玩家，不计入击杀。'
  }
  function change(patch) {
    const game = getGame()
    configure(game, type.value, patch)
    render()
    try {
      localStorage.setItem(storage, JSON.stringify(game.zombieSettings))
      status.textContent = '已保存到本机'
    } catch {
      status.textContent = '仅本次生效'
    }
  }
  for (const [key, [label, base, min, max, step, unit]] of Object.entries(fields)) {
    const group = $(
      ['health', 'speed', 'damage', 'attackRate'].includes(key)
        ? 'zBattle'
        : ['impulse', 'slide', 'resistance'].includes(key)
          ? 'zImpact'
          : 'zSense',
    )
    const el = document.createElement('label'),
      input = document.createElement('input'),
      output = document.createElement('output')
    Object.assign(input, { id: 'z-' + key, type: 'range', min, max, step, value: base })
    el.textContent = label
    el.htmlFor = input.id
    output.htmlFor.add(input.id)
    group.append(el, output, input)
    controls.push({ key, input, output, unit, step })
    input.oninput = () => change({ [key]: input.valueAsNumber })
  }
  type.onchange = () => {
    render()
    status.textContent = ''
  }
  $('zAttack').onchange = (e) => change({ attack: e.target.checked })
  $('zChase').onchange = (e) => change({ chase: e.target.checked })
  $('zInfo').onchange = (e) => (getGame().zombieInfo = e.target.checked)
  $('zReset').onclick = () => change(settings()[type.value])
  $('zClear').onclick = () => {
    clearTests(getGame())
    render()
    status.textContent = '已清除测试丧尸'
  }
  for (const [id, count] of [
    ['zOne', 1],
    ['zFive', 5],
    ['zAll', 6],
  ])
    $(id).onclick = () => {
      const n = spawnTests(getGame(), id === 'zAll' ? null : type.selectedIndex, count)
      render()
      status.textContent = '已生成 ' + n + ' 只' + (n < count ? '，附近空间不足' : '')
    }
  function close() {
    panel.hidden = true
    menu.hidden = false
  }
  $('openZombies').onclick = () => {
    status.textContent = ''
    render()
    menu.hidden = true
    panel.hidden = false
    type.focus()
  }
  $('zBack').onclick = () => {
    close()
    refresh()
    $('openZombies').focus()
  }
  $('zResume').onclick = resume
  return close
}
