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
      shape([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 2, r)),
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
      shape('oval', () => new T.SphereGeometry(1, 12, 9)),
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
      shape('c' + rt / r, () => new T.CylinderGeometry(rt / r, 1, 1, 14)),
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
export function gradient(stops) {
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
const paint = new T.MeshPhongMaterial({ vertexColors: true, shininess: 17, specular: 0x101118 })
const solid = new T.MeshBasicMaterial({ vertexColors: true })
// Local pools of streetlight, wet highlights and a grazing light on character silhouettes.
const exterior = paint.clone()
exterior.onBeforeCompile = (shader) => {
  shader.vertexShader =
    'varying vec3 vStreet;\n' +
    shader.vertexShader.replace(
      '#include <project_vertex>',
      `
    #include <project_vertex>
    vStreet=(modelMatrix*vec4(position,1.)).xyz;`,
    )
  shader.fragmentShader =
    'varying vec3 vStreet;\n' +
    shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    vec2 p=vStreet.xz;
    float amber=min(min(distance(p,vec2(25.,21.)),distance(p,vec2(33.,15.))),
                min(distance(p,vec2(56.,21.)),distance(p,vec2(67.,-20.))));
    float white=min(min(distance(p,vec2(39.,21.)),distance(p,vec2(44.6,16.))),
                min(distance(p,vec2(22.,6.)),distance(p,vec2(61.,14.))));
    vec3 pool=vec3(1.,.55,.21)*max(0.,1.-amber*.17)+vec3(.91,.95,1.)*max(0.,1.-white*.175);
    float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);
    float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))));
    vec3 shade=vec3(.31,.35,.44)+pool*1.29;
    float beam=pow(max(0.,dot(normal,normalize(vec3(-.44,.78,.58)))),16.);
    outgoingLight*=shade*(.86+.28*grain)*(.79+.21*smoothstep(.0,1.1,abs(vStreet.y)));
    outgoingLight+=rim*(.015+pool*.15)*(.43+.8*grain)+beam*(.01+.24*pool);
    #include <opaque_fragment>`,
    )
}
paint.onBeforeCompile = (shader) => {
  shader.fragmentShader = shader.fragmentShader.replace(
    '#include <opaque_fragment>',
    `
    float rim=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),2.4);
    outgoingLight+=vec3(.31,.34,.41)*rim*smoothstep(-.21,.89,normal.y);
    #include <opaque_fragment>`,
  )
}
export function batch(root, street = false) {
  root.updateWorldMatrix(true, true)
  const inv = root.matrixWorld.clone().invert(),
    groups = new Map(),
    remove = []
  root.traverse((o) => {
    if (!o.isMesh || o.material.transparent || o.material.map || o.material.isShaderMaterial) return
    const key = o.material.isMeshBasicMaterial ? solid : street ? exterior : paint
    const geo = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv, o.matrixWorld))
    const count = geo.attributes.position.count
    const colors = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) o.material.color.toArray(colors, i * 3)
    geo.setAttribute('color', new T.BufferAttribute(colors, 3))
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key).push(geo)
    remove.push(o)
  })
  for (const o of remove) o.removeFromParent()
  for (const [m, all] of groups) mesh(root, mergeGeometries(all), m)
  return root
}
