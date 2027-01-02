import * as T from 'three'
import { group, box, glow, mesh, PI, sign, flat, rod, cyl, batch, decal, cloud } from '../../art.js'
import { firearm } from '../../modules/weapon/rendering/gear.js'
import { finish } from '../../surfaces.js'
import { door, sawBench } from '../nightService.js'

// Camera calibration from the four roof corners in the reference footage.
const angle = 0.83727656,
  focal = 2472.883,
  dist = 40.772
const sin = Math.sin(angle),
  cos = Math.cos(angle)
const radius = dist * cos - 4.141 * sin
const height = dist * sin + 4.141 * cos
export const viewDistance = (height - 1.1) / sin
export function frameCamera(camera, x, z, zoom = 1) {
  camera.position.set(
    x - viewDistance * cos * Math.SQRT1_2 * zoom,
    1.1 + viewDistance * sin * zoom,
    z + viewDistance * cos * Math.SQRT1_2 * zoom,
  )
  camera.lookAt(x, 1.1, z)
  camera.updateMatrixWorld()
}
export function setLens(camera, aspect) {
  camera.aspect = aspect
  camera.fov = (2 * Math.atan(Math.max(856, 1080 / aspect) / 2 / focal) * 180) / PI
  camera.updateProjectionMatrix()
}

// Project a common light-baked atlas on to real floor, walls and work surfaces.
// Subdivision keeps the registration stable at grazing camera angles.
function project(geometry, mat = false) {
  const pos = geometry.attributes.position
  const uv = geometry.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i)
    const r = (z - x) * Math.SQRT1_2,
      s = (z + x) * Math.SQRT1_2
    const k = focal / (dist - r * cos - y * sin)
    const u = ((725 + (s - 8.386) * k) * 2304) / 1450
    const v = ((478 + (r * sin - y * cos + 4.141) * k) * 2304) / 1450
    uv.setXY(i, mat ? (u - 775) / 385 : u / 2304, 1 - (mat ? (v - 625) / 260 : v / 1740))
  }
  return geometry
}
// Extend the worktop next to the SMG without obscuring the original
// projected room texture. The lamp and cabinet stay when the saw is taken.
function chainsawStation(root, cover) {
  const { x, z, width, depth } = sawBench
  const bench = group(root, x, 0, z)
  const iron = finish('steel', 0x393337)
  const red = finish('enamel', 0x793328)
  const trim = finish('brass', 0xb9935c)
  box(bench, iron, 0, 0.467, 0, width - 0.084, 0.89, depth - 0.106, 0.022)
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      box(bench, red, 0.471 * s, 0.188 + i * 0.198, 0.536, 0.915, 0.18, 0.024, 0.009)
      box(bench, iron, 0.471 * s, 0.235 + i * 0.198, 0.559, 0.53, 0.045, 0.019)
      box(bench, trim, 0.471 * s, 0.251 + i * 0.198, 0.574, 0.491, 0.014, 0.018)
    }
  }
  box(bench, finish('wood', 0xc09163), 0, 0.903, 0, width, 0.076, depth, 0.012)
  box(bench, finish('rubber', 0x493c35), 0, 0.947, 0.026, 1.64, 0.012, 0.756, 0.005)
  for (const s of [-1, 1]) {
    box(bench, trim, 0, 0.954, 0.026 + s * 0.349, 1.58, 0.003, 0.009)
    box(bench, trim, s * 0.79, 0.954, 0.026, 0.009, 0.003, 0.707)
  }
  rod(bench, iron, [0.84, 0.944, -0.47], [0.84, 1.64, -0.47], 0.019)
  rod(bench, iron, [0.84, 1.64, -0.47], [0.34, 1.94, -0.39], 0.019)
  cyl(bench, iron, 0.34, 1.889, -0.39, 0.144, 0.124, 0.063)
  cyl(bench, flat(0xffe4ad), 0.34, 1.82, -0.39, 0.135, 0.022)
  glow(bench, 0.34, 1.82, -0.39, 0.77, 0.63, 0xffbb71, 0.28)
  decal(bench, cloud, 0x190f0e, 0, 0.009, 0.05, 3.28, 2.19, 0.93)
  cover.collect(bench)
  batch(bench)
  const anchor = group(bench, 0, 0.956, 0.034)
  const saw = firearm(anchor, 'Chainsaw')
  saw.rotation.set(0, PI / 2 - 0.103, -PI / 2, 'YXZ')
  saw.position.set(-0.506, 0.18, -0.049)
  decal(anchor, cloud, 0x120e0b, -0.304, 0, 0, 1.11, 0.595, 0.93)
  decal(anchor, cloud, 0x120e0b, 0.239, 0, 0.04, 1.29, 0.326, 0.86)
  return { anchor, name: 'Chainsaw' }
}

export function house(scene, textures, cover) {
  const root = group(scene)
  const material = new T.MeshBasicMaterial({ map: textures.safehouse, side: T.DoubleSide })
  const empty = new T.MeshBasicMaterial({ map: textures.workbench, side: T.DoubleSide })
  function section(x0, y0, z0, x1, y1, z1, m = material) {
    const geom = new T.BoxGeometry(
      x1 - x0,
      y1 - y0,
      z1 - z0,
      Math.ceil(x1 - x0) * 2,
      Math.ceil(y1 - y0) * 2,
      Math.ceil(z1 - z0) * 2,
    )
    geom.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)
    return mesh(root, project(geom, m === empty), m)
  }
  section(0, -0.046, 0, 14, 0, 8.32)
  section(0, 0, 0, 14, 3.6, 0.23)
  const wall = material.clone()
  wall.transparent = true
  section(13.63, 0, 0.23, 14, 3.6, 3.3, wall)
  section(13.63, 0, 5.2, 14, 3.6, 8.32, wall)
  section(13.63, 2.61, 3.3, 14, 3.6, 5.2, wall)
  section(13.65, 0, 0.23, 14, 0.29, 3.3)
  section(13.65, 0, 5.2, 14, 0.29, 8.32)
  section(12.83, 0.015, 0.27, 13.62, 2.65, 2.54)
  section(0.46, 0.012, 0.334, 5.25, 0.94, 1.52)
  section(6.06, 0.012, 0.334, 10.08, 0.94, 1.517)
  section(3.67, 0.01, 5.56, 5.54, 0.94, 6.665)
  section(11.71, 0.01, 7.28, 13.47, 0.58, 8.31)
  const exit = sign(root, 13.612, 2.99, 4.45, 1.13, 0.46, '出 口', '#213a33', '#e7eed6')
  exit.rotation.y = -PI / 2
  exit.material.transparent = true
  const doorMesh = section(13.66, 0, 3.3, 13.78, 2.61, 5.2, wall)
  doorMesh.geometry.translate(-door.x, 0, -3.3)
  doorMesh.position.set(door.x, 0, 3.3)
  section(8.75, 0.941, 0.59, 9.95, 0.946, 1.408, empty)
  section(6.32, 0.941, 0.5, 7.88, 0.946, 1.48, empty)
  const bat = mesh(
    root,
    new T.PlaneGeometry(1.51, 0.432).rotateX(-PI / 2),
    flat(0xc6b18b),
    4.06,
    0.949,
    0.868,
  )
  bat.rotation.y = 0.116
  const revolver = mesh(
    root,
    new T.PlaneGeometry(0.66, 0.448).rotateX(-PI / 2),
    flat(0x856953),
    4.84,
    0.951,
    5.971,
  )
  revolver.rotation.y = -0.551
  const props = group(root)
  const brass = finish('brass', 0xc68e4d),
    iron = finish('steel', 0x35333a)
  // Loose shells, lantern and the power cable over the tool bench.
  for (let i = 0; i < 4; i++) {
    const x = 8.131 + 0.046 * i,
      z = 1.12 + 0.047 * Math.sin(i * 4)
    cyl(props, brass, x, 0.973, z, 0.017, 0.062)
    cyl(props, iron, x, 1.005, z, 0.014, 0.011, 0.005)
  }
  for (const [x, z] of [
    [4.165, 6.506],
    [2.896, 1.166],
  ]) {
    cyl(props, iron, x, 0.975, z, 0.093, 0.064, 0.083)
    cyl(props, flat(0xffde99), x, 1.101, z, 0.054, 0.181, 0.049)
    cyl(props, iron, x, 1.202, z, 0.077, 0.062, 0.057)
    for (const s of [-1, 1]) rod(props, iron, [x + s * 0.074, 1, z], [x + s * 0.063, 1.198, z], 0.009)
    glow(props, x, 1.089, z, 0.683, 0.749, 0xffc46b, 0.279)
  }
  for (const o of root.children) {
    if (!o.isMesh || o.geometry.type !== 'BoxGeometry' || o === doorMesh) continue
    o.geometry.computeBoundingBox()
    const b = o.geometry.boundingBox
    if (b.max.y > 0.05) cover.add(o, b.max.y < 1 ? 'wood' : 'concrete')
  }
  cover.add(doorMesh, 'door', true)
  cover.collect(props)
  batch(props)
  // Align the actual pick-ups with the light-baked mats. The weapon, together
  // with its contact shadow, leaves the bench when a player takes it.
  const tools = [
    ['SMG', 9.239, 1.032, 0.567, 0.228],
    ['Shotgun', 6.954, 0.998, 1.123, -0.133],
    ['Bat', 3.693, 0.907, 1.022, 0.116],
    ['Revolver', 4.747, 5.91, 0.414, -0.55],
  ].map(([name, x, z, len, angle]) => {
    const anchor = group(root, x, 0.956, z)
    anchor.rotation.y = angle
    const m = firearm(anchor, name)
    const bat = name === 'Bat'
    m.position.y = bat ? 0.043 : 0.056
    m.rotation.set(0, bat ? 0 : PI / 2, -PI / 2, 'YXZ')
    if (name === 'SMG') m.scale.setScalar(1.1)
    decal(anchor, cloud, 0x221914, bat ? 0.365 : 0.091, 0, 0.041, len * 1.469, 0.311, 0.69)
    return { anchor, name }
  })
  tools.push(chainsawStation(root, cover))
  const light = glow(root, 13.4, 2.7, 5.48, 2.4, 2.4, 0xffb45b, 0.13)
  const candle = glow(root, 4.15, 1.12, 6.51, 1.3, 1.3, 0xff9642, 0.1)
  return (game, dt) => {
    const target = game.open ? PI * 0.476 : 0
    if (game.elapsed === 0) doorMesh.rotation.y = 0
    doorMesh.rotation.y += (target - doorMesh.rotation.y) * (1 - Math.exp(-dt * 11))
    // Reveal the attackers beyond the lintel as the door swings out,
    // including when one of the two players stays inside.
    const reveal = game.players.every((p) => p.x > 13.35) ? 1 : Math.min(1, doorMesh.rotation.y)
    wall.opacity = reveal < 0.001 ? 1 : 1 - 0.86 * reveal
    exit.material.opacity = 1 - reveal
    wall.depthWrite = wall.opacity === 1
    for (const { anchor, name } of tools) anchor.visible = !game.players.some((p) => p.weapon === name)
    light.material.opacity = 0.14 + 0.013 * Math.sin(game.elapsed * 18)
    candle.material.opacity = 0.074 + 0.023 * Math.sin(game.elapsed * 12)
    root.visible = game.players.some((p) => p.x < 35)
  }
}
