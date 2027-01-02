import * as T from 'three'
import { bar } from '../types/chainsaw/geometry.js'
const PI = Math.PI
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
