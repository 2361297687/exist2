import { movementLimits, movementSettings } from './characters/configs/movement.js'

const storageKey = 'night-service.movement.v1'
const fields = {
  speed: ['前进速度', '米/秒', 1],
  step: ['单步长度', '米', 2],
  acceleration: ['加速度', '米/秒²', 0],
  brake: ['减速度', '米/秒²', 0],
}

export function loadMovement() {
  try {
    return movementSettings(JSON.parse(localStorage.getItem(storageKey)))
  } catch {
    return movementSettings()
  }
}

export function movementMenu(getGame, resume) {
  const menu = document.getElementById('pauseMenu')
  const panel = document.getElementById('movement')
  const open = document.getElementById('openMovement')
  const status = document.getElementById('movementStatus')
  const controls = []
  function render() {
    const settings = getGame().movement
    for (const { mode, key, input, output } of controls) {
      const value = settings[mode][key]
      const [, unit, digits] = fields[key]
      input.value = value
      output.value = value.toFixed(digits) + ' ' + unit
      input.setAttribute('aria-valuetext', output.value)
    }
    for (const mode of ['walk', 'run']) {
      const { speed, step } = settings[mode]
      document.getElementById(mode + 'Cadence').textContent = (speed / step).toFixed(2) + ' 步/秒'
    }
  }
  function save() {
    render()
    try {
      localStorage.setItem(storageKey, JSON.stringify(getGame().movement))
      status.textContent = '已保存到本机'
    } catch {
      status.textContent = '本机存储不可用，设置仅在本次打开期间有效'
    }
  }
  for (const [mode, limits] of Object.entries(movementLimits)) {
    const group = document.getElementById(mode + 'Controls')
    for (const [key, [min, max, step]] of Object.entries(limits)) {
      const label = document.createElement('label')
      const input = document.createElement('input')
      const output = document.createElement('output')
      const id = mode + '-' + key
      Object.assign(input, { type: 'range', min, max, step, id })
      label.htmlFor = id
      label.textContent = fields[key][0]
      output.setAttribute('for', id)
      group.append(label, output, input)
      controls.push({ mode, key, input, output })
      input.oninput = () => {
        getGame().movement[mode][key] = input.valueAsNumber
        save()
      }
    }
  }
  function close() {
    panel.hidden = true
    menu.hidden = false
  }
  open.onclick = () => {
    render()
    menu.hidden = true
    panel.hidden = false
    controls[0].input.focus()
  }
  document.getElementById('movementReset').onclick = () => {
    getGame().movement = movementSettings()
    save()
  }
  document.getElementById('movementBack').onclick = () => {
    close()
    open.focus()
  }
  document.getElementById('movementResume').onclick = resume
  return close
}
