import { bikeRack, crossing, warehouse, advertising, garbage } from './streetDetails.js'
import { car, streetcar } from '../../vehicles.js'
import { finish, lit, surfaceData } from '../../surfaces.js'
import * as T from 'three'
import { group, box, cyl, oval, panel, rod, flat, glow, cloud, sign, decal, PI } from '../../art.js'
import { MapView } from '../../modules/map/rendering/MapView.js'
import { layout, cars, streetRacks, stop, tram, kiosk } from '../nightService.js'
import { firearm } from '../../modules/weapon/rendering/gear.js'

const dark = finish('steel', 0x1d1e26),
  metal = finish('steel', 0x494e58)
const warm = flat(0xffda95),
  lamp = flat(0xfff5d9)
function shade(g, x, z, w, d, strength = 0.78) {
  return decal(g, cloud, 0x05040b, x, 0.009, z, w, d, strength)
}
function store(parent, tex, x, z, angle, len, name, label) {
  const g = group(parent, x, 0, z)
  g.rotation.y = angle
  const h = 9.7
  box(g, finish('brick', 0x27232a), 0, h / 2, -1.22, len, h, 2.4)
  box(g, finish('brick', 0x29252d), 0, 5.88, -0.12, len, 0.64, 0.3)
  for (const y of [0.08, 3.8, 6.38, 9.44]) box(g, 0x34313a, 0, y, 0.064, len, 0.115, 0.25)
  panel(
    g,
    new T.MeshBasicMaterial({ map: name === 'west' ? tex.market : tex[name] }),
    0,
    1.87,
    0.026,
    len - 0.16,
    3.52,
  ).userData.cover = 'glass'
  box(g, finish('steel', 0x262533), 0, 3.725, 0.134, len, 0.097, 0.429)
  if (name === 'west') {
    box(g, lamp, 0, 0.105, 0.064, len * 0.84, 0.09, 0.076)
    for (let i = -12; i <= 12; i++) box(g, dark, (i * len) / 28, 2.921, 0.082, 0.027, 0.256, 0.103)
  }
  if (name === 'west') label = '国王西街 620 号'
  if (name === 'pub') label = '国王街酒馆'
  if (label) sign(g, 0, 3.202, 0.222, len - 0.15, 0.86, label)
  for (let i = 0; i <= 4; i++) box(g, dark, -len / 2 + (i * len) / 4, 1.55, 0.064, 0.054, 3.1, 0.075)
  for (const x of [-len / 2 + 0.08, len / 2 - 0.08]) {
    box(g, finish('masonry', 0x36333e), x, 4.74, 0, 0.23, 9.47, 0.44)
    cyl(g, metal, x, 1.895, 0.22, 0.105, 3.79)
    for (const y of [0.28, 3.54]) cyl(g, 0x55505a, x, y, 0.22, 0.142, 0.13)
  }
  for (const y of [5.13, 7.91])
    for (const s of [-1, 1]) {
      const x = len * 0.24 * s
      const on = Math.round(parent.children.length + x + y) % 3 === 0
      box(g, 0x2d2b36, x, y, 0, len * 0.383, 2.14, 0.126)
      panel(
        g,
        new T.MeshBasicMaterial({ map: on ? tex.loft : tex.basement, color: on ? 0xb8b2ac : 0x77788a }),
        x,
        y,
        0.082,
        len * 0.367,
        1.98,
      )
      box(g, metal, x, y - 1.06, 0.06, len * 0.39, 0.065, 0.205)
    }
  shade(g, 0, 0.16, len * 1.49, 1.33)
}
function streetLight(parent, x, z, angle = 0, cold = false) {
  const g = group(parent, x, 0, z)
  g.rotation.y = angle
  const c = cold ? 0xe4eeff : 0xffaf56
  cyl(g, metal, 0, 2.54, 0, 0.091, 5.08, 0.058)
  cyl(g, 0x383746, 0, 0.22, 0, 0.184, 0.44, 0.13)
  for (const y of [0.08, 0.48, 3.5, 4.81]) cyl(g, 0x88827c, 0, y, 0, y < 1 ? 0.174 : 0.107, 0.051)
  rod(g, metal, [0, 4.85, 0], [0, 5.35, 0.68], 0.051)
  rod(g, metal, [0, 5.35, 0.68], [0, 5.35, 1.74], 0.05)
  rod(g, metal, [0, 4.43, 0], [0, 5.36, 1.28], 0.027)
  oval(g, dark, 0, 5.28, 1.93, 0.247, 0.147, 0.474)
  oval(g, lamp, 0, 5.186, 1.93, 0.195, 0.066, 0.382)
  glow(g, 0, 4.82, 1.95, 3.4, 3.1, c, 0.77)
  glow(g, 0, 3.66, 1.94, 5, 5.2, c, 0.49, cloud)
  shade(g, 0, 0, 1.7, 1.7)
}
function patio(g) {
  for (let i = 0; i < 16; i++) {
    const x = 26.32 + i * 1.06
    box(g, 0x282831, x, 0.21, 17, 1.035, 0.4, 0.46)
    box(g, 0x444234, x, 0.52, 17, 1.04, 0.45, 0.45, 0.085)
  }
  for (const x of [26, 42.5])
    for (const z of [14.6, 15.56, 16.48]) box(g, 0x353931, x, 0.36, z, 0.46, 0.72, 0.93, 0.084)
  for (let i = 0; i < 5; i++) {
    const x = 27.53 + i * 3.33,
      z = 15.47
    shade(g, x, z, 2.75, 1.63)
    cyl(g, 0x2c2426, x, 0.36, z, 0.044, 0.72)
    cyl(g, finish('wood', i ? 0x854329 : 0x763027), x, 0.76, z, 0.47, 0.077)
    if (i % 2) cyl(g, dark, x, 1.52, z, 0.021, 1.72)
    if (i === 3) cyl(g, 0x863b2b, x, 2.34, z, 1.185, 0.43, 0.046)
    for (const s of [-1, 1]) {
      const chair = group(g, x + s * 0.848, 0, z + 0.23 * s)
      chair.rotation.y = 0.99 + (s * PI) / 2 - 1.36
      for (const a of [-0.18, 0.18])
        for (const b of [-0.18, 0.18])
          cyl(chair, metal, a, b > 0 ? 0.41 : 0.214, b, 0.014, b > 0 ? 0.82 : 0.44)
      box(chair, 0x7b513c, 0, 0.439, 0, 0.44, 0.049, 0.44).userData.cover = 'wood'
      for (const y of [0.654, 0.76, 0.865])
        box(chair, 0x7b4934, 0, y, 0.196, 0.427, 0.08, 0.041).userData.cover = 'wood'
    }
  }
}
export function streets(root, tex, cover) {
  const props = new T.Group()
  store(props, tex, 25, 0.1, -PI / 2, 8.3, 'west')
  store(props, tex, 25, 9.03, -PI / 2, 9.54, 'market')
  store(props, tex, 28.26, 13.8, 0, 6.52, 'bottles', '国王街·波特兰中心')
  store(props, tex, 34.26, 13.8, 0, 5.48, 'market')
  store(props, tex, 39.89, 13.8, 0, 5.78, 'pub')
  store(props, tex, 45.01, 13.8, 0, 4.46, 'west')
  const corner = new T.Group()
  warehouse(corner, tex)
  advertising(props, tex, kiosk.x, kiosk.z)
  crossing(props)
  for (let i = 0; i < 5; i++)
    store(props, tex, 71.6, 9.8 - i * 8, -PI / 2, 8, ['west', 'bottles', 'market', 'window', 'pub'][i])
  store(props, tex, 71.6, 17.8, -PI / 2, 8, 'market')
  store(props, tex, 71.6, 25.8, -PI / 2, 8, 'window')
  store(props, tex, 65.8, -24, 0, 11.6, 'market', '皇后街·士巴丹拿')
  box(props, dark, 59.7, 0.45, -5.1, 0.6, 0.9, 37.8)
  box(props, metal, 59.7, 0.94, -5.1, 0.68, 0.08, 37.8)
  box(props, dark, 43, 0.32, 31, 58, 0.65, 0.51)
  box(props, metal, 43, 0.66, 31, 58, 0.025, 0.53)
  for (let j = 0; j < 8; j++) car(props, 18 + j * 6.65, 32.72, 0, j % 5, true)
  // Cutaway rooftops on the near side keep the player visible.
  for (const [x, z, w, d] of [
    [7, 14.38, 13.9, 11.98],
    [42.5, -5.14, 35, 37.8],
  ]) {
    box(props, 0x141521, x, 0.07, z, w, 0.1, d)
    for (let j = 0; j < 6; j++) {
      const u = x + w * (0.31 - j * 0.12),
        v = z + d * (0.23 - 0.09 * (j % 3))
      box(props, 0x232735, u, 0.473, v, 1.67, 0.72, 1.65)
      cyl(props, metal, u, 0.878, v, 0.638, 0.093)
      for (let k = 0; k < 7; k++) box(props, dark, u, 0.952, v, 0.068, 0.037, 1.175).rotation.y = (k * PI) / 7
    }
  }
  for (const x of [15, 17, 19, 21, 23]) box(props, 0x24242d, x, 1, -7.47, 2.03, 2, 0.34)
  for (const [x, z, angle, cold] of [
    [15.2, 1.62, 1.57],
    [25.06, 19.46, 0],
    [38.9, 19.8, 0, true],
    [59.89, 19.65, 0],
    [61.25, 14, 1.57, true],
    [69.7, 6, -1.57],
    [61, -2, 1.57, true],
    [70, -10, -1.57, true],
    [65, -22, 0],
  ]) {
    streetLight(props, x, z, angle, cold)
  }
  for (const [x, z, y, c] of [
    [22.93, 1, 2, 0xffe0bd],
    [23.9, 9.35, 3.17, 0xffd6a3],
    [33, 14.5, 2.36, 0xffbb70],
    [36, 14.5, 2.36, 0xffbd89],
    [44.57, 14.6, 1.93, 0xfff3ea],
  ]) {
    glow(props, x, y, z, 5.35, 5.35, c, 0.4, cloud)
    glow(props, x, y, z, 2.12, 2.12, c, 0.48)
  }
  // Moisture catching the shop light and the red glow above the tram.
  for (const [x, y, z, w, h, c, k] of [
    [47, 2.62, 21.47, 6.28, 4.7, 0xc8daf5, 0.192],
    [51, 0.82, 16.93, 12.76, 3.87, 0x8a97b7, 0.103],
    [56.19, 1.33, 23.2, 6.5, 4.63, 0xffaf66, 0.092],
    [37, 1.35, 23.49, 9.2, 3.912, 0xba7d63, 0.127],
    [64, 0.95, 0.53, 9, 4.83, 0x97a2cc, 0.132],
  ])
    glow(props, x, y, z, w, h, c, k, cloud)
  patio(props)
  bikeRack(props)
  streetcar(props, tram.x, tram.z, 0, tram.length, sign)
  streetcar(props, 68.4, -16.15, PI / 2, 7.34, sign)
  cars.forEach(([x, z], i) => car(props, x, z, i < 2 ? 0 : PI / 2, i))
  for (const z of [24.55, 27.92]) {
    rod(props, 0x100e15, [15, 5.2, z], [61, 5.2, z], 0.014)
    for (const x of [25, 39, 59.09]) rod(props, 0x16121b, [x, 5.18, 19.39], [x, 5.18, 31], 0.013)
  }
  // Service alley, trash bags, shipping cases, bins and pavement litter
  for (const [x, z] of [
    [15.5, -3],
    [16.6, -3],
    [24.28, 5.16],
    [24, -1.25],
  ]) {
    box(props, finish('enamel', 0x263536), x, 0.68, z, 1.21, 1.26, 1.27, 0.052)
    box(props, 0x181720, x, 1.34, z, 1.24, 0.124, 1.32)
    for (const y of [0.19, 1.05]) box(props, metal, x, y, z, 1.246, 0.036, 1.3)
    for (let i = -3; i <= 3; i++) {
      box(props, finish('rubber', 0x26242b), x + i * 0.156, 1.421, z, 0.054, 0.048, 1.227)
      box(props, finish('steel', 0x364143), x + i * 0.158, 0.644, z + 0.633, 0.024, 0.738, 0.026)
    }
    box(props, metal, x, 0.964, z + 0.66, 0.27, 0.106, 0.014)
    shade(props, x, z, 2.97, 2)
  }
  for (let i = 0; i < 7; i++) {
    const x = 21.25 + Math.sin(i) * 0.683,
      z = 0.03 + Math.cos(i) * 0.55
    garbage(props, x, z, i)
  }
  for (let i = 0; i < 190; i++) {
    const x = 23.57 + Math.random() * 34,
      z = 20 + Math.random() * 0.84
    box(
      props,
      i % 4 ? 0x382f29 : 0x73665e,
      x,
      0.018,
      z,
      0.04 + Math.random() * 0.14,
      0.01,
      0.093,
    ).rotation.y = i
  }
  for (const { x, z } of streetRacks) {
    const crate = finish('enamel', 0x4c493b)
    box(props, crate, x, 0.352, z, 1.08, 0.689, 0.724, 0.048)
    box(props, dark, x, 0.665, z, 1.089, 0.026, 0.73)
    box(props, crate, x, 0.715, z, 1.096, 0.099, 0.741, 0.024)
    for (const s of [-1, 1]) {
      for (const y of [0.123, 0.667]) box(props, metal, x + 0.487 * s, y, z, 0.108, 0.084, 0.758)
      box(props, finish('brass', 0x827a54), x + 0.314 * s, 0.645, z + 0.378, 0.099, 0.142, 0.052)
      box(props, dark, x + 0.314 * s, 0.638, z + 0.411, 0.064, 0.064, 0.016)
    }
    box(props, dark, x, 0.425, z + 0.386, 0.35, 0.048, 0.056)
    shade(props, x, z, 2.42, 1.67)
    for (const s of [-1, 1]) box(props, 0x212124, x + 0.34 * s, 0.378, z, 0.083, 0.76, 0.734)
    box(props, 0xcfa96b, x, 0.54, z + 0.369, 0.21, 0.092, 0.014)
    glow(props, x, 0.961, z, 1.8, 1.21, 0xffcc89, 0.24)
  }
  const station = group(props, stop.x, 0, stop.z)
  cyl(station, metal, 0.6, 1.8, 0, 0.066, 3.6)
  sign(station, 0.6, 3.19, 0.08, 2.37, 0.67, '310　士巴丹拿线', '#b2242d', '#ffffff')
  sign(station, 0.6, 2.67, 0.08, 2.37, 0.369, '皇后西街')
  for (const z of [0, 1.62, -1.62]) box(station, warm, 0.8, 0.024, z, 0.118, 0.039, 1.33)
  glow(station, 0, 1.8, 0, 4, 4, 0xffb862, 0.34)
  cover.collect(props)
  cover.collect(corner)
  const solid = new T.MeshBasicMaterial({ vertexColors: true })
  const view = new MapView(root, {
    size: layout.chunkSize,
    style(material) {
      if (material.transparent || material.map || material.isShaderMaterial) return
      if (material.isMeshBasicMaterial) return { material: solid }
      return { material: lit, surface: surfaceData(material, true) }
    },
  })
  view.layer(props)
  // Keep cutaway and pickup visibility independent from residency.
  view.layer(corner, { visible: (players) => !players.some((p) => p.x >= 60 && p.z < 13.8) })
  for (const r of streetRacks) {
    const rack = new T.Group()
    const m = firearm(rack, r.name)
    const axe = r.name === 'Fire axe'
    m.position.set(r.x - (axe ? 0.36 : 0.121), r.name === 'LMG' ? 0.872 : 0.831, r.z)
    m.rotation.set(0, axe ? -0.085 : PI / 2 + 0.12, -PI / 2, 'YXZ')
    view.layer(rack, { batch: false, visible: (players) => !players.some((p) => p.weapon === r.name) })
  }
  return view
}
