import { weapons } from '../registry.js'
import { fields, overrides, tune } from './tuning.js'

const key = 'night-service.weapons.v1'
const labels = { Bat: '棒球棍', Chainsaw: '电锯', 'Fire axe': '消防斧' }
const $ = (id) => document.getElementById(id)

export function loadWeapons() {
  try {
    return JSON.parse(localStorage.getItem(key))
  } catch {
    return null
  }
}

export function weaponMenu(getSystem, resume, trial) {
  const panel = $('weapons'),
    menu = $('pauseMenu'),
    type = $('wType')
  let draft, controls
  for (const id of Object.keys(weapons)) type.add(new Option(labels[id] ?? id, id))

  function render(spec) {
    for (const { id, input, output, unit, step } of controls) {
      if (id === 'effective') input.max = spec.range - 1
      input.value = spec[id] ?? 1
      output.value =
        id === 'remaining'
          ? Math.round(input.valueAsNumber * 100) + '%'
          : input.valueAsNumber.toFixed(step === 1 ? 0 : step === 0.01 ? 2 : 3) + ' ' + unit
      input.setAttribute('aria-valuetext', output.value)
    }
    $('wCapacityHint').hidden = !!spec.melee
    $('wStats').textContent = spec.melee
      ? (spec.action === 'saw' ? '连续接触' : '连续挥击') +
        ' · 基础频率每秒 ' +
        (1 / spec.delay).toFixed(2) +
        ' 次'
      : '单发基础伤害 ' +
        spec.damage * (spec.pellets ?? 1) +
        '　·　理论射速 ' +
        Math.round(60 / spec.delay) +
        ' 发/分'
  }

  function save() {
    try {
      localStorage.setItem(key, JSON.stringify(draft))
      $('wStatus').textContent = '已保存到本机'
    } catch {
      $('wStatus').textContent = '仅本次生效'
    }
  }

  function build() {
    const name = type.value
    const grid = $('wGroups')
    grid.replaceChildren()
    const groups = new Map()
    controls = []
    for (const [title, id, text, min, max, step, unit] of fields(weapons[name])) {
      if (!groups.has(title)) {
        const group = document.createElement('fieldset')
        const legend = document.createElement('legend')
        legend.textContent = title
        group.append(legend)
        grid.append(group)
        groups.set(title, group)
      }
      const input = document.createElement('input')
      Object.assign(input, { type: 'range', id: 'w-' + id, min, max, step })
      const label = document.createElement('label')
      label.htmlFor = input.id
      label.textContent = text
      const output = document.createElement('output')
      output.htmlFor.add(input.id)
      groups.get(title).append(label, output, input)
      controls.push({ id, input, output, step, unit })
      input.oninput = () => {
        const spec = tune(name, { ...draft[name], [id]: input.valueAsNumber })
        draft[name] = overrides(spec)
        render(spec)
        save()
      }
    }
    render(tune(name, draft[name]))
  }
  function close() {
    // Apply once, so dragging capacity down and back never consumes ammunition.
    if (!panel.hidden) getSystem().configure(draft)
    panel.hidden = true
    menu.hidden = false
  }
  $('openWeapons').onclick = () => {
    const system = getSystem()
    draft = system.settings()
    const equipped = Array.from(system.manager.instances.values()).find((s) => s.weapon)
    if (equipped) type.value = equipped.weapon
    $('wStatus').textContent = ''
    build()
    menu.hidden = true
    panel.hidden = false
    type.focus()
  }
  type.onchange = build
  $('wReset').onclick = () => {
    delete draft[type.value]
    build()
    save()
  }
  $('wAll').onclick = () => {
    draft = {}
    build()
    save()
  }
  $('wBack').onclick = () => {
    close()
    $('openWeapons').focus()
  }
  $('wResume').onclick = resume
  $('wTrial').onclick = () => {
    close()
    trial(type.value)
  }
  return close
}
