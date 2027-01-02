import { group, box, cyl, rod, loft, ring, batch, PI } from '../../../art.js'
import { finish } from '../../../surfaces.js'
import { sawModel } from './sawModel.js'
import { weapons } from '../registry.js'

const steel = finish('steel', 0x424650),
  iron = finish('steel', 0x232532),
  edge = finish('chrome', 0x989597),
  rubber = finish('rubber', 0x211f21),
  wood = finish('wood', 0x8e472b),
  brass = finish('brass', 0xcd9853)
const models = new Map()

function handTool(g, bat) {
  loft(g, bat ? finish('wood', 0xd19b62) : wood, [
    [-0.137, 0.034, 0.033],
    [-0.119, 0.035, 0.034],
    [-0.097, 0.022, 0.023],
    [0.19, 0.024, 0.025],
    [0.45, 0.031, 0.034],
    [0.63, bat ? 0.048 : 0.029, 0.044],
    [0.883, bat ? 0.047 : 0.028, 0.043],
    [0.91, 0.037, 0.034],
  ])
  if (bat) {
    for (const y of [0.51, 0.54, 0.78]) cyl(g, wood, 0, y, 0, y > 0.7 ? 0.049 : 0.04, 0.013)
  } else {
    // A flaring cutting edge and tapered pick.
    loft(
      g,
      finish('enamel', 0x9e271a),
      [
        [-0.18, 0.004, 0.008],
        [-0.058, 0.035, 0.074],
        [0.036, 0.053, 0.069],
        [0.12, 0.031, 0.093],
        [0.181, 0.012, 0.127],
      ],
      { power: 0.22 },
    ).rotation.x = PI / 2
    g.children.at(-1).position.y = 0.811
    rod(g, edge, [0, 0.684, 0.181], [0, 0.942, 0.181], 0.013)
  }
  for (let i = 0; i < 12; i++) cyl(g, rubber, 0, -0.088 + i * 0.021, 0, 0.027, 0.019)
}

function sidearm(g, name, feed) {
  const revolver = weapons[name].feed === 'cylinder'
  const length = weapons[name].tip[2]
  box(g, revolver ? wood : rubber, 0, -0.051, -0.007, 0.052, 0.154, 0.071, 0.013).rotation.x = 0.24
  box(g, iron, 0, 0.029, 0.042, 0.067, 0.065, 0.177, 0.011)
  ring(g, iron, 0, -0.012, 0.066, 0.039, 0.007, 14).rotation.y = PI / 2
  rod(g, steel, [0, 0.052, 0.072], [0, 0.052, length], 0.024)
  if (revolver) {
    rod(feed, edge, [0, 0.044, -0.007], [0, 0.044, 0.096], 0.056)
    for (let i = 0; i < 6; i++) {
      const t = (i * PI) / 3
      rod(
        feed,
        steel,
        [Math.cos(t) * 0.048, 0.044 + Math.sin(t) * 0.048, 0.003],
        [Math.cos(t) * 0.048, 0.044 + Math.sin(t) * 0.048, 0.076],
        0.014,
      )
    }
    box(g, steel, 0, 0.083, 0.151, 0.031, 0.018, 0.27)
    rod(g, steel, [0, 0.026, 0.074], [0, 0.026, 0.235], 0.013)
    rod(g, iron, [0, 0.061, -0.034], [0, 0.095, -0.074], 0.011)
  } else {
    box(feed, steel, 0, -0.082, -0.012, 0.036, 0.134, 0.053, 0.005).rotation.x = 0.24
    box(feed, iron, 0, -0.141, -0.027, 0.057, 0.014, 0.069, 0.004)
    box(g, steel, 0, 0.055, 0.066, 0.062, 0.058, 0.259, 0.009)
    for (let i = 0; i < 6; i++) box(g, iron, 0, 0.056, i * 0.009 - 0.053, 0.064, 0.046, 0.005)
  }
  box(g, iron, 0, 0.092, length - 0.018, 0.01, 0.029, 0.019)
  group(g, ...weapons[name].tip).name = 'muzzle'
  ring(g, edge, 0, 0.052, length, 0.018, 0.005, 12)
}
function longGun(g, name, feed) {
  const shotgun = weapons[name].feed === 'shell',
    smg = weapons[name].compact,
    scope = weapons[name].scope,
    heavy = weapons[name].heavy
  const length = weapons[name].tip[2]
  const stock = shotgun || scope ? wood : rubber
  box(g, rubber, 0, -0.067, -0.009, 0.053, 0.176, 0.068, 0.012).rotation.x = 0.25
  ring(g, steel, 0, -0.021, 0.069, 0.038, 0.007, 12).rotation.y = PI / 2
  box(g, iron, 0, 0.042, 0.068, 0.072, 0.111, 0.33, 0.014)
  box(g, steel, 0, 0.095, 0.063, 0.057, 0.024, 0.306, 0.009)
  box(g, edge, -0.037, 0.06, 0.099, 0.006, 0.025, 0.083)
  rod(g, steel, [0, 0.064, 0.201], [0, 0.064, length], shotgun ? 0.024 : 0.018)
  rod(g, iron, [0, 0.064, length - 0.082], [0, 0.064, length], 0.027)
  group(g, ...weapons[name].tip).name = 'muzzle'
  ring(g, edge, 0, 0.064, length, 0.022, 0.004, 12)
  box(g, iron, 0, 0.103, length - 0.056, 0.013, 0.057, 0.021)
  // Oriented along the barrel, the butt narrows towards the receiver.
  const butt = loft(
    g,
    stock,
    [
      [-0.352, 0.038, 0.089, 0.019],
      [-0.317, 0.039, 0.081, 0.021],
      [-0.188, 0.034, 0.048, 0.001],
      [-0.081, 0.027, 0.04, -0.025],
    ],
    { power: 0.54, sides: 12 },
  )
  butt.rotation.x = PI / 2
  if (smg) butt.scale.y = 0.66
  box(g, rubber, 0, -0.017, smg ? -0.231 : -0.355, 0.081, 0.18, 0.017)
  if (shotgun) {
    rod(g, iron, [0, 0.013, 0.206], [0, 0.013, 0.623], 0.021)
    rod(feed, finish('enamel', 0xa33222), [0, 0, -0.034], [0, 0, 0.038], 0.014)
    rod(feed, brass, [0, 0, -0.04], [0, 0, -0.022], 0.015)
    feed.visible = false
  } else if (heavy) box(feed, finish('enamel', 0x545240), 0, -0.085, 0.141, 0.195, 0.21, 0.152, 0.023)
  else {
    box(feed, iron, 0, -0.095, 0.139, 0.047, 0.238, 0.073, 0.008).rotation.x = -0.193
    for (let i = 0; i < 3; i++)
      box(feed, steel, 0, -0.112, 0.13 + i * 0.018, 0.049, 0.167, 0.006).rotation.x = -0.193
  }
  const end = smg ? 0.275 : shotgun ? 0.428 : 0.452
  rod(g, stock, [0, 0.023, 0.196], [0, 0.032, end], 0.052, 0.043)
  for (let i = 0; i < 9; i++) {
    const z = 0.196 + ((end - 0.196) * i) / 9
    rod(g, shotgun ? wood : steel, [0, 0.026, z], [0, 0.026, z + 0.005], 0.056 - i * 0.001)
  }
  if (scope) {
    for (const z of [0, 0.118]) box(g, steel, 0, 0.129, z, 0.044, 0.051, 0.035)
    rod(g, rubber, [0, 0.169, -0.107], [0, 0.169, 0.183], 0.034)
    rod(g, iron, [0, 0.169, 0.183], [0, 0.169, 0.232], 0.035, 0.057)
    ring(g, edge, 0, 0.169, 0.234, 0.053, 0.006)
    cyl(g, steel, 0, 0.21, 0.051, 0.022, 0.031)
  } else {
    for (let i = 0; i < 9; i++) box(g, steel, 0, 0.113, i * 0.016 - 0.052, 0.06, 0.012, 0.008)
    box(g, iron, 0, 0.125, -0.064, 0.057, 0.046, 0.021)
    if (shotgun) box(g, brass, 0.037, 0.046, 0.103, 0.007, 0.022, 0.099)
  }
}
export function firearm(parent, name) {
  if (!models.has(name)) {
    const g = group(parent)
    const feed = group(g)
    feed.removeFromParent()
    if (weapons[name].action === 'saw') sawModel(g)
    else if (weapons[name].melee) handTool(g, weapons[name].blunt)
    else if (weapons[name].grip === 'pistol') sidearm(g, name, feed)
    else longGun(g, name, feed)
    if (weapons[name].action !== 'saw') batch(g)
    if (feed.children.length) {
      feed.name = 'feed'
      batch(feed)
      g.add(feed)
    }
    g.removeFromParent()
    models.set(name, g)
  }
  const m = models.get(name).clone()
  parent.add(m)
  return m
}
