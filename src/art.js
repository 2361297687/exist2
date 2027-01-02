import { lit, surfaceData } from './surfaces.js'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

const mats = new Map(),
  shapes = new Map()
export const PI = Math.PI
export function group(parent, x = 0, y = 0, z = 0) {
  const item = new T.Group()
  item.position.set(x, y, z)
  parent.add(item)
  return item
}
export function mat(color) {
  if (color.isMaterial) return color
  if (!mats.has(color)) mats.set(color, new T.MeshPhongMaterial({ color, shininess: 18, specular: 0x12131a }))
  return mats.get(color)
}
export function flat(color) {
  return new T.MeshBasicMaterial({ color })
}
export function mesh(parent, geometry, color, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(geometry, mat(color))
  o.position.set(x, y, z)
  parent.add(o)
  return o
}
function shape(name, make) {
  if (!shapes.has(name)) shapes.set(name, make())
  return shapes.get(name)
}
function sized(obj, w, h, d) {
  obj.scale.set(w, h, d)
  return obj
}
export function box(g, c, x, y, z, w, h, d, r = 0) {
  if (r)
    return mesh(
      g,
      shape([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 1, r)),
      c,
      x,
      y,
      z,
    )
  return sized(
    mesh(
      g,
      shape('box', () => new T.BoxGeometry()),
      c,
      x,
      y,
      z,
    ),
    w,
    h,
    d,
  )
}
export function oval(g, c, x, y, z, w, h, d) {
  return sized(
    mesh(
      g,
      shape('oval', () => new T.SphereGeometry(1, 10, 7)),
      c,
      x,
      y,
      z,
    ),
    w,
    h,
    d,
  )
}
export function cyl(g, c, x, y, z, r, h, rt = r) {
  return sized(
    mesh(
      g,
      shape('c' + rt / r, () => new T.CylinderGeometry(rt / r, 1, 1, 10)),
      c,
      x,
      y,
      z,
    ),
    r,
    h,
    r,
  )
}
const up = new T.Vector3(0, 1, 0)
export function rod(g, c, a, b, r, rt = r) {
  const dir = new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a))
  const p = dir.clone().multiplyScalar(0.5).add(new T.Vector3().fromArray(a))
  const o = cyl(g, c, p.x, p.y, p.z, r, dir.length(), rt)
  o.quaternion.setFromUnitVectors(up, dir.normalize())
  return o
}
export function panel(g, c, x, y, z, w, h, angle = 0) {
  const m = sized(
    mesh(
      g,
      shape('plane', () => new T.PlaneGeometry()),
      c,
      x,
      y,
      z,
    ),
    w,
    h,
    1,
  )
  m.rotation.y = angle
  return m
}
export function canvasMap(w, h, paint) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  paint(el.getContext('2d'), w, h)
  const tex = new T.CanvasTexture(el)
  tex.colorSpace = T.SRGBColorSpace
  return tex
}
export function sign(
  g,
  x,
  y,
  z,
  width,
  h,
  text,
  bg = '#1a1d28',
  fg = '#eee5d5',
  font = '"Microsoft YaHei", "PingFang SC", sans-serif',
) {
  const map = canvasMap(Math.round((128 * width) / h), 128, (ctx, w, h) => {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = fg
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = 'bold ' + Math.min(87, Math.floor((w * 0.94) / text.length)) + 'px ' + font
    ctx.fillText(text, w / 2, h * 0.53, w * 0.94)
  })
  return panel(g, new T.MeshBasicMaterial({ map }), x, y, z, width, h)
}
export function gradient(stops) {
  if (typeof document === 'undefined') return null // Offline geometry baking has no sprite canvas.
  return canvasMap(128, 128, (ctx) => {
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    for (const [t, v] of stops) grad.addColorStop(t, 'rgba(255,255,255,' + v + ')')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 128, 128)
  })
}
export const halo = gradient([
  [0, 1],
  [0.08, 0.72],
  [0.28, 0.34],
  [0.53, 0.125],
  [0.84, 0.02],
  [1, 0],
])
export const cloud = gradient([
  [0, 1],
  [0.28, 0.75],
  [0.63, 0.31],
  [1, 0],
])
export function glow(g, x, y, z, w, h, c, opacity, map = halo) {
  const m = new T.Sprite(
    new T.SpriteMaterial({ map, color: c, blending: T.AdditiveBlending, depthWrite: false, opacity }),
  )
  m.position.set(x, y, z)
  m.scale.set(w, h, 1)
  g.add(m)
  return m
}
export function decal(g, map, color, x, y, z, w, d, opacity = 1) {
  const m = panel(
    g,
    new T.MeshBasicMaterial({ map, color, transparent: true, depthWrite: false, opacity }),
    x,
    y,
    z,
    w,
    d,
  )
  m.rotation.x = -PI / 2
  return m
}

// Bake rigid parts once, preserving the articulation points on moving characters.
const solid = new T.MeshBasicMaterial({ vertexColors: true })
export function batch(root, street = false) {
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert(),
    groups = new Map(),
    remove = []
  root.traverse((o) => {
    if (!o.isMesh || o.material.transparent || o.material.map || o.material.isShaderMaterial) return
    const key = o.material.isMeshBasicMaterial ? solid : lit
    const geo = o.geometry.clone()
    if (!geo.index) geo.setIndex(Array.from({ length: geo.attributes.position.count }, (_, i) => i))
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
    const count = geo.attributes.position.count
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) o.material.color.toArray(colors, i * 3)
    if (key === lit) {
      const data = surfaceData(o.material, street)
      const props = new Float32Array(count * 3)
      for (let i = 0; i < count; i++) props.set(data, i * 3)
      geo.setAttribute('surface', new T.BufferAttribute(props, 3))
    }
    geo.setAttribute('color', new T.BufferAttribute(colors, 3))
    // Merge within a few metres so offscreen blocks can still be culled.
    const e = o.matrixWorld.elements
    const id = street ? [key.id, Math.floor(e[12] / 7), Math.floor(e[14] / 7)].join() : key.id
    if (!groups.has(id)) groups.set(id, { key, geometries: [] })
    groups.get(id).geometries.push(geo)
    remove.push(o)
  })
  for (const o of remove) o.removeFromParent()
  for (const { key, geometries } of groups.values()) mesh(root, mergeGeometries(geometries), key)
  return root
}

// Swept cross-sections for garments, bodies and formed sheet metal.
// Each section describes height, half-width, half-depth, z offset and x offset.
export function loft(g, material, sections, { sides = 16, power = 1, fold = 0, phase = 0 } = {}) {
  const positions = [],
    uv = [],
    indices = []
  const signedPow = (x) => Math.sign(x) * Math.abs(x) ** power
  for (let k = 0; k < sections.length; k++) {
    const [h, w, d, z = 0, x = 0] = sections[k]
    for (let i = 0; i < sides; i++) {
      const t = (2 * PI * i) / sides
      const a = phase + k * 1.83
      const wrinkle =
        fold * (0.53 * Math.sin(5 * t + a) + 0.39 * Math.cos(3 * t - a * 0.7) + 0.4 * Math.sin(8 * t + phase))
      const seam = fold * Math.sin(t * 2 + a * 0.21) * Math.min(w, d) * 1.25
      positions.push(
        x + signedPow(Math.sin(t)) * w * (1 + wrinkle),
        h + seam,
        z + signedPow(Math.cos(t)) * d * (1 + wrinkle),
      )
      uv.push(i / sides, k / sections.length)
      if (k) {
        const b = (k - 1) * sides + i,
          c = (k - 1) * sides + ((i + 1) % sides)
        indices.push(b, c, b + sides, c, c + sides, b + sides)
      }
    }
  }
  const top = (sections.length - 1) * sides
  for (let i = 1; i < sides - 1; i++) indices.push(0, i + 1, i, top, top + i, top + i + 1)
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  return mesh(g, geo, material)
}
export function ring(g, c, x, y, z, r, thick, segments = 24) {
  return mesh(
    g,
    shape('ring' + r + ':' + thick + ':' + segments, () => new T.TorusGeometry(r, thick, 5, segments)),
    c,
    x,
    y,
    z,
  )
}
