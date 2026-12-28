import * as T from 'three'
import { group, glow, mesh, PI, flat } from './art.js'
import { door } from './game.js'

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
export function house(scene, textures) {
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
  const doorMesh = section(13.66, 0, 3.3, 13.78, 2.61, 5.2)
  doorMesh.geometry.translate(-door.x, 0, -3.3)
  doorMesh.position.set(door.x, 0, 3.3)
  const smg = section(8.75, 0.941, 0.59, 9.95, 0.946, 1.408, empty)
  const shot = section(6.32, 0.941, 0.5, 7.88, 0.946, 1.48, empty)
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
  const light = glow(root, 13.4, 2.7, 5.48, 2.4, 2.4, 0xffb45b, 0.13)
  const candle = glow(root, 4.15, 1.12, 6.51, 1.3, 1.3, 0xff9642, 0.1)
  return (game, dt) => {
    const target = game.open ? PI * 0.476 : 0
    if (game.elapsed === 0) doorMesh.rotation.y = 0
    doorMesh.rotation.y += (target - doorMesh.rotation.y) * (1 - Math.exp(-dt * 11))
    wall.opacity = game.players.every((p) => p.x > 13.35) ? 0.14 : 1
    wall.depthWrite = wall.opacity === 1
    bat.visible = game.players.some((p) => p.weapon === 'Bat')
    revolver.visible = game.players.some((p) => p.weapon === 'Revolver')
    smg.visible = game.players.some((p) => p.weapon === 'SMG')
    shot.visible = game.players.some((p) => p.weapon === 'Shotgun')
    light.material.opacity = 0.14 + 0.013 * Math.sin(game.elapsed * 18)
    candle.material.opacity = 0.074 + 0.023 * Math.sin(game.elapsed * 12)
    root.visible = game.players.some((p) => p.x < 35)
  }
}
