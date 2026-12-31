import * as T from 'three'

// Garments are cut in the bind pose. Each section gives height, half width,
// half depth, depth offset and lateral offset, from bottom to top.
const tau = 2 * Math.PI
const signed = (x, p) => Math.sign(x) * Math.abs(x) ** p
export const soft = (x, lo, hi) => {
  const t = Math.max(0, Math.min(1, (x - lo) / (hi - lo)))
  return t * t * (3 - 2 * t)
}
export const bell = (x, center, width) => Math.exp(-(((x - center) / width) ** 2))

function section(rows, i, t) {
  const a = rows[Math.max(i - 1, 0)],
    b = rows[i],
    c = rows[i + 1],
    d = rows[Math.min(i + 2, rows.length - 1)]
  const value = (k) => {
    const x = b[k] || 0,
      y = c[k] || 0
    const s = (y - (a[k] || 0)) * 0.45,
      e = ((d[k] || 0) - x) * 0.45
    return x + t * (s + t * (3 * (y - x) - 2 * s - e + t * (s + e - 2 * (y - x))))
  }
  return [b[0] + t * (c[0] - b[0]), value(1), value(2), value(3), value(4)]
}

// All the components of one character share a skinned mesh, one atlas, and
// a single draw call. AO is painted at seams and valleys in the bind pose.
export class Tailor {
  constructor(names, coarse) {
    this.coarse = coarse
    this.ids = Object.fromEntries(names.map((n, i) => [n, i]))
    this.pos = []
    this.uv = []
    this.colors = []
    this.surfaces = []
    this.joints = []
    this.weights = []
    this.indices = []
    this.seams = []
  }
  point(x, y, z, u, v, shade, m, binding) {
    const [tile, tint, light = 1, gloss = 0.3] = m
    const [a, b, w = 0] = Array.isArray(binding) ? binding : [binding]
    if (this.ids[a] === undefined || (b && this.ids[b] === undefined))
      throw Error('Missing joint ' + a + ' ' + b)
    this.joints.push(this.ids[a], this.ids[b] || 0, 0, 0)
    this.weights.push(1 - w, w, 0, 0)
    const col = new T.Color(tint).multiplyScalar(shade * light)
    this.colors.push(col.r, col.g, col.b)
    this.pos.push(x, y, z)
    const slot = tile > 9 ? tile - 10 : tile === 9 ? 8 : tile
    const cols = tile > 9 ? 2 : 3
    const border = slot < 3 ? 0.005 : 0.055
    const inset = (f) => Math.min(1 - border, Math.max(border, f))
    this.uv.push(((slot % cols) + inset(u)) / cols, 1 - (Math.floor(slot / cols) + inset(v)) / cols)
    this.surfaces.push(tile, gloss, shade)
  }
  stitch(start, n) {
    for (let j = 0; j < n; j++) {
      const a = start + j,
        b = a + n + 1
      this.indices.push(a, a + 1, b, a + 1, b + 1, b)
    }
  }
  sew(rows, m, bind, opts = {}) {
    const { sides = 16, sub: steps = 1, power = 1, fold = 0, phase = 0, shape, x = 0, z = 0 } = opts
    // Keep authored sections at every joint. Only the head and torso
    // need extra rings up close; distant silhouettes use the same weights.
    const n = this.coarse
      ? Math.max(6, 2 * Math.round(sides * 0.19))
      : Math.max(8, 2 * Math.round(sides * 0.35))
    const sub = !this.coarse && steps === 3 ? 2 : 1
    const count = (rows.length - 1) * sub,
      base = this.pos.length / 3
    for (let i = 0; i <= count; i++) {
      const k = Math.min(rows.length - 2, Math.floor(i / sub))
      const [h, w, d, dz, dx] = section(rows, k, i / sub - k)
      const f = (h - rows[0][0]) / (rows.at(-1)[0] - rows[0][0])
      const start = this.pos.length / 3
      for (let j = 0; j <= n; j++) {
        const theta = (j / n - 0.5) * tau,
          cos = Math.cos(theta),
          sin = Math.sin(theta)
        const wav = Math.sin(theta * 3 + phase + f * 6)
        const crease =
          fold *
          (0.52 * Math.sin(5 * theta + phase + f * 8) +
            0.45 * Math.sin(8 * theta + wav + phase) +
            0.5 * Math.sin(4 * theta - 3 * f + phase))
        const p = {
          x: x + dx + w * signed(sin, power) * (1 + crease),
          y: h + fold * Math.min(w, d) * wav,
          z: z + dz + d * signed(cos, power) * (1 + crease),
          u: j / n,
          v: 1 - f,
          shade: 1 + crease * 2.6,
          t: theta,
          cos,
          sin,
          f,
          h,
        }
        if (shape) shape(p)
        this.point(p.x, p.y, p.z, p.u, p.v, p.shade, m, typeof bind === 'function' ? bind(p) : bind)
      }
      this.seams.push([start, start + n])
      if (i) this.stitch(start - n - 1, n)
    }
    const top = base + count * (n + 1)
    if (!opts.open)
      for (let j = 1; j < n - 1; j++)
        this.indices.push(base, base + j + 1, base + j, top, top + j, top + j + 1)
  }
  // Profile a curved seam, piece of webbing or finger in its own frame.
  cord(points, r, m, bind, flat = 1, n = 6) {
    n = this.coarse ? 4 : Math.min(n, 6)
    const v = points.map((p) => new T.Vector3(...p))
    const axis = new T.Vector3(),
      cross = new T.Vector3(),
      up = new T.Vector3(0, 0, 1)
    for (let i = 0; i < v.length; i++) {
      axis.subVectors(v[Math.min(i + 1, v.length - 1)], v[Math.max(0, i - 1)]).normalize()
      if (Math.abs(axis.dot(up)) > 0.97) up.set(1, 0, 0)
      cross.crossVectors(axis, up).normalize()
      up.crossVectors(cross, axis).normalize()
      const start = this.pos.length / 3
      const size = points[i][3] || r
      for (let j = 0; j <= n; j++) {
        const p = v[i]
          .clone()
          .addScaledVector(cross, Math.sin((tau * j) / n) * size)
          .addScaledVector(up, Math.cos((tau * j) / n) * size * flat)
        this.point(
          p.x,
          p.y,
          p.z,
          j / n,
          i / (v.length - 1),
          0.96,
          m,
          typeof bind === 'function' ? bind(p) : bind,
        )
      }
      this.seams.push([start, start + n])
      if (i) this.stitch(start - n - 1, n)
    }
  }
  finish() {
    const g = new T.BufferGeometry()
    for (const [name, values, count] of [
      ['position', this.pos, 3],
      ['color', this.colors, 3],
      ['uv', this.uv, 2],
      ['surface', this.surfaces, 3],
      ['skinWeight', this.weights, 4],
    ]) {
      g.setAttribute(name, new T.Float32BufferAttribute(values, count))
    }
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.joints, 4))
    g.setIndex(this.indices)
    g.computeVertexNormals()
    const normals = g.attributes.normal
    for (const [a, b] of this.seams) {
      const normal = new T.Vector3()
        .fromBufferAttribute(normals, a)
        .add(new T.Vector3().fromBufferAttribute(normals, b))
        .normalize()
      normals.setXYZ(a, normal.x, normal.y, normal.z)
      normals.setXYZ(b, normal.x, normal.y, normal.z)
    }
    return g
  }
}
