import * as T from 'three'
import { box, cyl, rod, batch, group, PI } from '../../../art.js'
import { finish } from '../../../surfaces.js'
import { bar, handles } from '../types/chainsaw/geometry.js'

const orange = finish('enamel', 0xed5516)
const safety = finish('plastic', 0xffad26)
const rubber = finish('rubber', 0x18191c)
const grey = finish('plastic', 0x333438)
const steel = finish('steel', 0x61616a)
const alloy = finish('chrome', 0xc8c7bc)

function engine(g) {
  box(g, grey, 0, -0.052, 0.214, 0.242, 0.152, 0.307, 0.034)
  box(g, orange, 0, 0.027, 0.205, 0.244, 0.162, 0.246, 0.041)
  box(g, orange, 0, 0.084, 0.153, 0.195, 0.087, 0.154, 0.026)
  box(g, rubber, 0, 0.122, 0.143, 0.113, 0.015, 0.081, 0.006)
  for (let i = -2; i <= 2; i++) box(g, grey, i * 0.021, 0.131, 0.143, 0.011, 0.006, 0.078)
  for (const side of [-1, 1]) {
    const cover = group(g, 0.12 * side, -0.02, 0.203)
    cover.rotation.z = (-side * PI) / 2
    cyl(cover, orange, 0, 0.009, 0, 0.096, 0.029)
    cyl(cover, rubber, 0, 0.026, 0, 0.073, 0.009)
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6
      box(cover, grey, Math.sin(a) * 0.052, 0.031, Math.cos(a) * 0.052, 0.01, 0.008, 0.044).rotation.y = a
    }
    cyl(cover, steel, 0, 0.032, 0, 0.033, 0.012)
    cyl(cover, alloy, 0, 0.041, 0, 0.011, 0.008)
    for (let i = 0; i < 3; i++) {
      cyl(cover, alloy, 0.076 * side, 0.018, 0.088 - i * 0.077, 0.005, 0.011)
      box(g, rubber, side * 0.088, 0.109, 0.249 + 0.013 * i, 0.039, 0.004, 0.007)
    }
  }
  cyl(g, rubber, -0.072, 0.112, 0.248, 0.026, 0.022)
  box(g, safety, -0.072, 0.124, 0.248, 0.039, 0.005, 0.007)
  // Rear trigger handle, wrap-around front handle and chain brake.
  const [[x, y, z], [fx, fy, fz]] = handles
  rod(g, rubber, [x, y, z - 0.088], [x, y, z + 0.095], 0.023)
  rod(g, grey, [0, 0, -0.088], [0, -0.105, -0.062], 0.019)
  box(g, orange, 0, -0.109, 0.016, 0.068, 0.036, 0.187, 0.011)
  box(g, safety, 0, -0.032, 0.024, 0.017, 0.036, 0.029, 0.006)
  rod(g, rubber, [-0.14, fy, fz], [fx + 0.047, fy, fz], 0.019)
  for (const side of [-1, 1]) {
    rod(g, rubber, [0.145 * side, fy, fz], [0.168 * side, 0.111, 0.227], 0.019)
    rod(g, rubber, [0.168 * side, 0.111, 0.227], [0.153 * side, -0.105, 0.266], 0.018)
    rod(g, grey, [side * 0.105, 0.022, 0.302], [0.102 * side, 0.164, 0.35], 0.013)
  }
  box(g, grey, 0, 0.143, 0.352, 0.267, 0.081, 0.021, 0.009).rotation.x = 0.19
  box(g, safety, 0, 0.176, 0.35, 0.165, 0.011, 0.024)
}

const length = bar.end - bar.start,
  arc = PI * bar.radius
// Teeth travel along both straight runs and round the sprockets. A
// single instanced draw keeps each saw independent of the one on display.
const tooth = new T.Matrix4()
export function moveChain(mesh, phase) {
  if (mesh.userData.phase === phase) return
  mesh.userData.phase = phase
  for (let i = 0; i < mesh.count; i++) {
    const u = ((i + phase) / mesh.count) * 2 * (length + arc)
    const back = u >= length + arc
    const d = back ? u - length - arc : u
    const angle = Math.max(0, d - length) / bar.radius + (back ? PI : 0)
    const z =
      (back ? bar.end : bar.start) + (back ? -1 : 1) * Math.min(d, length) + Math.sin(angle) * bar.radius
    tooth.makeRotationX(angle)
    tooth.setPosition(i % 2 ? 0.004 : -0.004, bar.y + Math.cos(angle) * bar.radius, z)
    mesh.setMatrixAt(i, tooth)
  }
  mesh.instanceMatrix.needsUpdate = true
}

export function sawModel(g) {
  engine(g)
  const { start, end, y, radius: r } = bar
  for (const [mat, x, width] of [
    [rubber, 0.021, r],
    [alloy, 0.023, r - 0.012],
  ]) {
    box(g, mat, 0, y, (start + end) / 2, x, width * 2, length)
    cyl(g, mat, 0, y, end, width, x).rotation.z = PI / 2
  }
  for (const s of [-1, 1]) {
    box(g, steel, 0.012 * s, y + 0.036, 0.736, 0.002, 0.004, 0.636)
    for (let i = 0; i < 3; i++) {
      box(g, orange, 0.013 * s, y - 0.004, 0.542 + 0.031 * i, 0.003, 0.062, 0.019).rotation.x = -0.42
      rod(g, steel, [0, y, 0.397 + 0.043 * i], [s * 0.017, y, 0.397 + 0.043 * i], 0.009)
    }
    rod(g, steel, [0, y, end], [s * 0.015, y, end], 0.014)
  }
  batch(g)
  const chain = new T.InstancedMesh(new T.BoxGeometry(0.026, 0.017, 0.017), steel, 54)
  chain.name = 'chain'
  moveChain(chain, 0)
  g.add(chain)
}
