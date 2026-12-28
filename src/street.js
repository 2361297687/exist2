import * as T from 'three'
import { group, batch, box, cyl, oval, panel, rod, flat, glow, cloud, canvasMap, decal, PI } from './art.js'
import { cars, racks, stop, tram } from './game.js'
import { firearm } from './actors.js'

const dark = 0x191b27,
  metal = 0x48505b,
  glass = 0x131622,
  white = 0xece6d8,
  red = 0x871823
const warm = flat(0xffda95),
  lamp = flat(0xfff5d9),
  tail = flat(0xe53b26)
function sign(g, x, y, z, width, h, text, bg = '#1a1d28', fg = '#eee5d5', font = 'Arial') {
  const map = canvasMap(768, 128, (ctx, w, h) => {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = fg
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = 'bold ' + Math.min(87, Math.ceil((w / text.length) * 1.45)) + 'px ' + font
    ctx.fillText(text, w / 2, h * 0.53, w * 0.94)
  })
  return panel(g, new T.MeshBasicMaterial({ map }), x, y, z, width, h)
}
function shade(g, x, z, w, d, strength = 0.78) {
  return decal(g, cloud, 0x05040b, x, 0.009, z, w, d, strength)
}
function store(parent, tex, x, z, angle, len, name, label) {
  const g = group(parent, x, 0, z)
  g.rotation.y = angle
  const h = 9.7
  box(g, 0x191822, 0, h / 2, -1.22, len, h, 2.4)
  box(g, 0x211e23, 0, 5.88, -0.12, len, 0.64, 0.3)
  for (const y of [0.08, 3.8, 6.38, 9.44]) box(g, 0x34313a, 0, y, 0.064, len, 0.115, 0.25)
  panel(g, new T.MeshBasicMaterial({ map: tex[name] }), 0, 1.87, 0.026, len - 0.16, 3.52)
  if (label) sign(g, 0, 3.34, 0.061, len - 0.15, 0.77, label)
  for (let i = 0; i <= 4; i++) box(g, dark, -len / 2 + (i * len) / 4, 1.55, 0.064, 0.054, 3.1, 0.075)
  for (const x of [-len / 2 + 0.08, len / 2 - 0.08]) {
    box(g, 0x2a2833, x, 4.74, 0, 0.23, 9.47, 0.44)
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
        new T.MeshBasicMaterial({ map: tex.window, color: on ? 0xd5d0c8 : 0x29293a }),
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
    cyl(g, i ? 0xa65d34 : 0x763027, x, 0.76, z, 0.47, 0.077)
    if (i % 2) cyl(g, dark, x, 1.52, z, 0.021, 1.72)
    if (i === 3) cyl(g, 0x863b2b, x, 2.34, z, 1.185, 0.43, 0.046)
    for (const s of [-1, 1]) {
      const chair = group(g, x + s * 0.848, 0, z + 0.23 * s)
      chair.rotation.y = 0.99 + (s * PI) / 2 - 1.36
      for (const a of [-0.18, 0.18])
        for (const b of [-0.18, 0.18])
          cyl(chair, metal, a, b > 0 ? 0.41 : 0.214, b, 0.014, b > 0 ? 0.82 : 0.44)
      box(chair, 0x9b513c, 0, 0.439, 0, 0.44, 0.049, 0.44)
      for (const y of [0.654, 0.76, 0.865]) box(chair, 0x9b4934, 0, y, 0.196, 0.427, 0.08, 0.041)
    }
  }
}
function streetcar(parent, x, z, angle, length) {
  const g = group(parent, x, 0, z)
  g.rotation.y = angle
  const count = length > 15 ? 4 : 1
  for (let i = 0; i < count; i++) {
    const w = length / count
    const body = group(g, i * w + w / 2, 0, 0)
    shade(body, 0, 0, w * 1.59, 4.8)
    box(body, 0x24232d, 0, 0.47, 0, w - 0.1, 0.55, 2.42, 0.26)
    box(body, 0x787b87, 0, 1.34, 0, w - 0.08, 2.17, 2.57, 0.44)
    box(body, 0x181923, 0, 1.77, 0, w - 0.022, 1.63, 2.596, 0.248)
    box(body, red, 0, 2.74, 0, w, 1.239, 2.591, 0.564)
    for (const side of [-1, 1]) {
      box(body, 0x98202a, 0, 0.81, 1.273 * side, w - 0.55, 0.168, 0.033)
      box(body, 0x434551, 0, 1.211, 1.299 * side, w - 0.4, 0.025, 0.018)
      for (let j = 0; j < 5; j++) {
        const u = (j - 2) * w * 0.174
        box(body, 0x2e3643, u, 1.794, side * 1.299, w * 0.152, 1.16, 0.018)
        box(body, metal, u, 2.296, side * 1.313, w * 0.145, 0.017, 0.019)
      }
    }
    box(body, 0x2e313b, 0.26, 3.36, 0, w - 1.65, 0.159, 1.86, 0.074)
    box(body, metal, 0.81, 3.452, 0, w * 0.48, 0.04, 1.591)
    for (const s of [-1, 1]) {
      cyl(body, metal, -w * 0.21, 3.46, s * 0.424, 0.36, 0.052)
      cyl(body, dark, -w * 0.21, 3.49, s * 0.424, 0.31, 0.033)
      for (let k = 0; k < 4; k++)
        box(body, metal, -w * 0.21, 3.514, s * 0.424, 0.593, 0.018, 0.038).rotation.y = (k * PI) / 4
    }
    if (i) box(body, 0x17161f, -w * 0.5, 1.69, 0, 0.27, 2.83, 2.62, 0.11)
  }
  box(g, 0x23232c, -0.064, 1.65, 0, 0.42, 1.93, 2.249, 0.204)
  box(g, 0x151827, -0.14, 1.79, 0, 0.318, 1.46, 2.156, 0.155)
  box(g, 0x414351, -0.066, 0.62, 0, 0.55, 0.38, 2.247, 0.188)
  box(g, 0x671823, 0.037, 2.775, 0, 0.561, 0.839, 2.145, 0.277)
  for (const s of [-1, 1]) {
    rod(g, dark, [-0.319, 1.16, s * 0.475], [-0.325, 1.99, s * 0.39], 0.018)
    box(g, metal, -0.22, 2.19, s * 0.998, 0.115, 0.251, 0.071)
  }
  box(g, 0x88232b, -0.303, 0.88, 0, 0.051, 0.098, 2.074)
  sign(
    g,
    -0.316,
    2.35,
    0,
    1.98,
    0.251,
    length > 15 ? '504 KING TO DUNDAS WEST' : '310  SPADINA',
    '#09070a',
    '#ffc476',
  ).rotation.y = -PI / 2
  for (const s of [-1, 1]) box(g, length > 15 ? tail : lamp, -0.309, 0.96, 0.896 * s, 0.043, 0.124, 0.255)
}
function car(parent, x, z, angle, i) {
  const g = group(parent, x, 0, z)
  g.rotation.y = angle
  const c = [0x413842, 0x3d4351, 0x645453, 0x2c2f32, 0x373441][i]
  box(g, c, 0, 0.62, 0, 4.18, 0.841, 1.92, 0.267)
  box(g, glass, 0.195, 1.11, 0, 2.73, 0.72, 1.766, 0.255)
  box(g, c, 0.22, 1.465, 0, 2, 0.13, 1.7, 0.062)
  for (const s of [-1, 1]) {
    box(g, tail, 2.066, 0.74, s * 0.588, 0.08, 0.14, 0.451)
    box(g, white, -2.069, 0.76, s * 0.58, 0.06, 0.153, 0.413)
    for (const u of [-1.307, 1.307]) cyl(g, 0x16141a, u, 0.36, s * 0.924, 0.36, 0.19).rotation.x = PI / 2
  }
  shade(g, 0, 0, 6.36, 3.19)
}
function bikeRack(g) {
  for (let i = 0; i < 9; i++) {
    const x = 45.23 + i * 0.633
    box(g, metal, x, 0.434, 20.09, 0.26, 0.87, 0.49)
    box(g, tail, x, 0.63, 20.34, 0.047, 0.13, 0.029)
    if (i % 3 === 0 || i === 4) {
      for (const z of [20.62, 21.53]) {
        cyl(g, dark, x, 0.34, z, 0.338, 0.048).rotation.z = PI / 2
        cyl(g, 0x6f3735, x, 0.34, z, 0.295, 0.052).rotation.z = PI / 2
        rod(g, 0x8a3130, [x, 0.34, z], [x, 0.94, 20.74], 0.045)
      }
      box(g, black, x, 0.891, 21.35, 0.162, 0.074, 0.241)
    }
  }
}
const black = 0x18161a

export function streets(root, tex) {
  const props = group(root)
  store(props, tex, 25, 0.1, -PI / 2, 8.3, 'west')
  store(props, tex, 25, 9.03, -PI / 2, 9.54, 'market')
  store(props, tex, 28.26, 13.8, 0, 6.52, 'bottles', 'KING PORTLAND CENTRE')
  store(props, tex, 34.26, 13.8, 0, 5.48, 'market')
  store(props, tex, 39.89, 13.8, 0, 5.78, 'pub')
  store(props, tex, 45.01, 13.8, 0, 4.46, 'west')
  const corner = group(root)
  store(corner, tex, 50.21, 13.8, 0, 5.94, 'bottles', 'SPADINA     →')
  store(corner, tex, 56.59, 13.8, 0, 6.82, 'market', 'QUEEN ST W     ↖')
  for (let i = 0; i < 5; i++)
    store(props, tex, 71.6, 9.8 - i * 8, -PI / 2, 8, ['west', 'bottles', 'market', 'window', 'pub'][i])
  store(props, tex, 71.6, 17.8, -PI / 2, 8, 'market')
  store(props, tex, 71.6, 25.8, -PI / 2, 8, 'window')
  store(props, tex, 65.8, -24, 0, 11.6, 'market', 'QUEEN  &  SPADINA')
  box(props, dark, 59.7, 0.45, -5.1, 0.6, 0.9, 37.8)
  box(props, metal, 59.7, 0.94, -5.1, 0.68, 0.08, 37.8)
  box(props, dark, 43, 0.32, 31, 58, 0.65, 0.51)
  box(props, metal, 43, 0.66, 31, 58, 0.025, 0.53)
  for (let j = 0; j < 8; j++) car(props, 18 + j * 6.65, 32.72, 0, j % 5)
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
    [55.8, 19.65, 0],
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
  patio(props)
  bikeRack(props)
  streetcar(props, tram.x, tram.z, 0, tram.length)
  streetcar(props, 68.4, -16.15, PI / 2, 7.34)
  cars.forEach(([x, z], i) => car(props, x, z, i < 2 ? 0 : PI / 2, i))
  for (const z of [24.55, 27.92]) {
    rod(props, 0x100e15, [15, 5.2, z], [61, 5.2, z], 0.014)
    for (const x of [25, 39, 56]) rod(props, 0x16121b, [x, 5.18, 19.39], [x, 5.18, 31], 0.013)
  }
  // Service alley, trash bags, shipping cases, bins and pavement litter
  for (const [x, z] of [
    [15.5, -3],
    [16.6, -3],
    [24.28, 5.16],
    [24, -1.25],
  ]) {
    box(props, 0x2a3435, x, 0.68, z, 1.21, 1.26, 1.27, 0.052)
    box(props, 0x181720, x, 1.34, z, 1.24, 0.124, 1.32)
    for (const y of [0.19, 1.05]) box(props, metal, x, y, z, 1.246, 0.036, 1.3)
    shade(props, x, z, 2.97, 2)
  }
  for (let i = 0; i < 7; i++) {
    const x = 21.25 + Math.sin(i) * 0.683,
      z = 0.03 + Math.cos(i) * 0.55
    oval(props, dark, x, 0.29, z, 0.296, 0.303, 0.309)
    cyl(props, metal, x, 0.592, z, 0.046, 0.105, 0.083)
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
  for (const { x, z } of racks.slice(4)) {
    box(props, 0x494635, x, 0.374, z, 1.08, 0.748, 0.724)
    for (const s of [-1, 1]) box(props, 0x212124, x + 0.34 * s, 0.378, z, 0.083, 0.76, 0.734)
    box(props, 0xcfa96b, x, 0.54, z + 0.369, 0.21, 0.092, 0.014)
    glow(props, x, 0.961, z, 1.8, 1.21, 0xffcc89, 0.24)
  }
  const station = group(props, stop.x, 0, stop.z)
  cyl(station, metal, 0.6, 1.8, 0, 0.066, 3.6)
  sign(station, 0.6, 3.19, 0.08, 2.37, 0.67, '310   SPADINA', '#b2242d', '#ffffff')
  sign(station, 0.6, 2.67, 0.08, 2.37, 0.369, 'QUEEN ST WEST')
  for (const z of [0, 1.62, -1.62]) box(station, warm, 0.8, 0.024, z, 0.118, 0.039, 1.33)
  glow(station, 0, 1.8, 0, 4, 4, 0xffb862, 0.34)
  batch(props, true)
  batch(corner, true)
  const loot = racks.slice(4).map((r) => {
    const m = firearm(root, r.name)
    m.position.set(r.x, 0.897, r.z)
    m.rotation.set(0, PI / 2, -PI / 2)
    return { m, r }
  })
  return (players) => {
    // Cut away the near buildings when the camera follows a turn onto Spadina.
    corner.visible = !players.some((p) => p.x >= 60 && p.z < 13.8)
    loot.forEach(({ m, r }) => {
      m.visible = !players.some((p) => p.weapon === r.name)
    })
  }
}
