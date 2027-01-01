import { canvasMap, PI, cloud, decal } from '../../art.js'
import { lamps } from '../../surfaces.js'
export function addShadow(actor) {
  actor.shadow = decal(actor.root, cloud, 0x030208, 0, 0.015, 0, 1.31, 0.86, 0.83)
  actor.cast = decal(actor.root, silhouette, 0x07050c, 0, 0.013, 0, 1, 1, 0.7)
}
const silhouette = canvasMap(96, 192, (c) => {
  c.filter = 'blur(5px)'
  c.fillStyle = '#fff'
  for (const [x, y, w, h] of [
    [48, 34, 13, 15],
    [48, 76, 21, 36],
    [23, 74, 7, 24],
    [70, 77, 8, 26],
    [38, 129, 7, 53],
    [59, 131, 8, 51],
  ]) {
    c.beginPath()
    c.ellipse(x, y, w, h, 0, 0, 2 * PI)
    c.fill()
  }
})
export function castShadow(o, a, fall) {
  let power = 0,
    x = 0,
    z = 0
  for (const l of lamps) {
    const dx = a.x - l.x,
      dz = a.z - l.y
    const f = Math.max(0, 1 - (dx * dx + dz * dz) / (l.z * l.z)) * Math.abs(l.w)
    x += dx * f * f
    z += dz * f * f
    power += f * f
  }
  if (a.x < 14 && a.z < 8) {
    x = a.x - 8
    z = a.z - 1
    power = 0.61
  }
  const mag = Math.hypot(x, z)
  const length = Math.min(3.8, 1 + mag / (power + 0.2))
  const dir = Math.atan2(x, z) - o.root.rotation.y
  const cast = o.cast
  cast.rotation.set(-PI / 2, dir + PI, 0, 'YXZ')
  cast.position.set(Math.sin(dir) * length * 0.39, 0.014, Math.cos(dir) * length * 0.39)
  cast.scale.set(1.29, length, 1)
  cast.material.opacity = Math.min(0.72, power * 0.72 + 0.13) * (1 - fall)
}
