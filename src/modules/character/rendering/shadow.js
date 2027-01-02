// One silhouette per lighting setup, shared across all character instances.
// The scene supplies texture helpers and its own light positions.
export function createShadows({ canvasMap, cloud, decal, lamps, localLight }) {
  function addShadow(actor) {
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
      c.ellipse(x, y, w, h, 0, 0, 2 * Math.PI)
      c.fill()
    }
  })
  function castShadow(o, a, fall) {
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
    const light = localLight?.(a)
    if (light) {
      x = a.x - light.x
      z = a.z - light.z
      power = light.power
    }
    const mag = Math.hypot(x, z)
    const length = Math.min(3.8, 1 + mag / (power + 0.2))
    const dir = Math.atan2(x, z) - o.root.rotation.y
    const cast = o.cast
    cast.rotation.set(-Math.PI / 2, dir + Math.PI, 0, 'YXZ')
    cast.position.set(Math.sin(dir) * length * 0.39, 0.014, Math.cos(dir) * length * 0.39)
    cast.scale.set(1.29, length, 1)
    cast.material.opacity = Math.min(0.72, power * 0.72 + 0.13) * (1 - fall)
  }
  return { addShadow, castShadow }
}
